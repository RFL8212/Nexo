const { validationResult } = require('express-validator');
const asyncHandler = require('../utils/asyncHandler');
const { buildListQuery, pagination } = require('../utils/query');
const { recordAudit } = require('../services/auditService');

function requireValidRequest(req) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const error = new Error('Invalid request payload');
    error.status = 422;
    error.details = errors.array();
    throw error;
  }
}

function tenantData(req, payload) {
  if (req.entity.name === 'Company') return payload;
  return {
    ...payload,
    companyId: payload.companyId || req.user.companyId
  };
}

const list = asyncHandler(async (req, res) => {
  const { model } = req.entity;
  const { page, limit, skip } = pagination(req);
  const query = buildListQuery(req, req.entity);
  const [items, total] = await Promise.all([
    model.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
    model.countDocuments(query)
  ]);
  res.json({ items, page, limit, total });
});

const read = asyncHandler(async (req, res) => {
  const { model } = req.entity;
  const query = { _id: req.params.id };
  if (req.entity.name !== 'Company' && !req.user.isGlobalAdmin) query.companyId = req.user.companyId;
  const item = await model.findOne(query);
  if (!item) return res.status(404).json({ message: 'Not found' });
  return res.json(item);
});

const create = asyncHandler(async (req, res) => {
  requireValidRequest(req);
  const { model, module, name } = req.entity;
  const payload = tenantData(req, {
    ...req.body,
    createdBy: req.user.id,
    updatedBy: req.user.id
  });
  const item = await model.create(payload);
  await recordAudit({
    userId: req.user.id,
    companyId: item.companyId,
    module,
    action: 'create',
    entity: name,
    entityId: item._id,
    after: item.toObject(),
    ip: req.ip,
    userAgent: req.headers['user-agent']
  });
  return res.status(201).json(item);
});

const update = asyncHandler(async (req, res) => {
  requireValidRequest(req);
  const { model, module, name } = req.entity;
  const query = { _id: req.params.id };
  if (req.entity.name !== 'Company' && !req.user.isGlobalAdmin) query.companyId = req.user.companyId;
  const before = await model.findOne(query);
  if (!before) return res.status(404).json({ message: 'Not found' });
  const after = await model.findByIdAndUpdate(
    before._id,
    { ...req.body, updatedBy: req.user.id },
    { new: true, runValidators: true }
  );
  await recordAudit({
    userId: req.user.id,
    companyId: after.companyId,
    module,
    action: 'update',
    entity: name,
    entityId: after._id,
    before: before.toObject(),
    after: after.toObject(),
    ip: req.ip,
    userAgent: req.headers['user-agent']
  });
  return res.json(after);
});

const softDelete = asyncHandler(async (req, res) => {
  const { model, module, name } = req.entity;
  const before = await model.findById(req.params.id);
  if (!before) return res.status(404).json({ message: 'Not found' });
  if (req.entity.name !== 'Company' && !req.user.isGlobalAdmin && String(before.companyId) !== String(req.user.companyId)) {
    return res.status(403).json({ message: 'Forbidden' });
  }
  const after = await model.softDeleteById(before._id, req.user.id);
  await recordAudit({
    userId: req.user.id,
    companyId: after.companyId,
    module,
    action: 'delete',
    entity: name,
    entityId: after._id,
    before: before.toObject(),
    after: after.toObject(),
    ip: req.ip,
    userAgent: req.headers['user-agent']
  });
  return res.json(after);
});

const restore = asyncHandler(async (req, res) => {
  const { model, module, name } = req.entity;
  const before = await model.findOne({ _id: req.params.id }, null, { withDeleted: true });
  if (!before) return res.status(404).json({ message: 'Not found' });
  if (req.entity.name !== 'Company' && !req.user.isGlobalAdmin && String(before.companyId) !== String(req.user.companyId)) {
    return res.status(403).json({ message: 'Forbidden' });
  }
  const after = await model.restoreById(before._id, req.user.id);
  await recordAudit({
    userId: req.user.id,
    companyId: after.companyId,
    module,
    action: 'restore',
    entity: name,
    entityId: after._id,
    before: before.toObject(),
    after: after.toObject(),
    ip: req.ip,
    userAgent: req.headers['user-agent']
  });
  return res.json(after);
});

const exportData = asyncHandler(async (req, res) => {
  const query = buildListQuery(req, req.entity);
  const items = await req.entity.model.find(query).sort({ createdAt: -1 });
  return res.json({ format: req.body.format || 'json', items });
});

const importData = asyncHandler(async (req, res) => {
  const records = Array.isArray(req.body.records) ? req.body.records : [];
  const payload = records.map((record) => tenantData(req, {
    ...record,
    createdBy: req.user.id,
    updatedBy: req.user.id
  }));
  const items = await req.entity.model.insertMany(payload, { ordered: false });
  await recordAudit({
    userId: req.user.id,
    companyId: req.user.companyId,
    module: req.entity.module,
    action: 'import',
    entity: req.entity.name,
    after: { count: items.length },
    ip: req.ip,
    userAgent: req.headers['user-agent']
  });
  return res.status(201).json({ imported: items.length, items });
});

module.exports = {
  list,
  read,
  create,
  update,
  softDelete,
  restore,
  exportData,
  importData
};
