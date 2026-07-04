# NEXO Database Schema

NEXO uses MongoDB with Mongoose. All collections are declared in `src/models/entityDefinitions.js` and materialized in `src/models/index.js`.

## Base Fields

Every document includes:

- `_id`
- `companyId`
- `createdBy`
- `updatedBy`
- `createdAt`
- `updatedAt`
- `deletedAt`
- `isActive`
- `externalId`

`Company` is the root tenant entity and does not require `companyId` on creation. All other operational records are tenant-scoped.

## Collections

Security:

- `users`
- `roles`
- `permissions`
- `user_sessions`
- `password_resets`
- `audit_logs`

Organization:

- `companies`
- `branches`
- `departments`
- `teams`
- `employees`
- `positions`

CRM:

- `leads`
- `clients`
- `contacts`
- `opportunities`
- `pipelines`
- `pipeline_stages`
- `kanban_cards`
- `interactions`
- `follow_ups`

Commercial:

- `products`
- `services`
- `proposals`
- `proposal_items`
- `contracts`
- `commissions`
- `goals`

Finance:

- `accounts_payable`
- `accounts_receivable`
- `cash_flow`
- `categories`
- `cost_centers`
- `payment_methods`
- `installments`
- `invoices`
- `financial_reports`

WhatsApp and support:

- `whatsapp_accounts`
- `whatsapp_contacts`
- `whatsapp_conversations`
- `whatsapp_messages`
- `whatsapp_templates`
- `chatbot_flows`
- `chatbot_sessions`
- `ai_summaries`

Projects and tasks:

- `projects`
- `boards`
- `board_columns`
- `tasks`
- `task_comments`
- `task_checklists`
- `task_attachments`
- `task_activity_logs`

Agenda:

- `calendars`
- `events`
- `reminders`
- `meeting_notes`

Documents:

- `documents`
- `document_versions`
- `document_categories`
- `file_attachments`

Integrations:

- `integrations`
- `api_keys`
- `webhooks`
- `webhook_logs`
- `external_sync_logs`

Dashboard:

- `dashboards`
- `widgets`
- `kpis`
- `reports`
- `report_exports`

Settings:

- `system_settings`
- `notification_settings`
- `email_templates`
- `automation_rules`

## Indexes

The shared base plugin creates indexes for:

- `companyId`
- `createdAt`
- `status`
- `email`
- `phone`
- `clientId`
- `leadId`
- `opportunityId`
- `assignedTo`
- `dueDate`
- `deletedAt`
- `externalId`
- compound `companyId + status`
- compound `companyId + createdAt`

Entity-specific unique indexes are also created for users, roles, and permissions.

## Initial Admin

`npm run db:seed` creates an initial administrator. Configure it with:

- `NEXO_ADMIN_EMAIL`
- `NEXO_ADMIN_PASSWORD`

If no password is provided, the seed script generates one at runtime and prints it once in the terminal.
