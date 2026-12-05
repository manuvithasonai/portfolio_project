const { listStudentMarks, getPerformance } = require('../services/performance');
const { success } = require('../utils/response');

async function marks(req, res, next) {
  try {
    const result = await listStudentMarks(req.user._id, req.validated.page, req.validated.limit);
    return success(res, { marks: result.items }, 'Marks retrieved.', 200, result.pagination);
  } catch (error) { return next(error); }
}

async function assessmentHistory(req, res, next) {
  try {
    const result = await getPerformance(req.user._id);
    return success(res, { assessmentHistory: result.assessmentHistory }, 'Assessment history retrieved.');
  } catch (error) { return next(error); }
}

async function performance(req, res, next) {
  try { return success(res, await getPerformance(req.user._id), 'Performance retrieved.'); }
  catch (error) { return next(error); }
}

module.exports = { marks, assessmentHistory, performance };
