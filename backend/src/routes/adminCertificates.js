const express = require('express');
const { protect, authorizeAdmin } = require('../middleware/auth');
const { validate } = require('../validators/request');
const { pdfFile } = require('../middleware/fileUploads');
const { adminCertificateSchema, certificateParamsSchema, certificateListSchema, revokeCertificateSchema } = require('../validators/certificates');
const controller = require('../controllers/adminCertificates');

const router = express.Router();
router.use(protect(), authorizeAdmin);
router.post('/', validate(adminCertificateSchema), controller.assign);
router.get('/', validate(certificateListSchema, 'query'), controller.list);
router.get('/:certificateId/download', validate(certificateParamsSchema, 'params'), controller.download);
router.post('/:certificateId/file', validate(certificateParamsSchema, 'params'), pdfFile(), controller.uploadFile);
router.post('/:certificateId/revoke', validate(certificateParamsSchema, 'params'), validate(revokeCertificateSchema), controller.revoke);
router.delete('/:certificateId', validate(certificateParamsSchema, 'params'), controller.remove);

module.exports = router;
