const express = require('express');
const { protect, authorizeStudent } = require('../middleware/auth');
const { validate } = require('../validators/request');
const { imageFiles } = require('../middleware/fileUploads');
const controller = require('../controllers/studentProjects');
const { studentProjectCreateSchema, studentProjectUpdateSchema, studentProjectListSchema, studentProjectParamsSchema, screenshotParamsSchema } = require('../validators/projects');

const router = express.Router();
router.use(protect(), authorizeStudent);
router.post('/', validate(studentProjectCreateSchema), controller.create);
router.get('/', validate(studentProjectListSchema, 'query'), controller.list);
router.get('/:projectId', validate(studentProjectParamsSchema, 'params'), controller.get);
router.patch('/:projectId', validate(studentProjectParamsSchema, 'params'), validate(studentProjectUpdateSchema), controller.update);
router.post('/:projectId/screenshots', validate(studentProjectParamsSchema, 'params'), imageFiles({ field: 'files', maxFiles: 10 }), controller.screenshots);
router.delete('/:projectId/screenshots/:screenshotId', validate(screenshotParamsSchema, 'params'), controller.removeScreenshot);
router.delete('/:projectId', validate(studentProjectParamsSchema, 'params'), controller.remove);

module.exports = router;
