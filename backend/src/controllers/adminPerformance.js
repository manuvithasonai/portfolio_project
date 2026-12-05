const service = require('../services/adminPerformance');
const { success } = require('../utils/response');

async function createAssessment(req, res, next) {
  try { return success(res, { assessment: await service.createAssessment(req.user, req, req.validated) }, 'Assessment created.', 201); }
  catch (error) { return next(error); }
}
async function listAssessments(req, res, next) {
  try {
    const result = await service.listAssessments(req.validated);
    return success(res, { assessments: result.items }, 'Assessments retrieved.', 200, result.pagination);
  } catch (error) { return next(error); }
}
async function updateAssessment(req, res, next) {
  try { return success(res, { assessment: await service.updateAssessment(req, req.params.assessmentId, req.validatedBySource.body) }, 'Assessment updated.'); }
  catch (error) { return next(error); }
}
async function createMark(req, res, next) {
  try { return success(res, { mark: await service.createMark(req.user, req, req.validated) }, 'Mark recorded.', 201); }
  catch (error) { return next(error); }
}
async function listMarks(req, res, next) {
  try {
    const result = await service.listMarks(req.validated);
    return success(res, { marks: result.items }, 'Marks retrieved.', 200, result.pagination);
  } catch (error) { return next(error); }
}
async function updateMark(req, res, next) {
  try { return success(res, { mark: await service.updateMark(req.user, req, req.params.markId, req.validatedBySource.body) }, 'Mark updated.'); }
  catch (error) { return next(error); }
}
async function studentPerformance(req, res, next) {
  try { return success(res, await service.studentPerformance(req.params.studentId), 'Student performance retrieved.'); }
  catch (error) { return next(error); }
}

module.exports = { createAssessment, listAssessments, updateAssessment, createMark, listMarks, updateMark, studentPerformance };
