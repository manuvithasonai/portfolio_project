const bcrypt = require('bcrypt');
const { randomBytes } = require('node:crypto');
const User = require('../models/User');
const Project = require('../models/Project');
const AppError = require('../utils/AppError');
const { getPerformance } = require('./performance');
const { recordAdminAction } = require('./adminAudit');

function escapeRegex(value) { return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
function duplicateError(error) {
  if (error.code === 11000) return new AppError('A username, email, portfolio slug, or Aarohan ID is already in use.', 409);
  return error;
}
function ensureObjectId(id) {
  if (!/^[a-f\d]{24}$/i.test(id)) throw new AppError('Invalid student ID.', 400);
}
function generateTemporaryPassword() { return randomBytes(18).toString('base64url'); }

async function generateAarohanId() {
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const candidate = `ARH-${new Date().getFullYear()}-${randomBytes(4).toString('hex').toUpperCase()}`;
    if (!await User.exists({ aarohanId: candidate })) return candidate;
  }
  throw new AppError('Unable to generate a unique Aarohan ID. Please retry.', 503);
}

async function createStudent(req, data) {
  const temporaryPassword = generateTemporaryPassword();
  let user;
  try {
    user = await User.create({
      ...data,
      aarohanId: await generateAarohanId(),
      passwordHash: await bcrypt.hash(temporaryPassword, 12),
      role: 'STUDENT',
      isActive: true,
      mustChangePassword: true,
    });
  } catch (error) { throw duplicateError(error); }
  await recordAdminAction(req, { action: 'student.create', resourceType: 'User', resourceId: user._id, changes: { role: 'STUDENT', fields: Object.keys(data), aarohanIdGenerated: true } });
  return { user, temporaryPassword };
}

async function listStudents({ page, limit, q, searchBy, isActive, course, mustChangePassword }) {
  const filter = { role: 'STUDENT' };
  if (q) filter[{ name: 'fullName', aarohanId: 'aarohanId', username: 'username' }[searchBy]] = { $regex: escapeRegex(q), $options: 'i' };
  if (isActive !== undefined) filter.isActive = isActive === 'true';
  if (course) filter.course = course;
  if (mustChangePassword !== undefined) filter.mustChangePassword = mustChangePassword === 'true';
  const [students, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit),
    User.countDocuments(filter),
  ]);
  return { students, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
}

async function getStudent(id) {
  ensureObjectId(id);
  const student = await User.findOne({ _id: id, role: 'STUDENT' }).select('+tokenVersion');
  if (!student) throw new AppError('Student not found.', 404);
  return student;
}

async function updateStudent(req, id, changes) {
  ensureObjectId(id);
  let student;
  try {
    student = await User.findOneAndUpdate({ _id: id, role: 'STUDENT' }, { $set: changes }, { new: true, runValidators: true });
  } catch (error) { throw duplicateError(error); }
  if (!student) throw new AppError('Student not found.', 404);
  await recordAdminAction(req, { action: 'student.update', resourceType: 'User', resourceId: student._id, changes: { fields: Object.keys(changes) } });
  return student;
}

async function setStudentActive(req, id, isActive) {
  ensureObjectId(id);
  const student = await User.findOneAndUpdate({ _id: id, role: 'STUDENT' },
    { $set: { isActive }, ...(isActive ? {} : { $inc: { tokenVersion: 1 } }) },
    { new: true, runValidators: true });
  if (!student) throw new AppError('Student not found.', 404);
  await recordAdminAction(req, { action: isActive ? 'student.activate' : 'student.deactivate', resourceType: 'User', resourceId: student._id, changes: { isActive } });
  return student;
}

async function resetStudentPassword(req, id) {
  const student = await getStudent(id);
  const temporaryPassword = generateTemporaryPassword();
  student.passwordHash = await bcrypt.hash(temporaryPassword, 12);
  student.mustChangePassword = true;
  student.tokenVersion = (student.tokenVersion || 0) + 1;
  await student.save();
  await recordAdminAction(req, { action: 'student.password_reset', resourceType: 'User', resourceId: student._id, changes: { mustChangePassword: true } });
  return { student, temporaryPassword };
}

async function listStudentProjects(studentId, page, limit) {
  const student = await getStudent(studentId);
  const filter = { owner: student._id };
  const [projects, total] = await Promise.all([
    Project.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Project.countDocuments(filter),
  ]);
  return { projects, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
}

async function studentPerformance(studentId) {
  const student = await getStudent(studentId);
  return getPerformance(student._id);
}

module.exports = { createStudent, listStudents, getStudent, updateStudent, setStudentActive, resetStudentPassword, listStudentProjects, studentPerformance };
