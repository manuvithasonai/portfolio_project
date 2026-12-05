const service = require('../services/adminUsers');
const safeUser = require('../utils/safeUser');
const safeProject = require('../utils/safeProject');
const { success } = require('../utils/response');

async function create(req, res, next) {
  try {
    const { user, temporaryPassword } = await service.createStudent(req, req.validated);
    return success(res, { user: safeUser(user), temporaryPassword }, 'Student created. Deliver the temporary password through a separate secure channel.', 201);
  } catch (error) { return next(error); }
}
async function list(req, res, next) {
  try {
    const result = await service.listStudents(req.validated);
    return success(res, { students: result.students.map(safeUser) }, 'Students retrieved.', 200, result.pagination);
  } catch (error) { return next(error); }
}
async function get(req, res, next) {
  try { return success(res, { student: safeUser(await service.getStudent(req.params.studentId)) }, 'Student retrieved.'); }
  catch (error) { return next(error); }
}
async function update(req, res, next) {
  try { return success(res, { student: safeUser(await service.updateStudent(req, req.params.studentId, req.validatedBySource.body)) }, 'Student updated.'); }
  catch (error) { return next(error); }
}
async function setActive(req, res, next) {
  try {
    const active = req.validatedBySource.body.isActive;
    return success(res, { student: safeUser(await service.setStudentActive(req, req.params.studentId, active)) }, active ? 'Student activated.' : 'Student deactivated.');
  } catch (error) { return next(error); }
}
async function resetPassword(req, res, next) {
  try {
    const result = await service.resetStudentPassword(req, req.params.studentId);
    return success(res, { student: safeUser(result.student), temporaryPassword: result.temporaryPassword }, 'Temporary password generated. Deliver it through a separate secure channel.');
  } catch (error) { return next(error); }
}
async function projects(req, res, next) {
  try {
    const result = await service.listStudentProjects(req.params.studentId, req.validated.page, req.validated.limit);
    return success(res, { projects: result.projects.map(safeProject) }, 'Student projects retrieved.', 200, result.pagination);
  } catch (error) { return next(error); }
}
async function performance(req, res, next) {
  try { return success(res, await service.studentPerformance(req.params.studentId), 'Student performance retrieved.'); }
  catch (error) { return next(error); }
}

module.exports = { create, list, get, update, setActive, resetPassword, projects, performance };
