const service = require('../services/certificates');
const safeCertificate = require('../utils/safeCertificate');
const { success } = require('../utils/response');

async function assign(req, res, next) {
  try { return success(res, { certificate: safeCertificate(await service.assignToStudent(req, req.validated)) }, 'Certificate assigned to student.', 201); }
  catch (error) { return next(error); }
}
async function list(req, res, next) {
  try {
    const result = await service.listAll(req.validated);
    return success(res, { certificates: result.certificates.map(safeCertificate) }, 'Certificates retrieved.', 200, result.pagination);
  } catch (error) { return next(error); }
}
async function download(req, res, next) {
  try { return res.redirect(302, await service.getAdminDownload(req.params.certificateId)); }
  catch (error) { return next(error); }
}
async function uploadFile(req, res, next) {
  try {
    const certificate = await service.findForAdmin(req.params.certificateId);
    const result = await service.uploadFile(certificate, req.file, req);
    return success(res, { certificate: safeCertificate(result.certificate), assetCleanupPending: result.assetCleanupPending }, 'Certificate file uploaded.');
  } catch (error) { return next(error); }
}
async function revoke(req, res, next) {
  try { return success(res, { certificate: safeCertificate(await service.revoke(req, req.params.certificateId, req.validatedBySource.body.reason)) }, 'Certificate revoked.'); }
  catch (error) { return next(error); }
}
async function remove(req, res, next) {
  try { return success(res, await service.deleteAdmin(req, req.params.certificateId), 'Certificate deleted.'); }
  catch (error) { return next(error); }
}

module.exports = { assign, list, download, uploadFile, revoke, remove };
