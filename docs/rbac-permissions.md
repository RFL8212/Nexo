# NEXO RBAC Permissions

NEXO uses role-based access control with three entities:

- `roles`
- `permissions`
- `users.roleIds`

## Permission Shape

Each permission has:

- `module`
- `action`
- `scope`
- `companyId`

Actions available for every module:

- `create`
- `read`
- `update`
- `delete`
- `list`
- `export`
- `import`
- `assign`
- `approve`
- `reject`
- `archive`
- `restore`

Scopes:

- `own`
- `team`
- `company`
- `global`

## Default Roles

- `super_admin`: global administrator.
- `admin`: company administrator.
- `manager`: broad company management access.
- `sales`: CRM and commercial access.
- `finance`: finance and contract access.
- `support`: WhatsApp, support, client, and task access.
- `viewer`: read-only access.

## Multi-company Rules

- Users with `isGlobalAdmin=true` may access multiple companies.
- Common users are always constrained to their `companyId`.
- The generic API controller automatically applies company filtering to operational records.
