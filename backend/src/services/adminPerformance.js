const Assessment = require('../models/Assessment');
const Mark = require('../models/Mark');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const { getPerformance } = require('./performance');
const { recordAdminAction } = require('./adminAudit');

const objectIdPattern = /^[a-f\d]{24}$/i;

function validateId(id, label) {
  if (!objectIdPattern.test(id)) throw new AppError(`Invalid ${label} ID.`, 400);
  return id;
}

function withPercentage(mark) {
  const value = mark.toObject ? mark.toObject() : { ...mark };
  value.percentage = value.maximumMarks > 0 ? Math.round((value.obtainedMarks / value.maximumMarks) * 10000) / 100 : null;
  return value;
}

async function createAssessment(admin, req, data) {
  const assessment = await Assessment.create({ ...data, createdBy: admin._id });
  await recordAdminAction(req, { action: 'assessment.create', resourceType: 'Assessment', resourceId: assessment._id, changes: { category: assessment.category, maximumMarks: assessment.maximumMarks } });
  return assessment;
}

async function listAssessments({ page, limit, category }) {
  const filter = category ? { category } : {};
  const [assessments, total] = await Promise.all([
    Assessment.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Assessment.countDocuments(filter),
  ]);
  return { items: assessments, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
}

async function updateAssessment(req, assessmentId, changes) {
  const assessment = await Assessment.findById(validateId(assessmentId, 'assessment'));
  if (!assessment) throw new AppError('Assessment not found.', 404);
  const gradingValuesChanged = (changes.category && changes.category !== assessment.category)
    || (changes.maximumMarks !== undefined && changes.maximumMarks !== assessment.maximumMarks);
  if (gradingValuesChanged && await Mark.exists({ assessment: assessment._id })) {
    throw new AppError('Category and maximum marks cannot change after marks have been recorded.', 409);
  }
  Object.assign(assessment, changes);
  await assessment.save();
  await recordAdminAction(req, { action: 'assessment.update', resourceType: 'Assessment', resourceId: assessment._id, changes: { fields: Object.keys(changes) } });
  return assessment;
}

async function createMark(admin, req, { studentId, assessmentId, obtainedMarks }) {
  const [student, assessment] = await Promise.all([
    User.findOne({ _id: studentId, role: 'STUDENT', isActive: true }).select('_id'),
    Assessment.findById(assessmentId),
  ]);
  if (!student) throw new AppError('Active student not found.', 404);
  if (!assessment) throw new AppError('Assessment not found.', 404);
  if (obtainedMarks > assessment.maximumMarks) throw new AppError('Obtained marks cannot exceed maximum marks.', 400);
  let mark;
  try {
    mark = await Mark.create({
      user: student._id,
      assessment: assessment._id,
      category: assessment.category,
      obtainedMarks,
      maximumMarks: assessment.maximumMarks,
      recordedBy: admin._id,
      gradedAt: new Date(),
    });
  } catch (error) {
    if (error.code === 11000) throw new AppError('A mark already exists for this student and assessment.', 409);
    throw error;
  }
  await recordAdminAction(req, { action: 'mark.create', resourceType: 'Mark', resourceId: mark._id, changes: { studentId: String(student._id), assessmentId: String(assessment._id), category: mark.category, obtainedMarks, maximumMarks: mark.maximumMarks } });
  return withPercentage(mark);
}

async function listMarks({ page, limit, category, studentId, assessmentId }) {
  const filter = {};
  if (category) filter.category = category;
  if (studentId) filter.user = studentId;
  if (assessmentId) filter.assessment = assessmentId;
  const [marks, total] = await Promise.all([
    Mark.find(filter).populate('user', 'fullName username email aarohanId').populate('assessment', 'title category academicYear term maximumMarks')
      .sort({ gradedAt: -1 }).skip((page - 1) * limit).limit(limit),
    Mark.countDocuments(filter),
  ]);
  return { items: marks.map(withPercentage), pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
}

async function updateMark(admin, req, markId, { obtainedMarks }) {
  const mark = await Mark.findById(validateId(markId, 'mark'));
  if (!mark) throw new AppError('Mark not found.', 404);
  if (obtainedMarks > mark.maximumMarks) throw new AppError('Obtained marks cannot exceed maximum marks.', 400);
  mark.obtainedMarks = obtainedMarks;
  mark.recordedBy = admin._id;
  mark.gradedAt = new Date();
  await mark.save();
  await recordAdminAction(req, { action: 'mark.update', resourceType: 'Mark', resourceId: mark._id, changes: { obtainedMarks } });
  return withPercentage(mark);
}

async function studentPerformance(studentId) {
  validateId(studentId, 'student');
  if (!await User.exists({ _id: studentId, role: 'STUDENT' })) throw new AppError('Student not found.', 404);
  return getPerformance(studentId);
}

module.exports = { createAssessment, listAssessments, updateAssessment, createMark, listMarks, updateMark, studentPerformance };
