const { ExternalSyncLog } = require('../models');

async function recordExternalSync({
  companyId,
  createdBy,
  integrationId,
  externalProvider,
  externalId,
  entity,
  entityId,
  payload,
  response,
  errorMessage,
  status = 'pending'
}) {
  return ExternalSyncLog.create({
    companyId,
    createdBy,
    updatedBy: createdBy,
    integrationId,
    externalProvider,
    externalId,
    entity,
    entityId,
    payload,
    response,
    errorMessage,
    syncedAt: status === 'success' ? new Date() : null,
    status
  });
}

module.exports = {
  recordExternalSync
};
