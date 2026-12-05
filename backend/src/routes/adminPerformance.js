const express = require('express');
const { protect, authorizeAdmin } = require('../middleware/auth');
const { validate } = require('../validators/request');
const controller = require('../controllers/adminPerformance');
const {
  assessmentCreateSchema, assessmentUpdateSchema, markCreateSchema, markUpdateSchema,
  markListSchema, assessmentListSchema, assessmentParamsSchema, markParamsSchema, studentParamsSchema,
} = require('../validators/performance');

const router = express.Router();
router.use(protect(), authorizeAdmin);

router.post('/assessments', validate(assessmentCreateSchema), controller.createAssessment);
router.get('/assessments', validate(assessmentListSchema, 'query'), controller.listAssessments);
router.patch('/assessments/:assessmentId', validate(assessmentParamsSchema, 'params'), validate(assessmentUpdateSchema), controller.updateAssessment);
router.post('/marks', validate(markCreateSchema), controller.createMark);
router.get('/marks', validate(markListSchema, 'query'), controller.listMarks);
router.patch('/marks/:markId', validate(markParamsSchema, 'params'), validate(markUpdateSchema), controller.updateMark);
router.get('/students/:studentId/performance', validate(studentParamsSchema, 'params'), controller.studentPerformance);

module.exports = router;
