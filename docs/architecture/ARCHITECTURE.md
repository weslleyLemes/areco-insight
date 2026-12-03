# Arquitetura

## Componentes

- **React/Vite:** interface, navegação e estados do fluxo.
- **Vercel Function (`api/generate.ts`):** recebe pergunta limitada, chama Gemini com a chave do servidor e devolve JSON validado estruturalmente.
- **Catálogo semântico:** nomes amigáveis, tabelas, campos, sinônimos e relações usados no contexto da IA e na validação.
- **Validador SQL:** parser AST, allowlist de tabelas/campos, regra de perfil, bloqueio de comandos e limite de linhas.
- **SQLite local:** banco em memória inicializado com registros sintéticos. Executa somente depois da aprovação explícita.
- **Auditoria de sessão:** eventos em memória do React.

## Limite de confiança

A resposta da IA é entrada não confiável. A validação é independente. A aprovação é humana. O banco local não contém dados empresariais. A autenticação de demonstração não deve ser reutilizada como controle de acesso de produção.

## Gemini

O endpoint usa `@google/genai` no servidor, `GEMINI_API_KEY` e `GEMINI_MODEL`. A resposta é solicitada em JSON com schema. O backend valida campos essenciais e o frontend ainda valida o SQL. O schema estruturado melhora previsibilidade, mas não é uma garantia de segurança.
