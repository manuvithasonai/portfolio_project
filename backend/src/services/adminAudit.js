const AuditLog = require('../models/AuditLog');
const AppError = require('../utils/AppError');

async function recordAdminAction(req, { action, resourceType, resourceId, changes = {} }) {
  try {
    await AuditLog.create({
      actor: req.user._id,
      action,
      resourceType,
      resourceId,
      changes,
      ipAddress: req.ip,
      userAgent: req.get('user-agent')?.slice(0, 500),
    });
  } catch {
    throw new AppError('Admin action could not be recorded.', 503);
  }
}

module.exports = { recordAdminAction };
