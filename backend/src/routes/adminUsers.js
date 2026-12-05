const express = require('express');
const { protect, authorizeAdmin } = require('../middleware/auth');
const { validate } = require('../validators/request');
const controller = require('../controllers/adminUsers');
const {
  createStudentSchema, editStudentSchema, studentListSchema, studentParamsSchema,
  studentStatusSchema, studentProjectsQuerySchema,
} = require('../validators/users');

const router = express.Router();
router.use(protect(), authorizeAdmin);
router.post('/students', validate(createStudentSchema), controller.create);
router.get('/students', validate(studentListSchema, 'query'), controller.list);
router.get('/students/:studentId', validate(studentParamsSchema, 'params'), controller.get);
router.patch('/students/:studentId', validate(studentParamsSchema, 'params'), validate(editStudentSchema), controller.update);
router.patch('/students/:studentId/status', validate(studentParamsSchema, 'params'), validate(studentStatusSchema), controller.setActive);
router.post('/students/:studentId/password-reset', validate(studentParamsSchema, 'params'), controller.resetPassword);
router.get('/students/:studentId/projects', validate(studentParamsSchema, 'params'), validate(studentProjectsQuerySchema, 'query'), controller.projects);
router.get('/students/:studentId/performance', validate(studentParamsSchema, 'params'), controller.performance);

module.exports = router;
