const { getEntity } = require('../models');

function resolveEntity(req, res, next) {
  const entity = getEntity(req.params.module);
  if (!entity) {
    return res.status(404).json({ message: `Unknown module: ${req.params.module}` });
  }
  req.entity = entity;
  return next();
}

module.exports = {
  resolveEntity
};
