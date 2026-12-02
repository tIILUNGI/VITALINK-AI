# API Reference (MVP)

Base URL: `http://localhost:4000/api/v1`

## Auth
- `POST /auth/login` - `{ email, password }` → `{ token, user }`
- `GET /auth/me` - Bearer token required

## Dashboard
- `GET /dashboard` - aggregate metrics computed from DB.

## Submissions / Intake
- `POST /submissions` - multipart form: `data` (JSON string matching createSubmissionSchema) + `files[]`.
- `GET /submissions` - list recent submissions.
- `GET /submissions/:id` - submission detail.

## AI
- `POST /ai/process/:id` - manually trigger/re-run analysis pipeline (ADMIN/OPERATOR).

## Incidents
- `GET /incidents`
- `GET /incidents/:id`

## Digital Twins
- `GET /twins`
- `GET /twins/:id` - includes evidences, assessments, actions, relations.
- `GET /twins/:id/events` - timeline.

## Verification
- `POST /verifications` - `{ twinId, evidenceId?, status, notes? }`
- `GET /verifications`

## Actions
- `GET /actions`
- `POST /actions`
- `POST /actions/:id/approve` - `{ approved?: boolean, notes? }`
- `POST /actions/:id/assign` - `{ organizationId?, assignee?, notes? }`
- `PATCH /actions/:id/status` - `{ status, note? }`

## Audit
- `GET /audit-logs` (ADMIN/OPERATOR)

## Realtime
- WebSocket: `ws://localhost:4000/ws`
- Events: `connected`, `submission.status`, `twin.updated`, `action.updated`.
