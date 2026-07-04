# NEXO API Routes

Base URL:

```text
/api/v1
```

Authentication:

```text
POST /api/v1/auth/login
```

Every entity module uses the same REST pattern:

```text
GET    /api/v1/{module}/list
GET    /api/v1/{module}/:id
POST   /api/v1/{module}
PUT    /api/v1/{module}/:id
DELETE /api/v1/{module}/:id
POST   /api/v1/{module}/:id/restore
POST   /api/v1/{module}/export
POST   /api/v1/{module}/import
```

Examples:

```text
GET    /api/v1/clients/list
POST   /api/v1/leads
PUT    /api/v1/opportunities/:id
DELETE /api/v1/tasks/:id
POST   /api/v1/tasks/:id/restore
```

Workflow routes:

```text
POST /api/v1/leads/:id/convert
POST /api/v1/kanban_cards/:id/move
POST /api/v1/proposals/:id/generate-contract
POST /api/v1/contracts/:id/generate-receivable
GET  /api/v1/dashboard/summary
```

All protected routes require:

```text
Authorization: Bearer <jwt>
```

List filters support common fields:

- `companyId`
- `status`
- `assignedTo`
- `clientId`
- `leadId`
- `opportunityId`
- `dueDateFrom`
- `dueDateTo`
- `page`
- `limit`
