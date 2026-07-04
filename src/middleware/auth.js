const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { User, Role, Permission } = require('../models');

async function loadPermissions(roleIds = []) {
  const roles = await Role.find({ _id: { $in: roleIds } }).populate('permissionIds');
  return roles.flatMap((role) =>
    role.permissionIds.map((permission) => ({
      module: permission.module,
      action: permission.action,
      scope: permission.scope,
      role: role.name
    }))
  );
}

async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;

    if (!token) {
      return res.status(401).json({ message: 'Missing bearer token' });
    }

    const payload = jwt.verify(token, env.jwtSecret);
    const user = await User.findOne({ _id: payload.sub }, null, { withDeleted: true });

    if (!user || user.deletedAt || !user.isActive) {
      return res.status(401).json({ message: 'Invalid user session' });
    }

    req.user = {
      id: user._id,
      companyId: user.companyId,
      isGlobalAdmin: user.isGlobalAdmin,
      roleIds: user.roleIds,
      permissions: user.isGlobalAdmin ? [{ module: '*', action: '*', scope: 'global' }] : await loadPermissions(user.roleIds)
    };

    return next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

module.exports = {
  requireAuth
};
