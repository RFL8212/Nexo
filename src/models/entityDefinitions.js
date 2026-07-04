const mongoose = require('mongoose');

const { ObjectId, Mixed } = mongoose.Schema.Types;

const status = (values, defaultValue = values[0]) => ({
  type: String,
  enum: values,
  default: defaultValue,
  index: true
});

const money = {
  type: Number,
  min: 0,
  default: 0
};

const email = {
  type: String,
  lowercase: true,
  trim: true,
  match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Invalid email format'],
  index: true
};

const phone = {
  type: String,
  trim: true,
  match: [/^\+?[0-9 ()-]{8,20}$/, 'Invalid phone format'],
  index: true
};

const documentNumber = {
  type: String,
  trim: true,
  match: [/^[0-9.\-/]{11,18}$/, 'Invalid CPF/CNPJ format']
};

const entityDefinitions = [
  {
    name: 'User',
    collection: 'users',
    module: 'users',
    fields: {
      name: { type: String, required: true, trim: true },
      email: { ...email, required: true, unique: true },
      passwordHash: { type: String, required: true, select: false },
      roleIds: [{ type: ObjectId, ref: 'Role', index: true }],
      employeeId: { type: ObjectId, ref: 'Employee' },
      lastLoginAt: Date,
      status: status(['active', 'inactive', 'blocked'], 'active'),
      isGlobalAdmin: { type: Boolean, default: false, index: true }
    }
  },
  {
    name: 'Role',
    collection: 'roles',
    module: 'roles',
    fields: {
      name: { type: String, required: true, trim: true, index: true },
      description: String,
      scope: status(['own', 'team', 'company', 'global'], 'company'),
      permissionIds: [{ type: ObjectId, ref: 'Permission' }]
    }
  },
  {
    name: 'Permission',
    collection: 'permissions',
    module: 'permissions',
    fields: {
      module: { type: String, required: true, index: true },
      action: { type: String, required: true, index: true },
      scope: status(['own', 'team', 'company', 'global'], 'company'),
      description: String
    }
  },
  {
    name: 'UserSession',
    collection: 'user_sessions',
    module: 'user_sessions',
    fields: {
      userId: { type: ObjectId, ref: 'User', required: true, index: true },
      tokenHash: { type: String, required: true },
      ip: String,
      userAgent: String,
      expiresAt: { type: Date, required: true },
      revokedAt: Date,
      status: status(['active', 'expired', 'revoked'], 'active')
    }
  },
  {
    name: 'PasswordReset',
    collection: 'password_resets',
    module: 'password_resets',
    fields: {
      userId: { type: ObjectId, ref: 'User', required: true, index: true },
      tokenHash: { type: String, required: true },
      expiresAt: { type: Date, required: true },
      usedAt: Date,
      status: status(['pending', 'used', 'expired'], 'pending')
    }
  },
  {
    name: 'AuditLog',
    collection: 'audit_logs',
    module: 'audit_logs',
    fields: {
      userId: { type: ObjectId, ref: 'User', index: true },
      module: { type: String, required: true, index: true },
      action: { type: String, required: true, index: true },
      entity: { type: String, required: true, index: true },
      entityId: { type: ObjectId, index: true },
      before: Mixed,
      after: Mixed,
      ip: String,
      userAgent: String,
      timestamp: { type: Date, default: Date.now, index: true }
    }
  },
  {
    name: 'Company',
    collection: 'companies',
    module: 'companies',
    fields: {
      legalName: { type: String, required: true, trim: true },
      tradeName: { type: String, required: true, trim: true },
      document: documentNumber,
      email,
      phone,
      status: status(['active', 'inactive'], 'active')
    }
  },
  {
    name: 'Branch',
    collection: 'branches',
    module: 'branches',
    fields: {
      name: { type: String, required: true },
      address: String,
      managerId: { type: ObjectId, ref: 'Employee' },
      status: status(['active', 'inactive'], 'active')
    }
  },
  {
    name: 'Department',
    collection: 'departments',
    module: 'departments',
    fields: {
      name: { type: String, required: true },
      branchId: { type: ObjectId, ref: 'Branch', index: true },
      managerId: { type: ObjectId, ref: 'Employee' },
      status: status(['active', 'inactive'], 'active')
    }
  },
  {
    name: 'Team',
    collection: 'teams',
    module: 'teams',
    fields: {
      name: { type: String, required: true },
      departmentId: { type: ObjectId, ref: 'Department', index: true },
      leaderId: { type: ObjectId, ref: 'Employee' },
      memberIds: [{ type: ObjectId, ref: 'Employee' }],
      status: status(['active', 'inactive'], 'active')
    }
  },
  {
    name: 'Employee',
    collection: 'employees',
    module: 'employees',
    fields: {
      userId: { type: ObjectId, ref: 'User', index: true },
      positionId: { type: ObjectId, ref: 'Position', index: true },
      departmentId: { type: ObjectId, ref: 'Department', index: true },
      teamId: { type: ObjectId, ref: 'Team', index: true },
      name: { type: String, required: true },
      email,
      phone,
      document: documentNumber,
      admissionDate: Date,
      status: status(['active', 'inactive', 'vacation', 'terminated'], 'active')
    }
  },
  {
    name: 'Position',
    collection: 'positions',
    module: 'positions',
    fields: {
      title: { type: String, required: true },
      description: String,
      level: String,
      status: status(['active', 'inactive'], 'active')
    }
  },
  {
    name: 'Lead',
    collection: 'leads',
    module: 'leads',
    fields: {
      name: { type: String, required: true },
      email,
      phone,
      source: { type: String, index: true },
      score: { type: Number, min: 0, default: 0 },
      assignedTo: { type: ObjectId, ref: 'User', index: true },
      convertedClientId: { type: ObjectId, ref: 'Client', index: true },
      convertedAt: Date,
      status: status(['new', 'contacted', 'qualified', 'converted', 'lost'], 'new')
    }
  },
  {
    name: 'Client',
    collection: 'clients',
    module: 'clients',
    fields: {
      name: { type: String, required: true },
      email,
      phone,
      document: documentNumber,
      leadId: { type: ObjectId, ref: 'Lead', index: true },
      assignedTo: { type: ObjectId, ref: 'User', index: true },
      status: status(['active', 'inactive', 'prospect'], 'active')
    }
  },
  {
    name: 'Contact',
    collection: 'contacts',
    module: 'contacts',
    fields: {
      clientId: { type: ObjectId, ref: 'Client', required: true, index: true },
      name: { type: String, required: true },
      email,
      phone,
      position: String,
      isPrimary: { type: Boolean, default: false },
      status: status(['active', 'inactive'], 'active')
    }
  },
  {
    name: 'Opportunity',
    collection: 'opportunities',
    module: 'opportunities',
    fields: {
      clientId: { type: ObjectId, ref: 'Client', index: true },
      leadId: { type: ObjectId, ref: 'Lead', index: true },
      pipelineId: { type: ObjectId, ref: 'Pipeline', required: true, index: true },
      stageId: { type: ObjectId, ref: 'PipelineStage', index: true },
      title: { type: String, required: true },
      amount: money,
      probability: { type: Number, min: 0, max: 100, default: 0 },
      assignedTo: { type: ObjectId, ref: 'User', index: true },
      expectedCloseDate: { type: Date, index: true },
      status: status(['open', 'won', 'lost', 'paused'], 'open')
    }
  },
  {
    name: 'Pipeline',
    collection: 'pipelines',
    module: 'pipelines',
    fields: {
      name: { type: String, required: true },
      description: String,
      isDefault: { type: Boolean, default: false },
      status: status(['active', 'inactive'], 'active')
    }
  },
  {
    name: 'PipelineStage',
    collection: 'pipeline_stages',
    module: 'pipeline_stages',
    fields: {
      pipelineId: { type: ObjectId, ref: 'Pipeline', required: true, index: true },
      name: { type: String, required: true },
      order: { type: Number, required: true },
      probability: { type: Number, min: 0, max: 100, default: 0 },
      status: status(['active', 'inactive'], 'active')
    }
  },
  {
    name: 'KanbanCard',
    collection: 'kanban_cards',
    module: 'kanban_cards',
    fields: {
      opportunityId: { type: ObjectId, ref: 'Opportunity', required: true, index: true },
      stageId: { type: ObjectId, ref: 'PipelineStage', required: true, index: true },
      title: { type: String, required: true },
      position: { type: Number, default: 0 },
      assignedTo: { type: ObjectId, ref: 'User', index: true },
      dueDate: { type: Date, index: true },
      status: status(['active', 'archived'], 'active')
    }
  },
  {
    name: 'Interaction',
    collection: 'interactions',
    module: 'interactions',
    fields: {
      clientId: { type: ObjectId, ref: 'Client', index: true },
      leadId: { type: ObjectId, ref: 'Lead', index: true },
      opportunityId: { type: ObjectId, ref: 'Opportunity', index: true },
      type: status(['call', 'email', 'meeting', 'whatsapp', 'note'], 'note'),
      description: { type: String, required: true },
      occurredAt: { type: Date, default: Date.now, index: true },
      assignedTo: { type: ObjectId, ref: 'User', index: true },
      status: status(['completed', 'pending'], 'completed')
    }
  },
  {
    name: 'FollowUp',
    collection: 'follow_ups',
    module: 'follow_ups',
    fields: {
      clientId: { type: ObjectId, ref: 'Client', index: true },
      leadId: { type: ObjectId, ref: 'Lead', index: true },
      opportunityId: { type: ObjectId, ref: 'Opportunity', index: true },
      title: { type: String, required: true },
      dueDate: { type: Date, required: true, index: true },
      assignedTo: { type: ObjectId, ref: 'User', index: true },
      status: status(['pending', 'done', 'overdue', 'canceled'], 'pending')
    }
  },
  {
    name: 'Product',
    collection: 'products',
    module: 'products',
    fields: {
      name: { type: String, required: true },
      sku: { type: String, trim: true, index: true },
      price: money,
      cost: money,
      categoryId: { type: ObjectId, ref: 'Category', index: true },
      status: status(['active', 'inactive'], 'active')
    }
  },
  {
    name: 'Service',
    collection: 'services',
    module: 'services',
    fields: {
      name: { type: String, required: true },
      description: String,
      price: money,
      categoryId: { type: ObjectId, ref: 'Category', index: true },
      status: status(['active', 'inactive'], 'active')
    }
  },
  {
    name: 'Proposal',
    collection: 'proposals',
    module: 'proposals',
    fields: {
      clientId: { type: ObjectId, ref: 'Client', required: true, index: true },
      opportunityId: { type: ObjectId, ref: 'Opportunity', index: true },
      contractId: { type: ObjectId, ref: 'Contract', index: true },
      number: { type: String, required: true, index: true },
      total: money,
      validUntil: Date,
      approvedAt: Date,
      status: status(['draft', 'sent', 'approved', 'rejected', 'expired'], 'draft')
    }
  },
  {
    name: 'ProposalItem',
    collection: 'proposal_items',
    module: 'proposal_items',
    fields: {
      proposalId: { type: ObjectId, ref: 'Proposal', required: true, index: true },
      productId: { type: ObjectId, ref: 'Product', index: true },
      serviceId: { type: ObjectId, ref: 'Service', index: true },
      description: { type: String, required: true },
      quantity: { type: Number, min: 0, default: 1 },
      unitPrice: money,
      total: money,
      status: status(['active', 'removed'], 'active')
    }
  },
  {
    name: 'Contract',
    collection: 'contracts',
    module: 'contracts',
    fields: {
      clientId: { type: ObjectId, ref: 'Client', required: true, index: true },
      proposalId: { type: ObjectId, ref: 'Proposal', index: true },
      number: { type: String, required: true, index: true },
      total: money,
      startsAt: Date,
      endsAt: Date,
      status: status(['draft', 'active', 'suspended', 'finished', 'canceled'], 'draft')
    }
  },
  {
    name: 'Commission',
    collection: 'commissions',
    module: 'commissions',
    fields: {
      userId: { type: ObjectId, ref: 'User', required: true, index: true },
      contractId: { type: ObjectId, ref: 'Contract', index: true },
      proposalId: { type: ObjectId, ref: 'Proposal', index: true },
      amount: money,
      percentage: { type: Number, min: 0, max: 100, default: 0 },
      dueDate: { type: Date, index: true },
      status: status(['pending', 'paid', 'canceled'], 'pending')
    }
  },
  {
    name: 'Goal',
    collection: 'goals',
    module: 'goals',
    fields: {
      userId: { type: ObjectId, ref: 'User', index: true },
      teamId: { type: ObjectId, ref: 'Team', index: true },
      title: { type: String, required: true },
      targetValue: money,
      currentValue: money,
      startsAt: Date,
      endsAt: Date,
      status: status(['active', 'completed', 'failed'], 'active')
    }
  },
  {
    name: 'AccountsPayable',
    collection: 'accounts_payable',
    module: 'accounts_payable',
    fields: {
      supplierName: { type: String, required: true },
      categoryId: { type: ObjectId, ref: 'Category', index: true },
      costCenterId: { type: ObjectId, ref: 'CostCenter', index: true },
      paymentMethodId: { type: ObjectId, ref: 'PaymentMethod', index: true },
      amount: money,
      dueDate: { type: Date, required: true, index: true },
      paidAt: Date,
      status: status(['pending', 'paid', 'overdue', 'canceled'], 'pending')
    }
  },
  {
    name: 'AccountsReceivable',
    collection: 'accounts_receivable',
    module: 'accounts_receivable',
    fields: {
      clientId: { type: ObjectId, ref: 'Client', index: true },
      contractId: { type: ObjectId, ref: 'Contract', index: true },
      categoryId: { type: ObjectId, ref: 'Category', index: true },
      costCenterId: { type: ObjectId, ref: 'CostCenter', index: true },
      paymentMethodId: { type: ObjectId, ref: 'PaymentMethod', index: true },
      amount: money,
      dueDate: { type: Date, required: true, index: true },
      receivedAt: Date,
      status: status(['pending', 'received', 'overdue', 'canceled'], 'pending')
    }
  },
  {
    name: 'CashFlow',
    collection: 'cash_flow',
    module: 'cash_flow',
    fields: {
      type: status(['inflow', 'outflow'], 'inflow'),
      sourceCollection: String,
      sourceId: ObjectId,
      categoryId: { type: ObjectId, ref: 'Category', index: true },
      costCenterId: { type: ObjectId, ref: 'CostCenter', index: true },
      paymentMethodId: { type: ObjectId, ref: 'PaymentMethod', index: true },
      amount: money,
      occurredAt: { type: Date, required: true, index: true },
      status: status(['planned', 'confirmed', 'canceled'], 'planned')
    }
  },
  {
    name: 'Category',
    collection: 'categories',
    module: 'categories',
    fields: {
      name: { type: String, required: true },
      type: status(['income', 'expense', 'product', 'service'], 'income'),
      parentId: { type: ObjectId, ref: 'Category', index: true },
      status: status(['active', 'inactive'], 'active')
    }
  },
  {
    name: 'CostCenter',
    collection: 'cost_centers',
    module: 'cost_centers',
    fields: {
      name: { type: String, required: true },
      code: { type: String, index: true },
      managerId: { type: ObjectId, ref: 'User' },
      status: status(['active', 'inactive'], 'active')
    }
  },
  {
    name: 'PaymentMethod',
    collection: 'payment_methods',
    module: 'payment_methods',
    fields: {
      name: { type: String, required: true },
      type: status(['cash', 'credit_card', 'debit_card', 'pix', 'bank_slip', 'bank_transfer'], 'pix'),
      status: status(['active', 'inactive'], 'active')
    }
  },
  {
    name: 'Installment',
    collection: 'installments',
    module: 'installments',
    fields: {
      payableId: { type: ObjectId, ref: 'AccountsPayable', index: true },
      receivableId: { type: ObjectId, ref: 'AccountsReceivable', index: true },
      number: { type: Number, required: true },
      amount: money,
      dueDate: { type: Date, required: true, index: true },
      status: status(['pending', 'paid', 'overdue', 'canceled'], 'pending')
    }
  },
  {
    name: 'Invoice',
    collection: 'invoices',
    module: 'invoices',
    fields: {
      clientId: { type: ObjectId, ref: 'Client', index: true },
      contractId: { type: ObjectId, ref: 'Contract', index: true },
      number: { type: String, required: true, index: true },
      amount: money,
      issuedAt: Date,
      dueDate: { type: Date, index: true },
      status: status(['draft', 'issued', 'paid', 'canceled'], 'draft')
    }
  },
  {
    name: 'FinancialReport',
    collection: 'financial_reports',
    module: 'financial_reports',
    fields: {
      name: { type: String, required: true },
      type: status(['cash_flow', 'payable', 'receivable', 'profit_loss'], 'cash_flow'),
      filters: Mixed,
      generatedAt: Date,
      status: status(['pending', 'ready', 'failed'], 'pending')
    }
  },
  {
    name: 'WhatsappAccount',
    collection: 'whatsapp_accounts',
    module: 'whatsapp_accounts',
    fields: {
      name: { type: String, required: true },
      phone,
      provider: String,
      status: status(['active', 'inactive', 'disconnected'], 'active')
    }
  },
  {
    name: 'WhatsappContact',
    collection: 'whatsapp_contacts',
    module: 'whatsapp_contacts',
    fields: {
      accountId: { type: ObjectId, ref: 'WhatsappAccount', index: true },
      clientId: { type: ObjectId, ref: 'Client', index: true },
      leadId: { type: ObjectId, ref: 'Lead', index: true },
      name: String,
      phone: { ...phone, required: true },
      status: status(['active', 'blocked'], 'active')
    }
  },
  {
    name: 'WhatsappConversation',
    collection: 'whatsapp_conversations',
    module: 'whatsapp_conversations',
    fields: {
      accountId: { type: ObjectId, ref: 'WhatsappAccount', required: true, index: true },
      contactId: { type: ObjectId, ref: 'WhatsappContact', index: true },
      clientId: { type: ObjectId, ref: 'Client', index: true },
      leadId: { type: ObjectId, ref: 'Lead', index: true },
      assignedTo: { type: ObjectId, ref: 'User', index: true },
      lastMessageAt: Date,
      status: status(['open', 'pending', 'closed'], 'open')
    }
  },
  {
    name: 'WhatsappMessage',
    collection: 'whatsapp_messages',
    module: 'whatsapp_messages',
    fields: {
      conversationId: { type: ObjectId, ref: 'WhatsappConversation', required: true, index: true },
      direction: status(['inbound', 'outbound'], 'inbound'),
      messageType: status(['text', 'image', 'audio', 'video', 'document', 'template'], 'text'),
      content: String,
      sentAt: Date,
      deliveredAt: Date,
      readAt: Date,
      status: status(['queued', 'sent', 'delivered', 'read', 'failed'], 'queued')
    }
  },
  {
    name: 'WhatsappTemplate',
    collection: 'whatsapp_templates',
    module: 'whatsapp_templates',
    fields: {
      name: { type: String, required: true },
      content: { type: String, required: true },
      variables: [String],
      status: status(['draft', 'approved', 'rejected'], 'draft')
    }
  },
  {
    name: 'ChatbotFlow',
    collection: 'chatbot_flows',
    module: 'chatbot_flows',
    fields: {
      name: { type: String, required: true },
      nodes: [Mixed],
      edges: [Mixed],
      status: status(['draft', 'active', 'inactive'], 'draft')
    }
  },
  {
    name: 'ChatbotSession',
    collection: 'chatbot_sessions',
    module: 'chatbot_sessions',
    fields: {
      flowId: { type: ObjectId, ref: 'ChatbotFlow', index: true },
      conversationId: { type: ObjectId, ref: 'WhatsappConversation', index: true },
      currentNodeId: String,
      context: Mixed,
      status: status(['active', 'finished', 'failed'], 'active')
    }
  },
  {
    name: 'AiSummary',
    collection: 'ai_summaries',
    module: 'ai_summaries',
    fields: {
      conversationId: { type: ObjectId, ref: 'WhatsappConversation', index: true },
      entity: String,
      entityId: ObjectId,
      summary: { type: String, required: true },
      generatedAt: { type: Date, default: Date.now },
      status: status(['ready', 'failed'], 'ready')
    }
  },
  {
    name: 'Project',
    collection: 'projects',
    module: 'projects',
    fields: {
      name: { type: String, required: true },
      clientId: { type: ObjectId, ref: 'Client', index: true },
      ownerId: { type: ObjectId, ref: 'User', index: true },
      startsAt: Date,
      endsAt: Date,
      status: status(['planned', 'active', 'paused', 'done', 'canceled'], 'planned')
    }
  },
  {
    name: 'Board',
    collection: 'boards',
    module: 'boards',
    fields: {
      projectId: { type: ObjectId, ref: 'Project', index: true },
      name: { type: String, required: true },
      status: status(['active', 'archived'], 'active')
    }
  },
  {
    name: 'BoardColumn',
    collection: 'board_columns',
    module: 'board_columns',
    fields: {
      boardId: { type: ObjectId, ref: 'Board', required: true, index: true },
      name: { type: String, required: true },
      order: { type: Number, default: 0 },
      status: status(['active', 'archived'], 'active')
    }
  },
  {
    name: 'Task',
    collection: 'tasks',
    module: 'tasks',
    fields: {
      title: { type: String, required: true },
      description: String,
      boardId: { type: ObjectId, ref: 'Board', index: true },
      columnId: { type: ObjectId, ref: 'BoardColumn', index: true },
      clientId: { type: ObjectId, ref: 'Client', index: true },
      opportunityId: { type: ObjectId, ref: 'Opportunity', index: true },
      projectId: { type: ObjectId, ref: 'Project', index: true },
      contractId: { type: ObjectId, ref: 'Contract', index: true },
      assignedTo: { type: ObjectId, ref: 'User', index: true },
      dueDate: { type: Date, index: true },
      priority: status(['low', 'medium', 'high', 'urgent'], 'medium'),
      status: status(['todo', 'doing', 'review', 'done', 'blocked'], 'todo')
    }
  },
  {
    name: 'TaskComment',
    collection: 'task_comments',
    module: 'task_comments',
    fields: {
      taskId: { type: ObjectId, ref: 'Task', required: true, index: true },
      comment: { type: String, required: true },
      status: status(['active', 'hidden'], 'active')
    }
  },
  {
    name: 'TaskChecklist',
    collection: 'task_checklists',
    module: 'task_checklists',
    fields: {
      taskId: { type: ObjectId, ref: 'Task', required: true, index: true },
      title: { type: String, required: true },
      items: [{ title: String, done: Boolean, doneAt: Date }],
      status: status(['active', 'completed'], 'active')
    }
  },
  {
    name: 'TaskAttachment',
    collection: 'task_attachments',
    module: 'task_attachments',
    fields: {
      taskId: { type: ObjectId, ref: 'Task', required: true, index: true },
      fileAttachmentId: { type: ObjectId, ref: 'FileAttachment', index: true },
      status: status(['active', 'removed'], 'active')
    }
  },
  {
    name: 'TaskActivityLog',
    collection: 'task_activity_logs',
    module: 'task_activity_logs',
    fields: {
      taskId: { type: ObjectId, ref: 'Task', required: true, index: true },
      action: { type: String, required: true },
      before: Mixed,
      after: Mixed,
      status: status(['recorded'], 'recorded')
    }
  },
  {
    name: 'Calendar',
    collection: 'calendars',
    module: 'calendars',
    fields: {
      name: { type: String, required: true },
      ownerId: { type: ObjectId, ref: 'User', index: true },
      visibility: status(['private', 'team', 'company'], 'private'),
      status: status(['active', 'inactive'], 'active')
    }
  },
  {
    name: 'Event',
    collection: 'events',
    module: 'events',
    fields: {
      calendarId: { type: ObjectId, ref: 'Calendar', required: true, index: true },
      title: { type: String, required: true },
      startsAt: { type: Date, required: true, index: true },
      endsAt: { type: Date, required: true },
      attendees: [{ type: ObjectId, ref: 'User' }],
      clientId: { type: ObjectId, ref: 'Client', index: true },
      status: status(['scheduled', 'done', 'canceled'], 'scheduled')
    }
  },
  {
    name: 'Reminder',
    collection: 'reminders',
    module: 'reminders',
    fields: {
      eventId: { type: ObjectId, ref: 'Event', index: true },
      userId: { type: ObjectId, ref: 'User', index: true },
      remindAt: { type: Date, required: true, index: true },
      message: String,
      status: status(['pending', 'sent', 'canceled'], 'pending')
    }
  },
  {
    name: 'MeetingNote',
    collection: 'meeting_notes',
    module: 'meeting_notes',
    fields: {
      eventId: { type: ObjectId, ref: 'Event', index: true },
      content: { type: String, required: true },
      decisions: [String],
      actionItems: [String],
      status: status(['draft', 'published'], 'draft')
    }
  },
  {
    name: 'Document',
    collection: 'documents',
    module: 'documents',
    fields: {
      title: { type: String, required: true },
      categoryId: { type: ObjectId, ref: 'DocumentCategory', index: true },
      currentVersionId: { type: ObjectId, ref: 'DocumentVersion' },
      clientId: { type: ObjectId, ref: 'Client', index: true },
      status: status(['draft', 'published', 'archived'], 'draft')
    }
  },
  {
    name: 'DocumentVersion',
    collection: 'document_versions',
    module: 'document_versions',
    fields: {
      documentId: { type: ObjectId, ref: 'Document', required: true, index: true },
      version: { type: Number, required: true },
      content: String,
      fileAttachmentId: { type: ObjectId, ref: 'FileAttachment' },
      status: status(['active', 'superseded'], 'active')
    }
  },
  {
    name: 'DocumentCategory',
    collection: 'document_categories',
    module: 'document_categories',
    fields: {
      name: { type: String, required: true },
      parentId: { type: ObjectId, ref: 'DocumentCategory', index: true },
      status: status(['active', 'inactive'], 'active')
    }
  },
  {
    name: 'FileAttachment',
    collection: 'file_attachments',
    module: 'file_attachments',
    fields: {
      filename: { type: String, required: true },
      mimeType: String,
      size: { type: Number, min: 0, default: 0 },
      url: { type: String, required: true },
      entity: String,
      entityId: ObjectId,
      status: status(['active', 'removed'], 'active')
    }
  },
  {
    name: 'Integration',
    collection: 'integrations',
    module: 'integrations',
    fields: {
      name: { type: String, required: true },
      provider: { type: String, required: true, index: true },
      config: Mixed,
      status: status(['active', 'inactive', 'error'], 'active')
    }
  },
  {
    name: 'ApiKey',
    collection: 'api_keys',
    module: 'api_keys',
    fields: {
      name: { type: String, required: true },
      keyHash: { type: String, required: true, select: false },
      scopes: [String],
      expiresAt: Date,
      lastUsedAt: Date,
      status: status(['active', 'revoked', 'expired'], 'active')
    }
  },
  {
    name: 'Webhook',
    collection: 'webhooks',
    module: 'webhooks',
    fields: {
      integrationId: { type: ObjectId, ref: 'Integration', index: true },
      url: { type: String, required: true },
      events: [String],
      secretHash: { type: String, select: false },
      status: status(['active', 'inactive'], 'active')
    }
  },
  {
    name: 'WebhookLog',
    collection: 'webhook_logs',
    module: 'webhook_logs',
    fields: {
      webhookId: { type: ObjectId, ref: 'Webhook', index: true },
      event: String,
      payload: Mixed,
      response: Mixed,
      statusCode: Number,
      status: status(['pending', 'success', 'failed'], 'pending')
    }
  },
  {
    name: 'ExternalSyncLog',
    collection: 'external_sync_logs',
    module: 'external_sync_logs',
    fields: {
      integrationId: { type: ObjectId, ref: 'Integration', index: true },
      externalProvider: { type: String, required: true, index: true },
      externalId: { type: String, index: true },
      entity: String,
      entityId: ObjectId,
      payload: Mixed,
      response: Mixed,
      errorMessage: String,
      syncedAt: Date,
      status: status(['pending', 'success', 'failed', 'retrying'], 'pending')
    }
  },
  {
    name: 'Dashboard',
    collection: 'dashboards',
    module: 'dashboards',
    fields: {
      name: { type: String, required: true },
      ownerId: { type: ObjectId, ref: 'User', index: true },
      layout: Mixed,
      visibility: status(['private', 'team', 'company'], 'company'),
      status: status(['active', 'archived'], 'active')
    }
  },
  {
    name: 'Widget',
    collection: 'widgets',
    module: 'widgets',
    fields: {
      dashboardId: { type: ObjectId, ref: 'Dashboard', required: true, index: true },
      type: { type: String, required: true },
      title: { type: String, required: true },
      query: Mixed,
      position: Mixed,
      status: status(['active', 'inactive'], 'active')
    }
  },
  {
    name: 'Kpi',
    collection: 'kpis',
    module: 'kpis',
    fields: {
      name: { type: String, required: true },
      metric: { type: String, required: true },
      target: money,
      current: money,
      period: String,
      status: status(['active', 'inactive'], 'active')
    }
  },
  {
    name: 'Report',
    collection: 'reports',
    module: 'reports',
    fields: {
      name: { type: String, required: true },
      type: { type: String, required: true },
      filters: Mixed,
      schedule: Mixed,
      status: status(['active', 'inactive'], 'active')
    }
  },
  {
    name: 'ReportExport',
    collection: 'report_exports',
    module: 'report_exports',
    fields: {
      reportId: { type: ObjectId, ref: 'Report', index: true },
      format: status(['csv', 'xlsx', 'pdf', 'json'], 'csv'),
      fileAttachmentId: { type: ObjectId, ref: 'FileAttachment' },
      exportedAt: Date,
      status: status(['pending', 'ready', 'failed'], 'pending')
    }
  },
  {
    name: 'SystemSetting',
    collection: 'system_settings',
    module: 'system_settings',
    fields: {
      key: { type: String, required: true, index: true },
      value: Mixed,
      group: String,
      status: status(['active', 'inactive'], 'active')
    }
  },
  {
    name: 'NotificationSetting',
    collection: 'notification_settings',
    module: 'notification_settings',
    fields: {
      userId: { type: ObjectId, ref: 'User', index: true },
      channel: status(['email', 'whatsapp', 'push', 'in_app'], 'email'),
      event: { type: String, required: true },
      enabled: { type: Boolean, default: true },
      status: status(['active', 'inactive'], 'active')
    }
  },
  {
    name: 'EmailTemplate',
    collection: 'email_templates',
    module: 'email_templates',
    fields: {
      name: { type: String, required: true },
      subject: { type: String, required: true },
      body: { type: String, required: true },
      variables: [String],
      status: status(['draft', 'active', 'inactive'], 'draft')
    }
  },
  {
    name: 'AutomationRule',
    collection: 'automation_rules',
    module: 'automation_rules',
    fields: {
      name: { type: String, required: true },
      trigger: Mixed,
      conditions: [Mixed],
      actions: [Mixed],
      status: status(['active', 'inactive', 'paused'], 'active')
    }
  }
];

module.exports = entityDefinitions;
