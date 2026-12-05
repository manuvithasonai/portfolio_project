const Project = require('../models/Project');
const AppError = require('../utils/AppError');
const { recordAdminAction } = require('./adminAudit');

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function listProjects({ page, limit, q, projectStatus, verificationStatus, owner }) {
  const filter = {};
  if (q) filter.projectName = { $regex: escapeRegex(q), $options: 'i' };
  if (projectStatus) filter.projectStatus = projectStatus;
  if (verificationStatus) filter.verificationStatus = verificationStatus;
  if (owner) filter.owner = owner;
  const [projects, total] = await Promise.all([
    Project.find(filter).populate('owner', 'fullName username email aarohanId').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Project.countDocuments(filter),
  ]);
  return { projects, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
}

async function getProject(projectId) {
  const project = await Project.findById(projectId).populate('owner', 'fullName username email aarohanId').populate('teamMembers', 'fullName username aarohanId');
  if (!project) throw new AppError('Project not found.', 404);
  return project;
}

async function verifyProject(req, projectId) {
  const project = await Project.findByIdAndUpdate(projectId,
    { $set: { verificationStatus: 'VERIFIED', verifiedBy: req.user._id, verifiedAt: new Date(), verificationReason: null, projectScore: 0, projectScoreUpdatedAt: null } },
    { new: true, runValidators: true });
  if (!project) throw new AppError('Project not found.', 404);
  await recordAdminAction(req, { action: 'project.verify', resourceType: 'Project', resourceId: project._id, changes: { verificationStatus: 'VERIFIED' } });
  return project;
}

async function rejectProject(req, projectId, reason) {
  const project = await Project.findByIdAndUpdate(projectId,
    { $set: { verificationStatus: 'REJECTED', verificationReason: reason, verifiedBy: null, verifiedAt: null, projectScore: 0, projectScoreUpdatedAt: null } },
    { new: true, runValidators: true });
  if (!project) throw new AppError('Project not found.', 404);
  await recordAdminAction(req, { action: 'project.reject', resourceType: 'Project', resourceId: project._id, changes: { verificationStatus: 'REJECTED', reasonProvided: true } });
  return project;
}

async function updateProjectScore(req, projectId, projectScore) {
  const project = await Project.findOneAndUpdate({ _id: projectId, verificationStatus: 'VERIFIED' },
    { $set: { projectScore, projectScoreUpdatedAt: new Date() } },
    { new: true, runValidators: true });
  if (!project) {
    if (!await Project.exists({ _id: projectId })) throw new AppError('Project not found.', 404);
    throw new AppError('Only verified projects can be scored.', 409);
  }
  await recordAdminAction(req, { action: 'project.score_update', resourceType: 'Project', resourceId: project._id, changes: { projectScore } });
  return project;
}

module.exports = { listProjects, getProject, verifyProject, rejectProject, updateProjectScore };
