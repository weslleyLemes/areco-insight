# Segurança e limites

## Controles implementados

- A chave Gemini existe somente em variável de ambiente do servidor.
- Entrada limitada a 1.200 caracteres (pergunta) e 600 (complemento).
- O modelo recebe catálogo semântico explícito e instrução para apenas propor SQL.
- O SQL passa por parser AST e regras independentes da IA.
- Somente SELECT; comandos de escrita/DDL/administrativos são bloqueados.
- Tabelas e campos são verificados por allowlist de perfil.
- Subconsultas e CTEs são rejeitadas pelo subconjunto conservador inicial.
- Consultas têm limite máximo de 200 registros.
- Aprovação é invalidada sempre que o SQL muda.
- Nenhuma execução acontece sem aprovação explícita.
- Erros do provedor são apresentados sem expor a chave.

## Limitações relevantes

- Perfil/login são demonstrativos e executados no cliente; usuários podem alterar estado pelo navegador. Não há autorização corporativa real.
- SQLite e dados são locais ao navegador. Não há risco de escrita em ERP, mas o modelo de segurança não pode ser transposto diretamente para dados reais.
- Auditoria é memória de sessão, não armazenamento imutável.
- Não há rate limiting persistente. O limite de entrada não impede abuso distribuído.
- A validação AST deve ser coberta por testes de adversarial SQL antes de qualquer ampliação. Rejeitar consultas válidas é preferível a aceitar construções não analisadas.

## Próximos controles para produção

Autenticação real, autorização server-side, rate limiting persistente, isolamento por tenant, auditoria durável e protegida, revisão de segurança independente, quotas/custos, observabilidade, política de retenção e testes de penetração.
- JOINs precisam usar relações explícitas do catálogo semântico; joins sem `ON`, relações desconhecidas e condições `OR` em `ON` são rejeitados.
- `SELECT *`, comentários SQL e funções SQLite de extensão/alocação de blobs/arquivo são bloqueados.
- Limites negativos, fracionários ou acima de 200 são rejeitados; quando não há `LIMIT`, a execução acrescenta 200 após a validação.
