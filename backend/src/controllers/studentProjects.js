const service = require('../services/studentProjects');
const safeProject = require('../utils/safeProject');
const { success } = require('../utils/response');

async function create(req, res, next) {
  try { return success(res, { project: safeProject(await service.createProject(req.user, req.validated)) }, 'Project created.', 201); }
  catch (error) { return next(error); }
}
async function list(req, res, next) {
  try {
    const result = await service.listOwnProjects(req.user._id, req.validated);
    return success(res, { projects: result.projects.map(safeProject) }, 'Projects retrieved.', 200, result.pagination);
  } catch (error) { return next(error); }
}
async function get(req, res, next) {
  try { return success(res, { project: safeProject(await service.getOwnProject(req.user._id, req.params.projectId)) }, 'Project retrieved.'); }
  catch (error) { return next(error); }
}
async function update(req, res, next) {
  try { return success(res, { project: safeProject(await service.updateOwnProject(req.user, req.params.projectId, req.validatedBySource.body)) }, 'Project updated.'); }
  catch (error) { return next(error); }
}
async function screenshots(req, res, next) {
  try { return success(res, { screenshots: safeProject(await service.addScreenshots(req.user._id, req.params.projectId, req.files)).screenshots }, 'Project screenshots uploaded.', 201); }
  catch (error) { return next(error); }
}
async function removeScreenshot(req, res, next) {
  try { return success(res, await service.removeScreenshot(req.user._id, req.params.projectId, req.params.screenshotId), 'Screenshot removed.'); }
  catch (error) { return next(error); }
}
async function remove(req, res, next) {
  try { return success(res, await service.deleteOwnProject(req.user._id, req.params.projectId), 'Project deleted.'); }
  catch (error) { return next(error); }
}

module.exports = { create, list, get, update, screenshots, removeScreenshot, remove };
