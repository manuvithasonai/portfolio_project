const AppError = require('../utils/AppError');

function hasUnsafeKey(value) {
  if (Array.isArray(value)) return value.some(hasUnsafeKey);
  if (!value || typeof value !== 'object') return false;
  return Object.entries(value).some(([key, nested]) => (
    key.startsWith('$') || key.includes('.') || ['__proto__', 'prototype', 'constructor'].includes(key)
    || hasUnsafeKey(nested)
  ));
}

function mongoInputGuard(req, _res, next) {
  if (hasUnsafeKey(req.body) || hasUnsafeKey(req.query)) {
    return next(new AppError('Request contains unsupported field names.', 400));
  }
  return next();
}

module.exports = mongoInputGuard;
