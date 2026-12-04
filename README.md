# Vídeo de apresentação
https://www.youtube.com/watch?v=IcpIo3wElqw

# Areco Insight

**Democratização do acesso aos dados empresariais por meio de IA.** Um protótipo de Design Engineer que transforma perguntas em linguagem natural em propostas SQL transparentes, validadas por regras independentes e executadas somente após aprovação humana.

> Protótipo de seleção. Todos os dados são sintéticos. Não existe integração com ERP ou banco empresarial real. A autenticação e os perfis são demonstrativos.

## Problema e proposta

Pessoas de negócio conhecem os indicadores de que precisam, mas nem sempre conhecem SQL, tabelas e relacionamentos. O Areco Insight explora uma hipótese: permitir que essas pessoas descrevam a intenção em linguagem natural e recebam uma consulta explicada, inspecionável e sujeita a validação e aprovação explícita.

**Princípio:** a IA traduz a intenção. O sistema verifica as regras. A pessoa mantém o controle.

## Discovery

- **Persona hipotética:** Mariana, 34 anos, analista de negócios. Conhece processos e indicadores, mas depende de pessoas técnicas para consultas específicas.
- **Problema:** distância entre a pergunta de negócio e a estrutura técnica dos dados.
- **Hipótese:** uma camada de linguagem natural com explicação, validação e aprovação humana pode reduzir a dependência técnica sem retirar o controle.
- **Métricas propostas (não medidas):** reduzir em 50% o tempo de elaboração; aumentar aprovação sem correção; zero execuções sem aprovação; zero SQL inválido; aumentar compreensão das consultas.
- **Fora do escopo:** ERP real, dados reais, escrita no banco, automações executáveis, construtor de telas e autenticação corporativa.

Consulte [`docs/discovery/DISCOVERY.md`](docs/discovery/DISCOVERY.md) para a hipótese, jornada, referências e limitações do discovery. Não foram realizadas entrevistas ou testes com usuários.

## O que está implementado

<img width="1910" height="936" alt="Captura de tela 2026-12-04 092102" src="https://github.com/user-attachments/assets/d5a5129b-b278-4237-bc98-4dec3d689594" />
<img width="1919" height="937" alt="Captura de tela 2026-12-04 092114" src="https://github.com/user-attachments/assets/d0cffe72-f2f6-4c09-86ca-d30c41fe5b87" />
<img width="1914" height="939" alt="Captura de tela 2026-12-04 092145" src="https://github.com/user-attachments/assets/930eedb1-14e1-4478-95ec-9ac7f0c2e2ea" />
<img width="1919" height="940" alt="Captura de tela 2026-12-04 092158" src="https://github.com/user-attachments/assets/fc6f7b86-61ce-4b37-a1dd-b9f998651d2f" />
<img width="704" height="913" alt="Captura de tela 2026-12-04 092227" src="https://github.com/user-attachments/assets/d00230e9-f0ef-4ab4-92a8-fedc98651ba7" />
<img width="675" height="928" alt="Captura de tela 2026-12-04 092232" src="https://github.com/user-attachments/assets/46496878-eea0-4c5e-bd73-9eec0f351319" />
<img width="387" height="849" alt="Captura de tela 2026-12-04 092326" src="https://github.com/user-attachments/assets/91761e85-fd9b-4b91-8162-f9cfd507baa3" />
<img width="1915" height="940" alt="Captura de tela 2026-12-04 092414" src="https://github.com/user-attachments/assets/65de06fa-d6d3-4fb6-8ddb-088c21b212f9" />
<img width="578" height="939" alt="Captura de tela 2026-12-04 092436" src="https://github.com/user-attachments/assets/4480b628-b5ed-4d95-a396-c983b49f6805" />

| Área | Estado | Observação |
|---|---|---|
| Overview e navegação responsiva | Implementação de interface | Métricas derivadas da sessão e dados sintéticos |
| Assistente IA | Integração real condicionada à chave | Gemini via função serverless; sem fallback que simule IA |
| Catálogo semântico | Implementado | Seis entidades e relacionamentos documentados |
| SQLite no navegador | Implementado | `sql.js`, seed sintético, SELECT executado localmente |
| Validação SQL | Implementação conservadora | Parser AST + allowlists + limites; deve ser testada e revisada antes de uso real |
| Aprovação humana | Implementado no fluxo | Qualquer edição invalida aprovação |
| Perfis demonstrativos | Implementado no cliente | Não é uma fronteira de segurança corporativa |
| Auditoria | Implementada na sessão | Memória da sessão; não é persistência inviolável |
| Automações e construtor | Placeholder explícito | Não executam ações |

## Arquitetura

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, Lucide React e Framer Motion.
- **IA:** `@google/genai` em `api/generate.ts` (Vercel Function). A chave permanece no servidor.
- **Dados:** SQLite em memória no navegador por `sql.js`, com entidades sintéticas.
- **Validação:** `node-sql-parser` produz AST; a aplicação verifica tipo de statement, tabelas, campos, permissões e limite.
- **Deploy:** Vercel (SPA + função serverless).

Veja [`docs/architecture/ARCHITECTURE.md`](docs/architecture/ARCHITECTURE.md), [`docs/architecture/SECURITY.md`](docs/architecture/SECURITY.md) e [`docs/architecture/diagrams.md`](docs/architecture/diagrams.md).

## Requisitos

- Node.js 22 ou superior (recomendado para a linha atual do SDK Google Gen AI).
- npm.
- Chave Gemini criada no Google AI Studio para testar a integração real.

## Rodar localmente

```bash
npm install
cp .env.example .env.local
```

No Windows PowerShell, também é possível executar `./setup-local.ps1`. O script cria `.env.local` sem sobrescrever um arquivo existente, instala dependências e roda typecheck, testes e build. Se a instalação falhar por rede, confira a conexão e tente `npm cache verify` seguido de `npm install`.

No Windows PowerShell, para copiar o arquivo:

```powershell
Copy-Item .env.example .env.local
```

Edite `.env.local` localmente e informe sua chave sem compartilhá-la:

```env
GEMINI_API_KEY=sua_chave_real
GEMINI_MODEL=gemini-3.8-flash
```

Para testar o frontend isoladamente, execute `npm run dev`. Esse modo não executa a função serverless Gemini. Para testar a aplicação completa (frontend + `/api/generate`), execute:

```bash
npx vercel dev
```

A chave só é lida por `api/generate.ts`. Nunca crie `VITE_GEMINI_API_KEY`. O modelo padrão configurado é `gemini-3.8-flash`, conforme o exemplo atual do SDK oficial; a disponibilidade na sua conta deve ser confirmada no primeiro teste. Consulte a [documentação oficial do SDK](https://googleapis.github.io/js-genai/) e a [documentação de modelos](https://ai.google.dev/gemini-api/docs/models).

## Build e verificações

Execute estas verificações após instalar as dependências. Elas ainda precisam ser rodadas no ambiente local caso o ambiente de desenvolvimento utilizado não consiga acessar o registro npm.

```bash
npm run typecheck
npm test
npm run build
```

O teste da API Gemini exige chave válida, modelo habilitado e cota disponível. Os testes automatizados não devem depender de chamada externa para verificar a validação SQL e os fluxos locais.

## Publicar na Vercel

1. Crie um repositório público vazio no GitHub com o nome `areco-insight`.
2. Na pasta do projeto, inicialize e envie o código (substitua `SEU_USUARIO` pelo seu usuário):

```bash
git init
git add .
git commit -m "feat: build Areco Insight prototype"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/areco-insight.git
git push -u origin main
```

3. Na Vercel, importe o repositório.
4. Configure `GEMINI_API_KEY` e, opcionalmente, `GEMINI_MODEL` nas variáveis de ambiente de Production e Preview.
5. Faça o deploy e abra a URL gerada.
6. Teste uma pergunta simples, a validação, a aprovação e a execução no SQLite local.

A variável `GEMINI_API_KEY` não deve estar no código, no GitHub nem no ZIP. A Vercel Function é a única camada que chama o Gemini.

## Limitações conhecidas

- Dados são gerados localmente e não persistem após recarregar a página.
- Histórico e auditoria existem apenas durante a sessão do navegador.
- Login demonstrativo sem senha e alternância de perfil são demonstrações; não protegem contra adulteração do cliente.
- O validador é conservador e pode rejeitar SQL válido fora do subconjunto suportado. Deve receber testes de segurança adicionais antes de qualquer uso fora do protótipo.
- Rate limiting persistente não está implementado. O endpoint limita tamanho de entrada, mas isso não equivale a proteção robusta contra abuso.
- A disponibilidade do modelo, a cota gratuita e a cobrança dependem do projeto Google configurado; não são garantidas pelo protótipo.
- O fluxo Gemini só funciona quando a função serverless está ativa e `GEMINI_API_KEY` está configurada.

## Uso de IA durante o desenvolvimento

IA foi utilizada como apoio para estruturar o discovery, arquitetura, interface e implementação. A responsabilidade humana inclui revisar decisões, validar código, testar permissões e SQL, conferir documentação e corrigir saídas inadequadas. O uso de IA no desenvolvimento será detalhado no roteiro de apresentação; não se afirma que testes com usuários foram realizados.

## Próximos passos

- Testes de integração com modelo e cota reais.
- Testes adicionais de SQL malicioso, joins, funções e subconsultas.
- Persistência segura de auditoria e consultas.
- Autenticação e autorização no servidor.
- Observabilidade, rate limiting persistente e políticas de retenção.
- Avaliação com analistas e consultores reais.

## Entrega

- Repositório: a ser criado pelo responsável pelo desafio.
- Deploy: a ser publicado pelo responsável na própria conta Vercel.
- Vídeo de demonstração (até 10 minutos): roteiro em [`docs/presentation/VIDEO_SCRIPT.md`](docs/presentation/VIDEO_SCRIPT.md).

## Estrutura principal

```text
areco-insight/
├── api/generate.ts              # Proxy serverless para Gemini
├── src/
│   ├── components/ui/            # Componentes compartilhados
│   ├── pages/                    # Overview, assistente, consultas, auditoria etc.
│   ├── data/                     # Catálogo semântico e exemplos
│   ├── lib/                      # SQLite, validação SQL e formatação
│   ├── services/                 # Cliente HTTP da IA
│   ├── types/                    # Contratos TypeScript
│   ├── App.tsx
│   └── main.tsx
├── docs/                         # Discovery, arquitetura, segurança e apresentação
├── tests/                        # Testes da política SQL
├── .env.example
├── DECISIONS.md
├── README.md
├── setup-local.ps1
└── vercel.json
```
