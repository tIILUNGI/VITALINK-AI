# Security & Privacy (MVP)

## Implemented
- JWT authentication and role-based authorization middleware.
- Zod input validation on key endpoints.
- Audit logging for critical actions.
- File upload size limit and local storage isolation.
- Human approval required for action execution.
- Provenance model separates reported, inferred, verified, and human-confirmed information.

## Production hardening required
- Secrets management (vault/KMS), refresh tokens, MFA/SSO.
- Encryption at rest for DB/object storage; TLS everywhere.
- Strict file scanning, MIME sniffing, malware scanning, signed URLs.
- PII minimization, retention policies, consent flows, data subject controls.
- Rate limiting, WAF, CSRF protections where relevant, secure headers.
- Prompt injection defenses, output schema validation, model allowlists, red-team tests.
- Fine-grained RBAC/ABAC, organization scoping, and field-level protection for beneficiary data.
- Observability: structured logs, metrics, tracing, alerting.
