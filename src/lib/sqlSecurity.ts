import { Parser } from 'node-sql-parser';
import { allowedFieldsByRole, allowedTablesByRole } from '../data/catalog';
import type { Role, ValidationResult } from '../types';

const parser = new Parser();
const dangerousFunctions = /\b(load_extension|randomblob|zeroblob|readfile|writefile|fts3_tokenizer)\s*\(/i;
const validRelationships = new Set([
  'customers.id|orders.customer_id', 'orders.channel_id|sales_channels.id',
  'orders.id|order_items.order_id', 'order_items.product_id|products.id',
  'products.category_id|categories.id'
]);

export function validateSql(sql: string, role: Role): ValidationResult {
  const errors: string[] = []; const warnings: string[] = []; const tables = new Set<string>();
  const trimmed = sql.trim();
  if (!trimmed) return { valid: false, errors: ['Informe uma consulta SQL.'], warnings, tables: [] };
  if (trimmed.length > 8000) return { valid: false, errors: ['A consulta excede o limite de 8.000 caracteres.'], warnings, tables: [] };
  if (dangerousFunctions.test(trimmed)) errors.push('A consulta utiliza uma função SQLite bloqueada por segurança.');
  if (/--|\/\*/.test(trimmed)) errors.push('Comentários SQL não são permitidos neste protótipo.');
  const withoutTrailingSemicolon = trimmed.replace(/;\s*$/, '');
  if (withoutTrailingSemicolon.includes(';')) errors.push('Múltiplas instruções não são permitidas.');
  if (!/^select\b/i.test(trimmed)) errors.push('A consulta deve começar com SELECT.');
  let ast: any;
  try { ast = parser.astify(withoutTrailingSemicolon, { database: 'Sqlite' }); }
  catch { errors.push('Não foi possível interpretar o SQL. Revise a sintaxe antes de continuar.'); return { valid: false, errors, warnings, tables: [] }; }
  const statements = Array.isArray(ast) ? ast : [ast];
  if (statements.length !== 1 || statements[0]?.type !== 'select') errors.push('Apenas uma instrução SELECT simples é permitida.');
  const node = statements[0];
  if (node) {
    if (node.with || node.union || node.intersect || node.except || node._next || (node.into && (node.into.position || node.into.expr || node.into.table))) errors.push('CTEs, operações compostas e gravação de resultados não são permitidas neste protótipo.');
    if (node.columns === '*') errors.push('Use colunas explícitas. Seleção por * não é permitida pela política de campos.');
    for (const source of node.from ?? []) {
      if (!source.table || source.expr?.ast) { errors.push('Subconsultas no FROM não são permitidas.'); continue; }
      const table = String(source.table).replace(/["`\[\]]/g, '').toLowerCase();
      tables.add(table);
      if (!(allowedTablesByRole[role] as readonly string[]).includes(table)) errors.push(`A tabela "${table}" não está disponível para este perfil.`);
    }
    if (tables.size === 0) errors.push('A consulta precisa selecionar dados de uma tabela permitida.');
    const aliasToTable = new Map<string, string>();
    for (const source of node.from ?? []) {
      if (source.table) {
        const tableName = String(source.table).replace(/[\"`\[\]]/g, '').toLowerCase();
        aliasToTable.set(String(source.as || source.table).replace(/[\"`\[\]]/g, '').toLowerCase(), tableName);
        aliasToTable.set(tableName, tableName);
      }
    }
    const resolveTable = (name: string) => aliasToTable.get(name) ?? name;
    const joinPairs = new Set<string>();
    let joinHasDisjunction = false;
    const collectJoinPairs = (value: any) => {
      if (!value || typeof value !== 'object') return;
      if (Array.isArray(value)) { value.forEach(collectJoinPairs); return; }
      if (value.type === 'binary_expr' && String(value.operator).toLowerCase() === 'or') joinHasDisjunction = true;
      if (value.type === 'binary_expr' && String(value.operator).toLowerCase() === '=' && value.left?.type === 'column_ref' && value.right?.type === 'column_ref') {
        const leftTable = resolveTable(String(value.left.table ?? '').replace(/[\"`\[\]]/g, '').toLowerCase());
        const rightTable = resolveTable(String(value.right.table ?? '').replace(/[\"`\[\]]/g, '').toLowerCase());
        const leftColumn = String(value.left.column ?? '').replace(/[\"`\[\]]/g, '').toLowerCase();
        const rightColumn = String(value.right.column ?? '').replace(/[\"`\[\]]/g, '').toLowerCase();
        joinPairs.add([`${leftTable}.${leftColumn}`, `${rightTable}.${rightColumn}`].sort().join('|'));
      }
      for (const child of Object.values(value)) collectJoinPairs(child);
    };
    const sources = node.from ?? [];
    sources.forEach((source: any, index: number) => {
      if (index > 0) {
        if (!source.join || !source.on) errors.push('Use JOIN explícito com condição ON para relacionar tabelas.');
        else {
          joinPairs.clear();
          joinHasDisjunction = false;
          collectJoinPairs(source.on);
          if (joinHasDisjunction) errors.push('Condições OR em JOIN não são permitidas neste protótipo.');
          const hasValidRelationship = [...joinPairs].some(pair => validRelationships.has(pair) || validRelationships.has(pair.split('|').reverse().join('|')));
          if (!hasValidRelationship) errors.push('O relacionamento do JOIN não corresponde ao catálogo semântico permitido.');
        }
      }
    });
    const allowed = allowedFieldsByRole[role] as Record<string, readonly string[]>;
    const selectedAliases = new Set<string>((Array.isArray(node.columns) ? node.columns : []).map((column: any) => String(column.as ?? '').toLowerCase()).filter(Boolean));
    const inspect = (value: any) => {
      if (!value || typeof value !== 'object') return;
      if (Array.isArray(value)) { value.forEach(item => inspect(item)); return; }
      if (value.type === 'select' && value !== node) errors.push('Subconsultas não são permitidas.');
      if (value.type === 'column_ref') {
        const column = String(value.column ?? '').replace(/["`\[\]]/g, '').toLowerCase();
        const qualifier = String(value.table ?? '').replace(/["`\[\]]/g, '').toLowerCase();
        if (column === '*') { errors.push('Use colunas explícitas. Seleção por * não é permitida pela política de campos.'); }
        else {
          const table = qualifier ? resolveTable(qualifier) : (tables.size === 1 ? [...tables][0] : null);
          if (!table && selectedAliases.has(column)) return;
          if (!table) errors.push(`O campo "${column}" precisa estar qualificado por uma tabela quando há JOINs.`);
          else if (!allowed[table]?.includes(column)) errors.push(`O campo "${table}.${column}" não está autorizado para este perfil.`);
        }
      }
      for (const [key, child] of Object.entries(value)) if (key !== 'parentheses') inspect(child);
    };
    inspect(node);
    const rawLimit = node.limit?.value;
    const limitValues = Array.isArray(rawLimit) ? rawLimit.map((item: any) => Number(item?.value ?? item)) : rawLimit === undefined ? [] : [Number(rawLimit?.value ?? rawLimit)];
    if (limitValues.some((value: number) => !Number.isInteger(value) || value < 0 || value > 200)) errors.push('O limite deve ser um inteiro entre 0 e 200 registros.');
    if (!node.limit) warnings.push('Será aplicado um limite de segurança de 200 registros.');
  }
  return { valid: errors.length === 0, errors: [...new Set(errors)], warnings: [...new Set(warnings)], tables: [...tables] };
}

export function withResultLimit(sql: string): string {
  const clean = sql.trim().replace(/;\s*$/, '');
  const ast = parser.astify(clean, { database: 'Sqlite' });
  const node = Array.isArray(ast) ? ast[0] : ast;
  const hasLimit =
  node !== null &&
  typeof node === 'object' &&
  'limit' in node &&
  Boolean(node.limit);

return hasLimit ? clean : `${clean} LIMIT 200`;
}
