const mongoose = require('mongoose');
const Project = require('../models/Project');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const { uploadBuffer, deleteAssetBestEffort, validImageSignature } = require('./cloudinaryAssets');

const detailFields = ['projectName', 'slug', 'description', 'problemStatement', 'features', 'technologies', 'githubUrl', 'deploymentUrl', 'teamMembers'];

function ensureId(id) {
  if (!/^[a-f\d]{24}$/i.test(id)) throw new AppError('Invalid project ID.', 400);
  return new mongoose.Types.ObjectId(id);
}
function slugify(name) {
  return name.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 160) || 'project';
}
async function uniqueSlug(base) {
  let candidate = base;
  let suffix = 1;
  while (await Project.exists({ slug: candidate })) {
    suffix += 1;
    candidate = `${base.slice(0, 180 - String(suffix).length - 1)}-${suffix}`;
  }
  return candidate;
}
async function validateTeamMembers(ids, ownerId) {
  const otherIds = ids.filter((id) => id !== String(ownerId));
  if (!otherIds.length) return;
  const count = await User.countDocuments({ _id: { $in: otherIds }, role: 'STUDENT', isActive: true });
  if (count !== otherIds.length) throw new AppError('Every team member must be an active student.', 400);
}
function duplicateError(error) {
  if (error.code === 11000) return new AppError('Project slug is already in use.', 409);
  return error;
}
function resetVerification(project) {
  if (project.verificationStatus === 'PENDING') return;
  project.verificationStatus = 'PENDING';
  project.verificationReason = undefined;
  project.verifiedBy = undefined;
  project.verifiedAt = undefined;
}

async function createProject(owner, data) {
  await validateTeamMembers(data.teamMembers, owner._id);
  const slug = data.slug || await uniqueSlug(slugify(data.projectName));
  try {
    return await Project.create({
      ...data,
      slug,
      owner: owner._id,
      teamMembers: data.teamMembers.map((id) => new mongoose.Types.ObjectId(id)),
      verificationStatus: 'PENDING',
      projectScore: 0,
    });
  } catch (error) { throw duplicateError(error); }
}

async function listOwnProjects(ownerId, { page, limit, projectStatus, verificationStatus }) {
  const filter = { owner: ownerId };
  if (projectStatus) filter.projectStatus = projectStatus;
  if (verificationStatus) filter.verificationStatus = verificationStatus;
  const [projects, total] = await Promise.all([
    Project.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Project.countDocuments(filter),
  ]);
  return { projects, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
}

async function getOwnProject(ownerId, id) {
  const project = await Project.findOne({ _id: ensureId(id), owner: ownerId });
  if (!project) throw new AppError('Project not found.', 404);
  return project;
}

async function updateOwnProject(owner, id, changes) {
  const project = await getOwnProject(owner._id, id);
  if (changes.teamMembers) await validateTeamMembers(changes.teamMembers, owner._id);
  const contentChanged = detailFields.some((field) => Object.hasOwn(changes, field));
  Object.assign(project, changes);
  if (contentChanged) resetVerification(project);
  try { await project.save(); }
  catch (error) { throw duplicateError(error); }
  return project;
}

async function addScreenshots(ownerId, id, files) {
  const project = await getOwnProject(ownerId, id);
  if (!files?.length) throw new AppError('Attach one or more images using the "files" field.', 400);
  if (files.some((file) => !validImageSignature(file))) throw new AppError('Every upload must be a valid JPEG, PNG, or WebP image.', 400);
  if (project.screenshots.length + files.length > 30) throw new AppError('A project can have at most 30 screenshots.', 400);

  const results = await Promise.allSettled(files.map((file) => uploadBuffer(file, {
    folder: 'aarohan/project-screenshots', resource_type: 'image', allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
  })));
  const assets = results.filter((result) => result.status === 'fulfilled').map((result) => result.value);
  const failure = results.find((result) => result.status === 'rejected');
  if (failure) {
    await Promise.all(assets.map((asset) => deleteAssetBestEffort(asset.publicId, 'image')));
    throw failure.reason;
  }
  project.screenshots.push(...assets);
  resetVerification(project);
  try { await project.save(); }
  catch (error) {
    await Promise.all(assets.map((asset) => deleteAssetBestEffort(asset.publicId, 'image')));
    throw error;
  }
  return project;
}

async function removeScreenshot(ownerId, projectId, screenshotId) {
  const project = await getOwnProject(ownerId, projectId);
  const screenshot = project.screenshots.id(screenshotId);
  if (!screenshot) throw new AppError('Screenshot not found.', 404);
  const publicId = screenshot.publicId;
  project.screenshots.pull(screenshotId);
  resetVerification(project);
  await project.save();
  const assetCleanupPending = !await deleteAssetBestEffort(publicId, 'image');
  return { screenshotId, assetCleanupPending };
}

async function deleteOwnProject(ownerId, id) {
  const project = await Project.findOneAndDelete({ _id: ensureId(id), owner: ownerId });
  if (!project) throw new AppError('Project not found.', 404);
  const results = await Promise.all(project.screenshots.map((item) => deleteAssetBestEffort(item.publicId, 'image')));
  return { projectId: String(project._id), assetCleanupPending: results.some((deleted) => !deleted) };
}

module.exports = { createProject, listOwnProjects, getOwnProject, updateOwnProject, addScreenshots, removeScreenshot, deleteOwnProject };
