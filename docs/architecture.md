# Architecture

## Overview
VITALINK AI is a modular monorepo:
- `apps/web`: React/Vite operator interface.
- `apps/api`: Express API, AI orchestration, Digital Twin management.
- `packages/shared-types`: shared domain types.
- `packages/validation`: Zod schemas.

## Backend modules
- `modules/auth`: JWT login/me.
- `modules/submissions`: multimodal intake + file upload.
- `modules/ai`: explicit processing endpoint.
- `agents/pipeline`: AI orchestration and Digital Twin updates.
- `modules/incidents`, `modules/twins`: case and twin read models.
- `modules/verifications`: human verification/evidence confirmation.
- `modules/actions`: recommendation approval, assignment, status workflow.
- `modules/audit`: audit log access.
- `websocket`: realtime event broadcasts.

## Data flow
1. Submission received via API (text/files/location).
2. Media stored through storage abstraction; submission persisted.
3. AI provider analyzes content (Gemini or fallback).
4. Pipeline normalizes result, detects possible duplicates, creates/updates Incident + Digital Twin.
5. Evidence, assessment, timeline events, and recommended actions are persisted.
6. Operators verify evidence and approve/assign actions.
7. Audit log and WebSocket events track changes.

## Design decisions
- **Hybrid AI**: LLM for interpretation; deterministic rules for permissions/state transitions.
- **Provenance**: evidence and events carry `REPORTED/AI_INFERRED/VERIFIED/HUMAN_CONFIRMED`.
- **Human control**: actions default to `PENDING_APPROVAL` and `requiresHumanApproval=true`.
- **Extensibility**: AI provider interface and storage abstraction isolate external dependencies.
