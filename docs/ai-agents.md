# AI Agents & Pipeline

## Provider abstraction
`integrations/ai` defines an `AIProvider` interface:
- `GeminiProvider`: multimodal analysis via Google Gemini API when `GEMINI_API_KEY` is set.
- `FallbackProvider`: deterministic rule-based analysis for offline/demo operation.

## Pipeline (agents/pipeline.ts)
1. **Intake/Normalization**: load submission + media metadata.
2. **Perception/Context**: AI provider extracts summary, incident type, severity, entities, location, missing info, contradictions.
3. **Verification/Risk**: assessment persisted with urgency/impact/confidence; missing info and contradictions surfaced.
4. **Digital Twin**: create or update Incident and Digital Twin; correlate possible duplicates by type + proximity.
5. **Action**: persist recommended actions as `PENDING_APPROVAL`, `requiresHumanApproval=true`.
6. **Monitoring/Audit**: timeline events, notifications, audit log, websocket broadcasts.

## Safety rules
- AI never auto-verifies facts.
- External actions require human approval.
- Sensitive data should be minimized and protected by RBAC.
- Prompt injection is mitigated by treating user content as data and requiring structured JSON output; production should add stronger content isolation and allowlists.
