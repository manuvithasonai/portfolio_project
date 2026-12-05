const { getAdminAnalytics } = require('../services/adminAnalytics');
const { success } = require('../utils/response');

async function overview(_req, res, next) {
  try {
    return success(res, await getAdminAnalytics(), 'Admin analytics retrieved.');
  } catch (error) { return next(error); }
}

module.exports = { overview };
