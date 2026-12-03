# Diagramas

## Arquitetura

```mermaid
flowchart LR
  U[Pessoa usuária] --> UI[React + TypeScript]
  UI -->|Pergunta + catálogo permitido| API[Vercel Function]
  API -->|API key server-side| G[Google Gemini]
  G -->|Proposta JSON| API
  API --> UI
  UI --> V[Validador AST + allowlists]
  V -->|Consulta válida| H{Aprovação humana}
  H -->|Aprova| DB[(SQLite no navegador)]
  H -->|Descarta| X[Sem execução]
  DB --> R[Resultado]
  UI --> A[Auditoria da sessão]
  V --> A
  H --> A
  DB --> A
```

## Fluxo da IA

```mermaid
flowchart TD
  A[Pergunta em linguagem natural] --> B[Backend envia contexto semântico ao Gemini]
  B --> C{Precisa esclarecer?}
  C -->|Sim| D[Pergunta complementar]
  D --> B
  C -->|Não| E[Proposta SQL + explicação]
  E --> F[Parser e validação independente]
  F --> G{SQL permitido?}
  G -->|Não| I[Bloqueia e explica]
  G -->|Sim| J[Revisão humana]
  J --> K{Aprovou?}
  K -->|Não| L[Descarta sem executar]
  K -->|Sim| M[Executa SQLite local]
  M --> N[Exibe resultado e audita]
```
