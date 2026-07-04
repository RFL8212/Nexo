# NEXO Audit Log

Audit logs are stored in `audit_logs`.

Each relevant action stores:

- `userId`
- `companyId`
- `module`
- `action`
- `entity`
- `entityId`
- `before`
- `after`
- `ip`
- `userAgent`
- `timestamp`

The generic controller records audit events for:

- create
- update
- delete
- restore
- import

Workflow controllers record audit events for:

- lead conversion
- Kanban movement
- proposal approval and contract generation
- contract receivable generation

Audit records are append-only from the application perspective.
