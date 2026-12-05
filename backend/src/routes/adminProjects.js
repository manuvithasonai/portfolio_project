const express = require('express');
const { protect, authorizeAdmin } = require('../middleware/auth');
const { validate } = require('../validators/request');
const controller = require('../controllers/adminProjects');
const { adminProjectListSchema, projectIdParamsSchema, rejectProjectSchema, projectScoreSchema, emptyBodySchema } = require('../validators/projects');

const router = express.Router();
router.use(protect(), authorizeAdmin);
router.get('/', validate(adminProjectListSchema, 'query'), controller.list);
router.get('/:projectId', validate(projectIdParamsSchema, 'params'), controller.get);
router.post('/:projectId/verify', validate(projectIdParamsSchema, 'params'), validate(emptyBodySchema), controller.verify);
router.post('/:projectId/reject', validate(projectIdParamsSchema, 'params'), validate(rejectProjectSchema), controller.reject);
router.patch('/:projectId/score', validate(projectIdParamsSchema, 'params'), validate(projectScoreSchema), controller.updateScore);

module.exports = router;
