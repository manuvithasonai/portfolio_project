const Certificate = require('../models/Certificate');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const { uploadBuffer, deleteAssetBestEffort, certificateDownloadUrl, validPdfSignature } = require('./cloudinaryAssets');
const { recordAdminAction } = require('./adminAudit');

function ensureId(id) {
  if (!/^[a-f\d]{24}$/i.test(id)) throw new AppError('Invalid certificate ID.', 400);
}

async function findOwned(id, ownerId) {
  ensureId(id);
  const certificate = await Certificate.findOne({ _id: id, user: ownerId }).select('+filePublicId');
  if (!certificate) throw new AppError('Certificate not found.', 404);
  return certificate;
}

async function findForAdmin(id) {
  ensureId(id);
  const certificate = await Certificate.findById(id).select('+filePublicId');
  if (!certificate) throw new AppError('Certificate not found.', 404);
  return certificate;
}

async function createForStudent(userId, data) {
  return Certificate.create({ ...data, user: userId, verified: false });
}

async function listForStudent(userId) {
  return Certificate.find({ user: userId }).sort({ issuedAt: -1, createdAt: -1 });
}

async function assignToStudent(req, { studentId, ...data }) {
  const student = await User.findOne({ _id: studentId, role: 'STUDENT' }).select('_id');
  if (!student) throw new AppError('Student not found.', 404);
  const certificate = await Certificate.create({ ...data, user: student._id, verified: false, revokedAt: null, revokedBy: null });
  await recordAdminAction(req, { action: 'certificate.assign', resourceType: 'Certificate', resourceId: certificate._id, changes: { studentId: String(student._id), fields: ['title', 'issuer'] } });
  return certificate;
}

async function listAll({ page, limit, studentId, revoked }) {
  const filter = {};
  if (studentId) filter.user = studentId;
  if (revoked === 'true') filter.revokedAt = { $ne: null };
  if (revoked === 'false') filter.revokedAt = null;
  const [certificates, total] = await Promise.all([
    Certificate.find(filter).populate('user', 'fullName username email aarohanId').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Certificate.countDocuments(filter),
  ]);
  return { certificates, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
}

async function uploadFile(certificate, file, req = null) {
  if (!file || !validPdfSignature(file)) throw new AppError('Uploaded content is not a valid PDF.', 400);
  const oldPublicId = certificate.filePublicId;
  const asset = await uploadBuffer(file, { folder: 'aarohan/certificates', resource_type: 'raw', format: 'pdf' });
  certificate.fileUrl = asset.url;
  certificate.filePublicId = asset.publicId;
  try { await certificate.save(); }
  catch (error) {
    await deleteAssetBestEffort(asset.publicId, 'raw');
    throw error;
  }
  if (req) await recordAdminAction(req, { action: 'certificate.file_upload', resourceType: 'Certificate', resourceId: certificate._id, changes: { fileUploaded: true } });
  const assetCleanupPending = oldPublicId && oldPublicId !== asset.publicId
    ? !await deleteAssetBestEffort(oldPublicId, 'raw')
    : false;
  return { certificate, assetCleanupPending };
}

async function getStudentDownload(userId, id) {
  const certificate = await findOwned(id, userId);
  if (!certificate.fileUrl) throw new AppError('Certificate file not found.', 404);
  return certificateDownloadUrl(certificate.filePublicId, certificate.fileUrl);
}

async function getAdminDownload(id) {
  ensureId(id);
  const certificate = await Certificate.findById(id).select('+filePublicId');
  if (!certificate?.fileUrl) throw new AppError('Certificate file not found.', 404);
  return certificateDownloadUrl(certificate.filePublicId, certificate.fileUrl);
}

async function removeStudentFile(userId, id) {
  const certificate = await findOwned(id, userId);
  const oldPublicId = certificate.filePublicId;
  certificate.fileUrl = undefined;
  certificate.filePublicId = undefined;
  await certificate.save();
  const assetCleanupPending = oldPublicId ? !await deleteAssetBestEffort(oldPublicId, 'raw') : false;
  return { certificateId: certificate.id, fileUrl: null, assetCleanupPending };
}

async function revoke(req, id, reason) {
  ensureId(id);
  const certificate = await Certificate.findByIdAndUpdate(id,
    { $set: { verified: false, revokedAt: new Date(), revokedBy: req.user._id, revocationReason: reason } },
    { new: true, runValidators: true });
  if (!certificate) throw new AppError('Certificate not found.', 404);
  await recordAdminAction(req, { action: 'certificate.revoke', resourceType: 'Certificate', resourceId: certificate._id, changes: { reasonProvided: Boolean(reason) } });
  return certificate;
}

async function deleteAdmin(req, id) {
  ensureId(id);
  const certificate = await Certificate.findById(id).select('+filePublicId');
  if (!certificate) throw new AppError('Certificate not found.', 404);
  const publicId = certificate.filePublicId;
  await certificate.deleteOne();
  await recordAdminAction(req, { action: 'certificate.delete', resourceType: 'Certificate', resourceId: certificate._id, changes: { fileAttached: Boolean(publicId) } });
  const assetCleanupPending = publicId ? !await deleteAssetBestEffort(publicId, 'raw') : false;
  return { certificateId: certificate.id, assetCleanupPending };
}

module.exports = { findOwned, findForAdmin, createForStudent, listForStudent, assignToStudent, listAll, uploadFile, getStudentDownload, getAdminDownload, removeStudentFile, revoke, deleteAdmin };
