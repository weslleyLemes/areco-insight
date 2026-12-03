$ErrorActionPreference = 'Stop'

Write-Host 'Areco Insight - preparaÃ§Ã£o do ambiente local' -ForegroundColor Magenta

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  throw 'Node.js nÃ£o encontrado. Instale Node.js 22 ou superior: https://nodejs.org/'
}
$nodeMajor = [int]((node -p "process.versions.node.split('.')[0]").Trim())
if ($nodeMajor -lt 22) { throw "Node.js 22+ Ã© necessÃ¡rio. VersÃ£o detectada: $(node -v)" }

if (-not (Test-Path '.env.local')) {
  Copy-Item '.env.example' '.env.local'
  Write-Host 'Arquivo .env.local criado. Edite-o e adicione sua GEMINI_API_KEY localmente.' -ForegroundColor Yellow
} else {
  Write-Host '.env.local jÃ¡ existe; nÃ£o serÃ¡ sobrescrito.' -ForegroundColor Green
}

Write-Host 'Instalando dependÃªncias...' -ForegroundColor Cyan
npm install

Write-Host 'Executando TypeScript, testes e build...' -ForegroundColor Cyan
npm run typecheck
npm test
npm run build

Write-Host 'PreparaÃ§Ã£o concluÃ­da. Para testar frontend + funÃ§Ã£o Vercel, execute: npx vercel dev' -ForegroundColor Green

