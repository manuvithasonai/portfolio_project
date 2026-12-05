const User = require('../models/User');
const AppError = require('../utils/AppError');
const { uploadBuffer, deleteAssetBestEffort, validImageSignature, validPdfSignature } = require('./cloudinaryAssets');

function slugBase(value) {
  return value.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 90) || 'portfolio';
}

async function generatePortfolioSlug(value, userId) {
  const base = slugBase(value);
  let slug = base;
  let suffix = 1;
  while (await User.exists({ portfolioSlug: slug, _id: { $ne: userId } })) {
    suffix += 1;
    slug = `${base.slice(0, 98 - String(suffix).length)}-${suffix}`;
  }
  return slug;
}

async function updateProfile(user, changes) {
  Object.assign(user, changes);
  await user.save();
  return user;
}

async function updateSkills(user, skills) {
  user.skills = skills;
  await user.save();
  return user.skills;
}

async function updateSocialProfile(user, field, value) {
  user[field] = value;
  await user.save();
  return user[field];
}

async function updatePortfolio(user, changes) {
  if (changes.portfolioSlug && await User.exists({ portfolioSlug: changes.portfolioSlug, _id: { $ne: user._id } })) {
    throw new AppError('Portfolio slug is already in use.', 409);
  }
  if (changes.portfolioIsPublic === true && !changes.portfolioSlug && !user.portfolioSlug) {
    changes.portfolioSlug = await generatePortfolioSlug(user.username, user._id);
  }
  Object.assign(user, changes);
  try { await user.save(); }
  catch (error) {
    if (error.code === 11000) throw new AppError('Portfolio slug is already in use.', 409);
    throw error;
  }
  return user;
}

async function persistReplacement(user, fileAsset, urlField, publicIdField, resourceType) {
  const current = await User.findById(user._id).select(`+${publicIdField}`);
  const oldPublicId = current?.[publicIdField];
  user[urlField] = fileAsset.url;
  user[publicIdField] = fileAsset.publicId;
  try { await user.save(); }
  catch (error) {
    await deleteAssetBestEffort(fileAsset.publicId, resourceType);
    throw error;
  }
  return oldPublicId && oldPublicId !== fileAsset.publicId
    ? !await deleteAssetBestEffort(oldPublicId, resourceType)
    : false;
}

async function removeUserAsset(user, urlField, publicIdField, resourceType) {
  const current = await User.findById(user._id).select(`+${publicIdField}`);
  const oldPublicId = current?.[publicIdField];
  user[urlField] = undefined;
  user[publicIdField] = undefined;
  await user.save();
  return oldPublicId ? !await deleteAssetBestEffort(oldPublicId, resourceType) : false;
}

async function uploadProfilePhoto(user, file) {
  if (!file || !validImageSignature(file)) throw new AppError('Uploaded content is not a valid JPEG, PNG, or WebP image.', 400);
  const asset = await uploadBuffer(file, { folder: 'aarohan/profile-photos', resource_type: 'image', allowed_formats: ['jpg', 'jpeg', 'png', 'webp'] });
  const assetCleanupPending = await persistReplacement(user, asset, 'profilePhoto', 'profilePhotoPublicId', 'image');
  return { profilePhoto: user.profilePhoto, assetCleanupPending };
}

async function removeProfilePhoto(user) {
  const assetCleanupPending = await removeUserAsset(user, 'profilePhoto', 'profilePhotoPublicId', 'image');
  return { profilePhoto: null, assetCleanupPending };
}

async function uploadResume(user, file) {
  if (!file || !validPdfSignature(file)) throw new AppError('Uploaded content is not a valid PDF.', 400);
  const asset = await uploadBuffer(file, { folder: 'aarohan/resumes', resource_type: 'raw', format: 'pdf' });
  const assetCleanupPending = await persistReplacement(user, asset, 'resumeUrl', 'resumePublicId', 'raw');
  return { resumeUrl: user.resumeUrl, assetCleanupPending };
}

async function removeResume(user) {
  const assetCleanupPending = await removeUserAsset(user, 'resumeUrl', 'resumePublicId', 'raw');
  return { resumeUrl: null, assetCleanupPending };
}

module.exports = { updateProfile, updateSkills, updateSocialProfile, updatePortfolio, uploadProfilePhoto, removeProfilePhoto, uploadResume, removeResume };
