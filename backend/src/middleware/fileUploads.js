const multer = require('multer');
const AppError = require('../utils/AppError');
const { handleUploadError } = require('../services/cloudinaryAssets');

function imageFiles({ field = 'file', maxFiles = 1, maxFileSize = 5 * 1024 * 1024 } = {}) {
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: maxFileSize, files: maxFiles },
    fileFilter(_req, file, callback) {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) return callback(new AppError('Image must be JPEG, PNG, or WebP.', 400));
      return callback(null, true);
    },
  });
  const middleware = maxFiles === 1 ? upload.single(field) : upload.array(field, maxFiles);
  return (req, res, next) => middleware(req, res, (error) => error ? next(handleUploadError(error)) : next());
}

function pdfFile({ field = 'file', maxFileSize = 10 * 1024 * 1024 } = {}) {
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: maxFileSize, files: 1 },
    fileFilter(_req, file, callback) {
      if (file.mimetype !== 'application/pdf') return callback(new AppError('File must be a PDF.', 400));
      return callback(null, true);
    },
  }).single(field);
  return (req, res, next) => upload(req, res, (error) => error ? next(handleUploadError(error)) : next());
}

module.exports = { imageFiles, pdfFile };
