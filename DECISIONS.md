# Decisões de produto e arquitetura

## Produto

1. **Foco na consulta, não no dashboard.** A principal tarefa é sair da intenção até um resultado compreensível.
2. **IA propõe; não executa.** O modelo interpreta e sugere SQL. A aplicação valida, a pessoa aprova e só então o SQLite executa.
3. **Transparência operacional.** Exibimos interpretação, entidades, filtros, SQL, validação, aprovação e resultado; não exibimos chain-of-thought.
4. **Ambiguidade pede esclarecimento.** A IA não deve inventar uma métrica para termos vagos como “melhores”.
5. **Escopo pequeno e honesto.** Automações e construtor de telas são placeholders identificados, não funcionalidades falsas.

## Técnica

1. React + TypeScript + Vite para uma aplicação cliente simples de testar e publicar.
2. `sql.js` executa SQLite localmente com dados sintéticos e sem conexão externa.
3. Gemini é chamado apenas pela função serverless; a chave não é exposta ao navegador.
4. `node-sql-parser` permite inspeção estrutural via AST, complementada por allowlists e regras conservadoras.
5. Qualquer edição do SQL remove a aprovação e exige validação e aprovação novamente.
6. Login e perfis são explicitamente demonstrativos, porque não há provedor de identidade nem autorização confiável no servidor para os dados locais.
7. Auditoria é local à sessão e não é apresentada como log persistente ou inviolável.

## Trade-offs e limitações

- A execução no navegador atende ao requisito de dados fictícios e evita backend de dados real, mas não representa uma arquitetura de produção.
- O modelo pode gerar SQL incorreto; por isso, saída estruturada não substitui parser, validação e revisão humana.
- Um validador conservador pode rejeitar consultas legítimas. Segurança tem prioridade sobre cobertura neste protótipo.
- Sem armazenamento persistente, auditoria e histórico desaparecem ao encerrar/recarregar a sessão.
