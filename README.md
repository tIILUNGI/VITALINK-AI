# VITALINK AI

**Inteligência Multimodal & Coordenação de Resposta Operacional**  
*Multimodal Intelligence & Operational Response Coordination*

VITALINK AI é uma plataforma MVP para transformar relatos humanos não estruturados (texto, áudio, imagem, documento, localização) em inteligência operacional estruturada, verificável e acionável — representada por **Digital Twins** e suportada por fluxo humano de aprovação.

## Visão Geral

- **Portal público de relato** (`/report`): submissão sem autenticação, com formulário adaptativo por tipo (texto, áudio gravado/upload, imagem, documento, localização via mapa).
- **Painel operacional interno** (`/app`): dashboard com KPIs e gráficos, intake, submissões, digital twins, ações, mapa, auditoria, configurações e perfil.
- **Pipeline de IA**: provider Gemini com abstração e fallback determinístico quando `GEMINI_API_KEY` não está configurada. Inferências são marcadas como `AI_INFERRED`.
- **Human-in-the-loop**: ações críticas/recomendadas exigem aprovação humana antes de execução.
- **Bilingue (PT/EN)**: alternância de idioma na interface.
- **Tempo real**: atualizações via WebSocket para submissões, twins e ações.
- **Auditoria**: trilha de auditoria para operações críticas.

## Stack

| Camada | Tecnologias |
|---|---|
| Frontend | React, TypeScript, Vite, Tailwind CSS, TanStack Query, Zustand, Leaflet, Recharts |
| Backend | Node.js, TypeScript, Express, Zod, WebSocket, Multer, Prisma |
| Dados/Infra | PostgreSQL + PostGIS, Redis, Docker Compose |
| IA | Google Gemini (`@google/generative-ai`) + fallback determinístico |

## Estrutura do Repositório

```text
vitalink-ai/
  apps/
    api/                 # API Express, Prisma, pipeline IA, WebSocket, uploads
    web/                 # Frontend React
  packages/
    shared-types/        # Tipos compartilhados
    validation/          # Schemas/validação compartilhada
  docs/                  # Documentação
  docker-compose.yml
  .env.example
```

## Início Rápido (Docker)

### Pré-requisitos
- Docker Desktop / Docker Engine + Docker Compose

### Passos

1. Clonar e configurar ambiente:
   ```bash
   git clone https://github.com/tIILUNGI/VITALINK-AI.git
   cd VITALINK-AI
   cp .env.example .env
   ```
2. (Opcional) Definir `GEMINI_API_KEY` no `.env`. Sem chave, o sistema usa fallback determinístico.
3. Subir a stack:
   ```bash
   docker compose up --build -d
   ```
4. Acessar:
   - **Web**: http://localhost:5173
   - **Relato público**: http://localhost:5173/report
   - **Login**: http://localhost:5173/login
   - **API Health**: http://localhost:4000/health

> O container da API executa `prisma db push` + seed na inicialização.

## Desenvolvimento Local

### Pré-requisitos
- Node.js 20+
- PostgreSQL 16 + PostGIS (ou usar Postgres/Redis via Docker)

### Setup

```bash
cp .env.example .env
npm install
npm run db:generate
npm run db:push
npm run db:seed
npm run dev
```

## Credenciais de Demonstração

| Perfil | Email | Password |
|---|---|---|
| Admin | `admin@vitalink.ai` | `demo1234` |
| Operator | `operator@vitalink.ai` | `demo1234` |
| Institution | `institution@vitalink.ai` | `demo1234` |

## Cenários de Demonstração

### 1) Emergência Médica
- Submeter relato de emergência (texto/áudio/localização).
- Esperado: classificação crítica, Digital Twin de incidente, recomendações de ação, aprovação humana obrigatória.

### 2) Inundação / Desastre Natural
- Submeter relatos correlacionados com localização.
- Esperado: correlação de evidências, avaliação de risco, ação recomendada para coordenação/proteção civil.

### 3) Assistência Social
- Submeter pedido de apoio com dados incompletos.
- Esperado: caso estruturado, flags de informação em falta, encaminhamento para serviço social, acompanhamento por estado.

## Principais Rotas da API

### Auth
- `POST /api/v1/auth/login`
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

## Segurança e IA Responsável

- Inferências de IA são marcadas como **`AI_INFERRED`** e não são tratadas como verdade verificada automaticamente.
- Ações críticas exigem **aprovação humana**.
- Controlo de acesso por papéis (RBAC) em rotas sensíveis.
- Registo de auditoria para operações críticas.
- Não usar este MVP para diagnóstico médico autônomo, elegibilidade automática de benefícios ou despacho de emergência sem aprovação.

## Limitações Conhecidas (MVP)

- Qualidade de extração multimodal depende do modelo/chave Gemini; fallback é determinístico/regras.
- Deteção de duplicados é heurística.
- OCR/transcrição completos podem ser expandidos com conectores de produção.
- Autenticação é JWT de demonstração; produção deve incluir refresh tokens, SSO/MFA e gestão de segredos.
- Armazenamento local de uploads; em produção usar object storage.

## Licença

A definir pelo proprietário do repositório.
