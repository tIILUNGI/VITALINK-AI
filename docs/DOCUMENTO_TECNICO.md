# VITALINK AI — Documento Técnico

**Versão:** 1.0  
**Data:** 2026-05-18  
**Produto:** VITALINK AI — Inteligência Multimodal & Coordenação de Resposta Operacional

---

## 1. Sumário Executivo

O VITALINK AI é uma plataforma de inteligência operacional que transforma relatos humanos multimodais (texto, áudio, imagem, documento e localização) em informação estruturada, verificável e acionável. O sistema utiliza uma pipeline de IA com fallback determinístico, representa o estado operacional através de *Digital Twins* e impõe aprovação humana antes de ações críticas.

O MVP foi desenhado para cenários de emergência médica, desastres naturais e assistência social, com foco em rastreabilidade, governação e coordenação multi-institucional.

## 2. Objetivos do Sistema

- **Captar** sinais humanos por múltiplos canais, incluindo portal público sem autenticação.
- **Normalizar e analisar** informação não estruturada com IA, marcando inferências como `AI_INFERRED`.
- **Representar** incidentes, comunidades, recursos e beneficiários como Digital Twins vivos.
- **Recomendar ações** operacionais com prioridade, justificação e organização alvo.
- **Garantir controlo humano**: ações críticas exigem aprovação humana antes de execução.
- **Auditar** operações críticas com trilha rastreável.
- **Operar em tempo real** através de WebSocket para submissões, twins e ações.

## 3. Arquitetura de Alto Nível

### 3.1 Estilo Arquitetural

Monorepo com separação por camadas e domínios:

- `apps/web`: frontend SPA React.
- `apps/api`: API REST + WebSocket Node/Express.
- `packages/shared-types`: contratos de tipos compartilhados.
- `packages/validation`: schemas Zod compartilhados.
- `docs/`: documentação técnica e operacional.

### 3.2 Componentes

| Componente | Responsabilidade | Tecnologia |
|---|---|---|
| Portal Web | Landing, login/registo/recuperação, portal público de relato, painel operacional | React 18, TypeScript, Vite, Tailwind, TanStack Query, Zustand, Leaflet, Recharts |
| API | Autenticação, submissões, análise, twins, ações, auditoria, notificações, settings, perfil | Node.js, Express, TypeScript, Zod, Multer, JWT, bcrypt |
| Pipeline IA | Extração/classificação/avaliação de risco/recomendações | Google Gemini (`@google/generative-ai`) + fallback determinístico |
| Base de Dados | Persistência relacional e geoespacial | PostgreSQL 16 + PostGIS, Prisma ORM |
| Tempo real | Eventos operacionais push | WebSocket (`ws`) |
| Cache/Fila (infra) | Suporte a evolução para filas/cache | Redis 7 |
| Armazenamento | Uploads locais (avatar, evidências, anexos) | Disco local / volume Docker |

### 3.3 Fluxo Principal

1. **Intake**: utilizador público ou operador submete relato multimodal.
2. **Persistência**: submissão é gravada com estado inicial `RECEIVED`.
3. **Análise IA**: pipeline extrai entidades, tipo de incidente, severidade, urgência, confiança, informação em falta, contradições e recomendações.
4. **Digital Twin**: incidente/twin é criado ou atualizado com evidências e timeline.
5. **Ação**: sistema gera ações recomendadas (`PENDING_APPROVAL` quando requer aprovação humana).
6. **Decisão humana**: operador/admin aprova, rejeita, atribui e acompanha execução.
7. **Auditoria/Notificação**: eventos críticos geram logs de auditoria e notificações.

## 4. Modelo de Dados (Resumo)

### 4.1 Entidades Principais

| Entidade | Finalidade |
|---|---|
| `User` | Conta, credenciais, role, organização, avatar, tokens de reset |
| `Organization` | Instituição/entidade responsável |
| `Submission` | Relato recebido, tipo, conteúdo, localização, metadados, resultado IA |
| `MediaAsset` | Ficheiros associados a submissões |
| `Evidence` | Evidências ligadas a submissões/incidentes/twins |
| `Incident` | Incidente operacional classificado |
| `DigitalTwin` | Representação dinâmica de incidente/comunidade/recurso/beneficiário |
| `TwinEvent` | Timeline/eventos do twin |
| `Assessment` | Avaliação de risco, confiança, lacunas e recomendações |
| `Action` | Ação recomendada/executada com estado e prioridade |
| `Approval` | Decisão humana sobre ação |
| `Assignment` | Atribuição operacional |
| `Verification` | Verificação de evidência/twin |
| `Notification` | Notificações in-app |
| `AuditLog` | Trilha de auditoria |
| `Setting` | Configurações por categoria |
| `PasswordResetToken` | Token de redefinição (hash, expiração, uso) |

### 4.2 Enumerações Relevantes

- **Roles**: `ADMIN`, `OPERATOR`, `INSTITUTION`, `COMMUNITY`, `VIEWER`.
- **SubmissionStatus**: `RECEIVED`, `ANALYZING`, `NEEDS_VERIFICATION`, `PENDING_APPROVAL`, `APPROVED`, `ASSIGNED`, `IN_PROGRESS`, `RESOLVED`, `REJECTED`, `CLOSED`.
- **SubmissionType**: `TEXT`, `VOICE`, `IMAGE`, `DOCUMENT`, `LOCATION`, `NEWS`, `WEATHER`, `REPORT`, `MIXED`.
- **Provenance**: `REPORTED`, `AI_INFERRED`, `VERIFIED`, `HUMAN_CONFIRMED`.
- **TwinType**: `INCIDENT`, `COMMUNITY`, `RESOURCE`, `BENEFICIARY`.
- **Severity**: `LOW`, `MEDIUM`, `HIGH`, `CRITICAL`.
- **ActionStatus**: `PROPOSED`, `PENDING_APPROVAL`, `APPROVED`, `REJECTED`, `ASSIGNED`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`.

## 5. API (Resumo)

Base: `/api/v1`

### 5.1 Autenticação
- `POST /auth/login` — autenticação por email/password.
- `POST /auth/register` — criação de conta (role padrão `VIEWER`).
- `POST /auth/forgot-password` — pedido de redefinição (resposta genérica).
- `POST /auth/reset-password` — redefinição com token.
- `GET /auth/me` — utilizador autenticado.
- `PATCH /auth/profile` — atualização de nome/avatar (multipart).

### 5.2 Submissões
- `POST /submissions/public` — relato público sem autenticação (multipart).
- `POST /submissions` — submissão autenticada.
- `GET /submissions` — listagem operacional.

### 5.3 Operação
- `GET /dashboard` — métricas agregadas.
- `GET/POST /twins`, `GET /twins/:id` — Digital Twins.
- `GET/POST/PATCH /actions` — gestão de ações e aprovação humana.
- `POST /verifications` — verificação de evidência/twin.
- `GET /audit` — trilha de auditoria.
- `GET/POST /notifications` — notificações.
- `GET/PUT /settings` — configurações.

### 5.4 Tempo Real
- WebSocket: `/ws` — eventos para atualizações operacionais.

## 6. Pipeline de IA e Governação

### 6.1 Provider Abstraction

A IA é encapsulada por provider. Com `GEMINI_API_KEY`, o sistema usa Gemini; sem chave, usa fallback determinístico. Isto garante disponibilidade funcional do MVP em ambientes sem credenciais externas.

### 6.2 Saídas e Proveniência

Resultados inferidos são marcados como `AI_INFERRED`. O sistema distingue:
- `REPORTED`: informação reportada.
- `AI_INFERRED`: inferência automática.
- `VERIFIED`: verificado por processo/evidência.
- `HUMAN_CONFIRMED`: confirmado por humano.

### 6.3 Human-in-the-loop

Ações críticas ou sensíveis são criadas com `requiresHumanApproval=true` e estado inicial adequado para aprovação. O operador/admin decide aprovar, rejeitar, atribuir, iniciar e concluir.

## 7. Segurança

- **Autenticação**: JWT com expiração configurável (`JWT_EXPIRES_IN`).
- **Passwords**: hash bcrypt.
- **RBAC**: papéis `ADMIN/OPERATOR/INSTITUTION/COMMUNITY/VIEWER`.
- **Reset de password**: token aleatório, armazenado como hash SHA-256, expiração 1h, uso único, invalidação de tokens anteriores.
- **Anti-enumeração**: forgot-password retorna resposta genérica.
- **Auditoria**: registo de ações críticas (login/fluxos sensíveis/alterações operacionais).
- **Uploads**: Multer com limites; armazenamento local em volume.
- **Validação**: Zod no backend e schemas compartilhados.
- **CORS/origem**: `WEB_ORIGIN` configurável.
- **Segredos**: `.env`, não hardcoded em produção.

### 7.1 Recomendações para Produção

- SMTP real e políticas de entrega/DMARC.
- Rate limiting e proteção anti-abuso em auth/public endpoints.
- Gestão de segredos (vault/KMS).
- Storage S3-compatible com políticas de acesso.
- Observabilidade (logs estruturados, métricas, tracing).
- Migrações Prisma versionadas em vez de `db push` em produção.
- Política de retenção/privacidade para dados sensíveis e evidências.

## 8. Frontend / UX

- **Landing page**: identidade visual premium dark/navy/blue, narrativa de produto, secções de capacidades, cenários, processo, impacto e CTA.
- **Portal público `/report`**: submissão sem conta, formulário adaptativo por tipo, upload/gravação de áudio, mapa/localização.
- **Login/Registo/Recuperação**: fluxos completos com identidade visual alinhada.
- **App interno `/app`**: shell escuro, navegação operacional, dashboard, intake, submissões, twins, ações, mapa, auditoria, settings, perfil.
- **i18n**: PT/EN.
- **Acessibilidade/UX**: feedback de estados, validação, mensagens de erro/sucesso, responsividade.

## 9. Deployment

### 9.1 Docker Compose

Serviços: `postgres` (PostGIS), `redis`, `api`, `web`.

- Web: `http://localhost:5173`
- API: `http://localhost:4000`
- Health: `http://localhost:4000/health`

A API executa na inicialização: `prisma db push` + `seed` + `start`.

### 9.2 Variáveis de Ambiente (principais)

| Variável | Descrição |
|---|---|
| `DATABASE_URL` | Ligação PostgreSQL |
| `JWT_SECRET` | Segredo JWT |
| `GEMINI_API_KEY` | Chave Gemini (opcional; fallback sem ela) |
| `WEB_ORIGIN` | Origem CORS/frontend |
| `APP_URL` | URL base para links (reset password) |
| `SMTP_*` | Configuração de email |
| `STORAGE_LOCAL_PATH` | Diretório de uploads |

## 10. Limitações Conhecidas (MVP)

- Fallback de IA é determinístico, não substitui modelo treinado/ajustado.
- Armazenamento local; sem CDN/S3 por defeito.
- Sem fila assíncrona robusta para processamento pesado (Redis presente na infra, pipeline pode evoluir).
- Sem verificação de email no registo (pode ser adicionada).
- Sem MFA/rate limiting avançado.
- `db push` no arranque é adequado para MVP, não para produção governada.

## 11. Roadmap Técnico

1. **Email verification & account approval** por perfil/instituição.
2. **Rate limiting / captcha** em endpoints públicos e auth.
3. **Fila de processamento** (BullMQ/Redis) para IA e media.
4. **S3/Blob storage** e políticas de retenção.
5. **Observabilidade**: OpenTelemetry, métricas e alertas.
6. **RBAC fino** por organização e permissões por recurso.
7. **Modelos IA especializados** por domínio e avaliação contínua.
8. **Mobile/offline capture** para campo.
9. **Integrações**: SMS/WhatsApp, serviços meteorológicos, sistemas institucionais.

---

*VITALINK AI — Transforming human signals into verified, actionable response.*
