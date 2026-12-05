const jwt = require('jsonwebtoken');
const env = require('../config/env');

function createToken(user) {
  return jwt.sign(
    { userId: user.id, role: user.role, ver: user.tokenVersion || 0 },
    env.JWT_SECRET,
    { subject: user.id, expiresIn: env.JWT_EXPIRES_IN, algorithm: 'HS256' },
  );
}

module.exports = { createToken };
