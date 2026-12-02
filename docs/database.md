# Database Model

PostgreSQL + PostGIS via Prisma. Main entities:

- **User, Organization, Role**: identity and RBAC.
- **Submission**: raw intake record, status, geo, AI result.
- **MediaAsset**: uploaded files associated with submission.
- **Evidence**: normalized evidence linked to submission/incident/twin, with provenance and confidence.
- **Incident**: operational case.
- **DigitalTwin**: dynamic representation of incident/community/resource/beneficiary.
- **TwinEvent**: append-only timeline.
- **TwinRelationship**: links between twins.
- **Verification**: human verification records.
- **Assessment**: risk/urgency/impact/confidence and recommendations.
- **Action, Approval, Assignment**: response workflow.
- **Notification**: operator/institution notifications.
- **AuditLog**: immutable-style audit trail.

## Provenance
`REPORTED`, `AI_INFERRED`, `VERIFIED`, `HUMAN_CONFIRMED`. AI output defaults to `AI_INFERRED`; human verification creates verification records and can update evidence provenance.

## Geospatial
PostGIS extension enabled. Lat/lng stored on Submission/Incident/DigitalTwin for map queries and proximity duplicate detection. Production can add geometry columns and spatial indexes.
