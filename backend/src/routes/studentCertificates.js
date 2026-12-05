const express = require('express');
const { protect, authorizeStudent } = require('../middleware/auth');
const { validate } = require('../validators/request');
const { pdfFile } = require('../middleware/fileUploads');
const { studentCertificateSchema, certificateParamsSchema } = require('../validators/certificates');
const controller = require('../controllers/studentCertificates');

const router = express.Router();
router.use(protect(), authorizeStudent);
router.post('/', validate(studentCertificateSchema), controller.create);
router.get('/', controller.list);
router.get('/:certificateId/download', validate(certificateParamsSchema, 'params'), controller.download);
router.post('/:certificateId/file', validate(certificateParamsSchema, 'params'), pdfFile(), controller.uploadFile);
router.delete('/:certificateId/file', validate(certificateParamsSchema, 'params'), controller.removeFile);

module.exports = router;
