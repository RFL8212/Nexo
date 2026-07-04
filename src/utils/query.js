function buildListQuery(req, entity) {
  const query = {};
  const { status, assignedTo, clientId, leadId, opportunityId, dueDateFrom, dueDateTo } = req.query;

  if (status) query.status = status;
  if (assignedTo) query.assignedTo = assignedTo;
  if (clientId) query.clientId = clientId;
  if (leadId) query.leadId = leadId;
  if (opportunityId) query.opportunityId = opportunityId;

  if (dueDateFrom || dueDateTo) {
    query.dueDate = {};
    if (dueDateFrom) query.dueDate.$gte = new Date(dueDateFrom);
    if (dueDateTo) query.dueDate.$lte = new Date(dueDateTo);
  }

  if (entity.name !== 'Company' && !req.user?.isGlobalAdmin) {
    query.companyId = req.user.companyId;
  } else if (req.query.companyId) {
    query.companyId = req.query.companyId;
  }

  return query;
}

function pagination(req) {
  const page = Math.max(Number(req.query.page || 1), 1);
  const limit = Math.min(Math.max(Number(req.query.limit || 20), 1), 100);
  return {
    page,
    limit,
    skip: (page - 1) * limit
  };
}

module.exports = {
  buildListQuery,
  pagination
};
