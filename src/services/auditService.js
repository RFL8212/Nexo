const { AuditLog } = require('../models');

async function recordAudit({
  userId,
  companyId,
  module,
  action,
  entity,
  entityId,
  before,
  after,
  ip,
  userAgent
}) {
  return AuditLog.create({
    userId,
    companyId,
    module,
    action,
    entity,
    entityId,
    before,
    after,
    ip,
    userAgent,
    timestamp: new Date()
  });
}

module.exports = {
  recordAudit
};
