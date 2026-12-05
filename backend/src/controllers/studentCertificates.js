const service = require('../services/certificates');
const safeCertificate = require('../utils/safeCertificate');
const { success } = require('../utils/response');

async function create(req, res, next) {
  try { return success(res, { certificate: safeCertificate(await service.createForStudent(req.user._id, req.validated)) }, 'Certificate added.', 201); }
  catch (error) { return next(error); }
}
async function list(req, res, next) {
  try { return success(res, { certificates: (await service.listForStudent(req.user._id)).map(safeCertificate) }, 'Certificates retrieved.'); }
  catch (error) { return next(error); }
}
async function download(req, res, next) {
  try { return res.redirect(302, await service.getStudentDownload(req.user._id, req.params.certificateId)); }
  catch (error) { return next(error); }
}
async function uploadFile(req, res, next) {
  try {
    const certificate = await service.findOwned(req.params.certificateId, req.user._id);
    const result = await service.uploadFile(certificate, req.file);
    return success(res, { certificate: safeCertificate(result.certificate), assetCleanupPending: result.assetCleanupPending }, 'Certificate file uploaded.');
  } catch (error) { return next(error); }
}
async function removeFile(req, res, next) {
  try { return success(res, await service.removeStudentFile(req.user._id, req.params.certificateId), 'Certificate file removed.'); }
  catch (error) { return next(error); }
}

module.exports = { create, list, download, uploadFile, removeFile };
