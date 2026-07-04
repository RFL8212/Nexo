const asyncHandler = require('../utils/asyncHandler');
const {
  Lead,
  Client,
  Opportunity,
  KanbanCard,
  PipelineStage,
  Proposal,
  Contract,
  AccountsReceivable,
  WhatsappConversation,
  Task
} = require('../models');
const { recordAudit } = require('../services/auditService');

function tenantQuery(req, extra = {}) {
  return req.user.isGlobalAdmin ? extra : { ...extra, companyId: req.user.companyId };
}

const convertLeadToClient = asyncHandler(async (req, res) => {
  const lead = await Lead.findOne(tenantQuery(req, { _id: req.params.id }));
  if (!lead) return res.status(404).json({ message: 'Lead not found' });

  const client = await Client.create({
    companyId: lead.companyId,
    createdBy: req.user.id,
    updatedBy: req.user.id,
    leadId: lead._id,
    name: req.body.name || lead.name,
    email: req.body.email || lead.email,
    phone: req.body.phone || lead.phone,
    assignedTo: lead.assignedTo,
    status: 'active'
  });

  const updatedLead = await Lead.findByIdAndUpdate(
    lead._id,
    { status: 'converted', convertedClientId: client._id, convertedAt: new Date(), updatedBy: req.user.id },
    { new: true }
  );

  await recordAudit({
    userId: req.user.id,
    companyId: lead.companyId,
    module: 'leads',
    action: 'approve',
    entity: 'Lead',
    entityId: lead._id,
    before: lead.toObject(),
    after: updatedLead.toObject(),
    ip: req.ip,
    userAgent: req.headers['user-agent']
  });

  return res.status(201).json({ lead: updatedLead, client });
});

const moveKanbanCard = asyncHandler(async (req, res) => {
  const { stageId, position = 0 } = req.body;
  const stage = await PipelineStage.findOne(tenantQuery(req, { _id: stageId }));
  if (!stage) return res.status(404).json({ message: 'Pipeline stage not found' });

  const before = await KanbanCard.findOne(tenantQuery(req, { _id: req.params.id }));
  if (!before) return res.status(404).json({ message: 'Kanban card not found' });

  const after = await KanbanCard.findByIdAndUpdate(
    before._id,
    { stageId, position, updatedBy: req.user.id },
    { new: true }
  );

  await Opportunity.findByIdAndUpdate(after.opportunityId, { stageId, updatedBy: req.user.id });

  await recordAudit({
    userId: req.user.id,
    companyId: after.companyId,
    module: 'kanban_cards',
    action: 'assign',
    entity: 'KanbanCard',
    entityId: after._id,
    before: before.toObject(),
    after: after.toObject(),
    ip: req.ip,
    userAgent: req.headers['user-agent']
  });

  return res.json(after);
});

const generateContractFromProposal = asyncHandler(async (req, res) => {
  const proposal = await Proposal.findOne(tenantQuery(req, { _id: req.params.id }));
  if (!proposal) return res.status(404).json({ message: 'Proposal not found' });

  const contract = await Contract.create({
    companyId: proposal.companyId,
    createdBy: req.user.id,
    updatedBy: req.user.id,
    clientId: proposal.clientId,
    proposalId: proposal._id,
    number: req.body.number || `CTR-${Date.now()}`,
    total: proposal.total,
    startsAt: req.body.startsAt,
    endsAt: req.body.endsAt,
    status: 'active'
  });

  const updatedProposal = await Proposal.findByIdAndUpdate(
    proposal._id,
    { contractId: contract._id, status: 'approved', approvedAt: new Date(), updatedBy: req.user.id },
    { new: true }
  );

  await recordAudit({
    userId: req.user.id,
    companyId: proposal.companyId,
    module: 'proposals',
    action: 'approve',
    entity: 'Proposal',
    entityId: proposal._id,
    before: proposal.toObject(),
    after: updatedProposal.toObject(),
    ip: req.ip,
    userAgent: req.headers['user-agent']
  });

  return res.status(201).json({ proposal: updatedProposal, contract });
});

const generateReceivableFromContract = asyncHandler(async (req, res) => {
  const contract = await Contract.findOne(tenantQuery(req, { _id: req.params.id }));
  if (!contract) return res.status(404).json({ message: 'Contract not found' });

  const receivable = await AccountsReceivable.create({
    companyId: contract.companyId,
    createdBy: req.user.id,
    updatedBy: req.user.id,
    clientId: contract.clientId,
    contractId: contract._id,
    categoryId: req.body.categoryId,
    costCenterId: req.body.costCenterId,
    paymentMethodId: req.body.paymentMethodId,
    amount: req.body.amount || contract.total,
    dueDate: req.body.dueDate,
    status: 'pending'
  });

  await recordAudit({
    userId: req.user.id,
    companyId: contract.companyId,
    module: 'contracts',
    action: 'approve',
    entity: 'Contract',
    entityId: contract._id,
    after: { receivableId: receivable._id },
    ip: req.ip,
    userAgent: req.headers['user-agent']
  });

  return res.status(201).json(receivable);
});

const dashboardSummary = asyncHandler(async (req, res) => {
  const companyId = req.user.companyId;
  const query = req.user.isGlobalAdmin && req.query.companyId ? { companyId: req.query.companyId } : { companyId };

  const [
    opportunitiesByStatus,
    leadsBySource,
    receivables,
    payables,
    conversationsByStatus,
    pendingTasks,
    activeContracts
  ] = await Promise.all([
    Opportunity.aggregate([{ $match: query }, { $group: { _id: '$status', total: { $sum: '$amount' }, count: { $sum: 1 } } }]),
    Lead.aggregate([{ $match: query }, { $group: { _id: '$source', count: { $sum: 1 } } }]),
    AccountsReceivable.aggregate([{ $match: query }, { $group: { _id: '$status', total: { $sum: '$amount' }, count: { $sum: 1 } } }]),
    require('../models').AccountsPayable.aggregate([{ $match: query }, { $group: { _id: '$status', total: { $sum: '$amount' }, count: { $sum: 1 } } }]),
    WhatsappConversation.aggregate([{ $match: query }, { $group: { _id: '$status', count: { $sum: 1 } } }]),
    Task.countDocuments({ ...query, status: { $ne: 'done' } }),
    Contract.countDocuments({ ...query, status: 'active' })
  ]);

  return res.json({
    salesByPeriod: opportunitiesByStatus,
    accountsReceivable: receivables,
    accountsPayable: payables,
    cashFlow: { receivables, payables },
    leadsBySource,
    opportunitiesByStatus,
    supportByChannel: conversationsByStatus,
    productivityByUser: { pendingTasks },
    activeContracts,
    pendingTasks
  });
});

module.exports = {
  convertLeadToClient,
  moveKanbanCard,
  generateContractFromProposal,
  generateReceivableFromContract,
  dashboardSummary
};
