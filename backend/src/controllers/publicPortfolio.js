const { getPublicPortfolio } = require('../services/publicPortfolio');
const { success } = require('../utils/response');

async function getBySlug(req, res, next) {
  try {
    return success(res, await getPublicPortfolio(req.validated.slug), 'Public portfolio retrieved.');
  } catch (error) { return next(error); }
}

module.exports = { getBySlug };
