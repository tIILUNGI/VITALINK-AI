# VITALINK AI

**Inteligência Multimodal e Coordenação de Resposta Operacional**
*Multimodal Intelligence and Operational Response Coordination*

VITALINK AI é um MVP que transforma relatos humanos não estruturados (texto, áudio, imagem, documento e localização) em inteligência operacional estruturada, verificável e acionável. Os casos são representados por **Digital Twins**, avaliados por um pipeline de IA com fallback determinístico e encaminhados através de um fluxo de aprovação humana.

## Repositório da submissão

Repositório público: **https://github.com/tIILUNGI/VITALINK-AI**

O repositório contém o código completo do frontend, API, packages partilhados,
infraestrutura Docker, testes, documentação técnica e os ficheiros de
configuração necessários para reproduzir o projeto.

## Vertical escolhido

**Coordenação de resposta operacional para emergências e necessidades sociais.**
O vertical foi escolhido porque combina sinais fragmentados de cidadãos e
instituições com a necessidade de priorização, rastreabilidade e decisão
humana responsável.

## Abordagem e lógica

1. Receber texto, áudio, imagem, documento e localização através do portal
   público ou do intake autenticado.
2. Validar payloads e uploads com schemas e allowlists.
3. Extrair entidades, tipo, severidade, lacunas e recomendações através do
   provider Gemini ou do fallback determinístico do MVP.
4. Correlacionar o caso com evidências e Digital Twins existentes.
5. Criar recomendações de ação com proveniência explícita.
6. Exigir aprovação humana para ações críticas, registar a decisão e
   acompanhar o estado até à resolução.

## Como a solução funciona

O frontend React consulta a API Express através de TanStack Query. A API
persiste dados em PostgreSQL/PostGIS com Prisma, expõe autenticação JWT/RBAC,
auditoria e uploads controlados, e pode transmitir atualizações por WebSocket.
O mapa Leaflet apresenta a dimensão geográfica dos Digital Twins. Em hosts
frontend-only, o adaptador demo permite avaliar o percurso no browser, mas não
substitui a API partilhada de uma implantação institucional.

## Suposições do MVP

- O operador humano confirma inferências antes de qualquer ação crítica.
- Localização, severidade e duplicados podem ser incertos e devem manter a
  proveniência e a confiança visíveis.
- Os dados seed, números, percentuais e testemunhos da landing page são
  ilustrativos e não representam KPIs, instituições ou resultados de piloto
  reais.
- Produção requer identidade institucional, API persistente, armazenamento
  externo e políticas de segurança adicionais descritas em
  [`docs/VALIDATION_PLAN.md`](docs/VALIDATION_PLAN.md).

## Alinhamento com o problema

| Necessidade | Implementação no sistema |
|---|---|
| Recolher sinais em múltiplos formatos | Portal público `/report` com texto, áudio, imagem, documento e localização |
| Estruturar informação dispersa | Pipeline de IA com entidades, severidade, lacunas de informação e recomendações |
| Evitar decisões automáticas de risco | Ações críticas exigem aprovação humana e são registadas em auditoria |
| Coordenar instituições | Painel interno com submissões, gémeos digitais, ações, mapa e notificações |
| Demonstrar proveniência | Evidências e inferências marcadas como `REPORTED`, `AI_INFERRED`, `VERIFIED` ou `HUMAN_CONFIRMED` |
| Operar em PT e EN | Interface bilingue com traduções completas |

## Funcionalidades

- **Portal público de relato** (`/report`): submissão sem autenticação, com formulário adaptativo e uploads validados.
- **Painel operacional** (`/app`): dashboard com KPIs e gráficos, intake, submissões, gémeos digitais, ações, mapa, auditoria, configurações e perfil.
- **Pipeline de IA**: provider Gemini com abstração e fallback determinístico quando `GEMINI_API_KEY` não está configurada. Inferências são marcadas como `AI_INFERRED`.
- **Human-in-the-loop**: ações críticas ou recomendadas exigem aprovação humana antes de execução.
- **Autenticação completa**: login, criação de conta, recuperação e reposição de palavra-passe.
- **Tempo real**: infraestrutura WebSocket para atualizações de submissões, gémeos digitais e ações.
- **Auditoria**: trilha de auditoria para operações críticas.

## Stack

| Camada | Tecnologias |
|---|---|
| Frontend | React, TypeScript, Vite, Tailwind CSS, TanStack Query, Zustand, Leaflet, Recharts |
| Backend | Node.js, TypeScript, Express, Zod, WebSocket, Multer, Prisma |
| Dados e infraestrutura | PostgreSQL + PostGIS, Redis, Docker Compose |
| IA | Google Gemini (`@google/generative-ai`) com fallback determinístico |

## Estrutura do repositório

```text
vitalink-ai/
  apps/
    api/                 # API Express, Prisma, pipeline de IA, WebSocket, uploads
    web/                 # Frontend React
  packages/
    shared-types/        # Tipos partilhados
    validation/          # Schemas de validação partilhados
  docs/                  # Documentação técnica, pitch e política de segurança
  docker-compose.yml
  .env.example
```

## Início rápido (Docker)

### Pré-requisitos

- Docker Desktop ou Docker Engine com Docker Compose

### Passos

1. Clonar e configurar o ambiente:

   ```bash
   git clone https://github.com/tIILUNGI/VITALINK-AI.git
   cd VITALINK-AI
   cp .env.example .env
   ```

2. Opcional: definir `GEMINI_API_KEY` no `.env`. Sem chave, o sistema usa o fallback determinístico.

3. Subir a stack:

   ```bash
   docker compose up --build -d
   ```

4. Abrir:

   - Web: http://localhost:5173
   - Relato público: http://localhost:5173/report
   - Login: http://localhost:5173/login
   - API health: http://localhost:4000/health

> O contentor da API executa `prisma db push` e o seed na inicialização.

## Deploy apenas de frontend (Vercel/Netlify)

O sistema pode ser publicado apenas como aplicação estática. Quando a API não está disponível, o frontend ativa automaticamente um **modo demo em browser** com dados realistas, autenticação local e persistência em `localStorage`. Isto permite avaliar login, painel, gémeos digitais, ações, mapa, auditoria, configurações e o portal público sem servidor.

- Deteção automática em domínios estáticos (`*.vercel.app`, `*.netlify.app`, `*.pages.dev`, `*.github.io`) ou quando o pedido à API falha.
- Credenciais de demonstração: `operator@vitalink.ai` / `demo1234` (também `admin@` e `institution@`).
- Novos relatos submetidos em `/report` ficam visíveis no painel interno do mesmo browser.
- A API real continua a ser usada sempre que está disponível (Docker/nginx ou `VITE_API_URL`).
- Para forçar o modo demo: `VITE_DEMO_MODE=true` no build.

O repositório inclui `vercel.json` na raiz e em `apps/web/` com rewrites de SPA, cobrindo projetos Vercel configurados na raiz do monorepo ou em `apps/web`.

## Desenvolvimento local

### Pré-requisitos

- Node.js 20+
- PostgreSQL 16 + PostGIS (ou PostgreSQL e Redis via Docker)

### Setup

```bash
cp .env.example .env
npm install
npm run db:generate
npm run db:push
npm run db:seed
npm run dev
```

## Credenciais de demonstração

| Perfil | Email | Palavra-passe |
|---|---|---|
| Admin | `admin@vitalink.ai` | `demo1234` |
| Operator | `operator@vitalink.ai` | `demo1234` |
| Institution | `institution@vitalink.ai` | `demo1234` |

## Scripts

| Comando | Descrição |
|---|---|
| `npm run dev` | API e web em modo de desenvolvimento |
| `npm run build` | Build de packages, API e web |
| `npm test` | Testes unitários da API e da web |
| `npm run db:generate` | Geração do cliente Prisma |
| `npm run db:push` | Sincronização do schema com a base de dados |
| `npm run db:seed` | Dados de demonstração |

## Qualidade, segurança e testes

- **Testes**: 34 testes unitários cobrindo autenticação, validação, fallback de IA, política de uploads, rate limiting e o backend demo do frontend. Executar com `npm test`.
- **Segurança**: cabeçalhos HTTP endurecidos, CORS restrito, rate limiting por IP, validação de payloads com Zod, RBAC, limites de upload, extensões geradas a partir do MIME type e segredo JWT obrigatório em produção.
- **Acessibilidade**: navegação por teclado, skip link, landmarks, `aria-expanded`, labels associados, estados de foco visíveis e contraste reforçado.
- **Eficiência**: code splitting por rota, chunks de vendor separados, compressão gzip e cache de assets no nginx, índices de base de dados.
- **Qualidade de código**: TypeScript estrito, build de produção sem erros e revisão de dependências.
- **CI**: workflow em `.github/workflows/ci.yml` que instala, gera o cliente Prisma, executa testes e compila.

Detalhe dos controlos e evidências: [`docs/COMPLIANCE.md`](docs/COMPLIANCE.md) e [`docs/SECURITY.md`](docs/SECURITY.md).

## Parâmetros de avaliação

| Área | Evidência principal |
|---|---|
| Qualidade do código | TypeScript estrito, arquitetura modular, build e CI |
| Segurança | Zod, JWT/RBAC, bcrypt, CSP, CORS, rate limiting, uploads e auditoria |
| Eficiência | Lazy routes, chunks, gzip, cache e índices Prisma |
| Testes | Testes unitários API/frontend e verificações funcionais documentadas |
| Acessibilidade | Axe, teclado, landmarks, skip link, labels e ARIA |
| Alinhamento | Recolha multimodal, IA assistida, verificação, coordenação e auditoria |

## Documentação e entregáveis

- [Documento técnico (PDF)](docs/DOCUMENTO_TECNICO.pdf)
- [Pitch (PDF)](docs/PITCH.pdf) e [Pitch (PPTX)](docs/PITCH.pptx)
- Vídeos explicativos narrados, disponíveis na [última release](https://github.com/tIILUNGI/VITALINK-AI/releases/latest):
  - `vitalink-explicativo-pt.mp4`
  - `vitalink-explicativo-en.mp4`
  - `vitalink-demo.mp4`

## Principais rotas da API

### Autenticação

- `POST /api/v1/auth/login`
- `POST /api/v1/auth/register`
- `POST /api/v1/auth/forgot-password`
- `POST /api/v1/auth/reset-password`
- `GET /api/v1/auth/me`
- `PATCH /api/v1/auth/profile` (multipart, avatar)

### Submissões

- `POST /api/v1/submissions` (autenticado, multipart)
- `POST /api/v1/submissions/public` (público, sem autenticação)
- `GET /api/v1/submissions`

### Operação

- `GET /api/v1/dashboard`
- `GET /api/v1/twins`, `GET /api/v1/twins/:id`
- `GET /api/v1/actions`, `POST /api/v1/actions/:id/approve`
- `GET /api/v1/notifications`, `POST /api/v1/notifications/read-all`
- `GET /api/v1/settings`, `PUT /api/v1/settings`
- `GET /api/v1/audit-logs`

## Segurança e IA responsável

- Inferências de IA são marcadas como **`AI_INFERRED`** e não são tratadas como verdade verificada automaticamente.
- Ações críticas exigem **aprovação humana**.
- Controlo de acesso por papéis (RBAC) em rotas sensíveis.
- Registo de auditoria para operações críticas.
- Não usar este MVP para diagnóstico médico autónomo, elegibilidade automática de benefícios ou despacho de emergência sem aprovação.

## Limitações conhecidas (MVP)

- A qualidade da extração multimodal depende do modelo e da chave Gemini; o fallback é determinístico e baseado em regras.
- A deteção de duplicados é heurística.
- OCR e transcrição completos podem ser expandidos com conectores de produção.
- A autenticação usa JWT de demonstração; produção deve incluir refresh tokens, SSO/MFA e gestão de segredos.
- Os uploads usam armazenamento local; em produção deve ser usado object storage.

## Licença

MIT. Ver [`LICENSE`](LICENSE).
