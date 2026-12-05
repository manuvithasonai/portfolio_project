const service = require('../services/adminProjects');
const safeProject = require('../utils/safeProject');
const { success } = require('../utils/response');

async function list(req, res, next) {
  try {
    const result = await service.listProjects(req.validated);
    return success(res, { projects: result.projects.map(safeProject) }, 'Projects retrieved.', 200, result.pagination);
  } catch (error) { return next(error); }
}
async function get(req, res, next) {
  try { return success(res, { project: safeProject(await service.getProject(req.params.projectId)) }, 'Project retrieved.'); }
  catch (error) { return next(error); }
}
async function verify(req, res, next) {
  try { return success(res, { project: safeProject(await service.verifyProject(req, req.params.projectId)) }, 'Project verified.'); }
  catch (error) { return next(error); }
}
async function reject(req, res, next) {
  try { return success(res, { project: safeProject(await service.rejectProject(req, req.params.projectId, req.validatedBySource.body.reason)) }, 'Project rejected.'); }
  catch (error) { return next(error); }
}
async function updateScore(req, res, next) {
  try { return success(res, { project: safeProject(await service.updateProjectScore(req, req.params.projectId, req.validatedBySource.body.projectScore)) }, 'Project score updated.'); }
  catch (error) { return next(error); }
}

module.exports = { list, get, verify, reject, updateScore };
