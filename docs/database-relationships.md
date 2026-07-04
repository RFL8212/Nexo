# NEXO Database Relationships

## CRM

- `leads.convertedClientId` points to `clients`.
- `clients.leadId` keeps the source lead when a lead is converted.
- `contacts.clientId` links contacts to clients.
- `opportunities.clientId` and `opportunities.leadId` link opportunities to clients or leads.
- `opportunities.pipelineId` points to `pipelines`.
- `opportunities.stageId` points to `pipeline_stages`.
- `kanban_cards.opportunityId` points to `opportunities`.
- `kanban_cards.stageId` points to `pipeline_stages`.

## Commercial

- `proposal_items.proposalId` points to `proposals`.
- `proposal_items.productId` and `proposal_items.serviceId` point to sellable items.
- `proposals.clientId` points to `clients`.
- `proposals.opportunityId` points to `opportunities`.
- `proposals.contractId` points to the generated contract.
- `contracts.proposalId` points back to the approved proposal.
- `contracts.clientId` points to the customer.
- `accounts_receivable.contractId` stores receivables generated from contracts.

## Finance

- Payables, receivables, cash flow and invoices can reference `categories`, `cost_centers`, and `payment_methods`.
- `installments.payableId` and `installments.receivableId` split payable or receivable records.

## WhatsApp

- `whatsapp_contacts.clientId` and `whatsapp_contacts.leadId` connect phone contacts to CRM records.
- `whatsapp_conversations.clientId` and `whatsapp_conversations.leadId` bind support conversations to CRM.
- `whatsapp_messages.conversationId` stores the message timeline.
- `chatbot_sessions.conversationId` links automation state to conversations.
- `ai_summaries.conversationId` stores generated summaries.

## Tasks

Tasks can link to:

- `clients`
- `opportunities`
- `projects`
- `contracts`

Task comments, checklists, attachments, and activity logs all reference `tasks`.

## Documents

- `documents.currentVersionId` points to the active document version.
- `document_versions.documentId` stores the version history.
- `document_versions.fileAttachmentId` and other modules can reuse `file_attachments`.

## Integrations

- `webhooks.integrationId` points to `integrations`.
- `webhook_logs.webhookId` stores delivery attempts.
- `external_sync_logs.integrationId` stores sync history with `pending`, `success`, `failed`, and `retrying` states.
