const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { User, UserSession } = require('../models');
const asyncHandler = require('../utils/asyncHandler');
const { recordAudit } = require('../services/auditService');

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: String(email || '').toLowerCase() }).select('+passwordHash');

  if (!user || !(await bcrypt.compare(password || '', user.passwordHash))) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  const token = jwt.sign({ sub: user._id, companyId: user.companyId }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn
  });

  await UserSession.create({
    companyId: user.companyId,
    userId: user._id,
    tokenHash: await bcrypt.hash(token, 4),
    ip: req.ip,
    userAgent: req.headers['user-agent'],
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    status: 'active'
  });

  await User.findByIdAndUpdate(user._id, { lastLoginAt: new Date() });
  await recordAudit({
    userId: user._id,
    companyId: user.companyId,
    module: 'auth',
    action: 'login',
    entity: 'User',
    entityId: user._id,
    ip: req.ip,
    userAgent: req.headers['user-agent']
  });

  return res.json({ token, user: { id: user._id, name: user.name, email: user.email, companyId: user.companyId } });
});

module.exports = {
  login
};
