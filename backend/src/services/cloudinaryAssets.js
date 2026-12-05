const { cloudinary } = require('../config/cloudinary');
const env = require('../config/env');
const AppError = require('../utils/AppError');

function ensureCloudinaryConfigured() {
  if (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) {
    throw new AppError('File uploads are not configured.', 503);
  }
}

function uploadBuffer(file, options) {
  ensureCloudinaryConfigured();
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error) return reject(new AppError('File upload failed.', 502));
      if (!result?.secure_url || !result?.public_id) return reject(new AppError('File upload did not return a valid asset.', 502));
      return resolve({ url: result.secure_url, publicId: result.public_id });
    });
    stream.end(file.buffer);
  });
}

async function deleteAsset(publicId, resourceType) {
  if (!publicId) return true;
  ensureCloudinaryConfigured();
  const result = await cloudinary.uploader.destroy(publicId, { resource_type: resourceType, type: 'upload', invalidate: true });
  return result.result === 'deleted' || result.result === 'not found';
}

function certificateDownloadUrl(publicId, storedUrl) {
  ensureCloudinaryConfigured();
  if (publicId) {
    return cloudinary.url(publicId, { resource_type: 'raw', type: 'upload', flags: 'attachment', secure: true });
  }
  const url = new URL(storedUrl);
  if (url.protocol !== 'https:' || url.hostname !== 'res.cloudinary.com') {
    throw new AppError('Certificate download is unavailable.', 404);
  }
  return storedUrl;
}

async function deleteAssetBestEffort(publicId, resourceType) {
  if (!publicId) return true;
  try {
    const deleted = await deleteAsset(publicId, resourceType);
    if (!deleted) console.error('Cloudinary asset cleanup did not complete.');
    return deleted;
  } catch (error) {
    console.error('Cloudinary asset cleanup failed:', error.message);
    return false;
  }
}

function handleUploadError(error) {
  if (error?.name === 'MulterError') {
    return new AppError(error.code === 'LIMIT_FILE_SIZE' ? 'Uploaded file exceeds the size limit.' : 'Invalid upload or file count.', 400);
  }
  return error;
}

function validImageSignature(file) {
  const bytes = file.buffer;
  if (file.mimetype === 'image/jpeg') return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (file.mimetype === 'image/png') return bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  if (file.mimetype === 'image/webp') return bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP';
  return false;
}

function validPdfSignature(file) {
  return file.mimetype === 'application/pdf' && file.buffer.toString('ascii', 0, 5) === '%PDF-';
}

module.exports = { uploadBuffer, deleteAsset, deleteAssetBestEffort, certificateDownloadUrl, handleUploadError, validImageSignature, validPdfSignature };
