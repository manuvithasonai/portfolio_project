const express = require('express');
const { protect, authorizeStudent } = require('../middleware/auth');
const { validate } = require('../validators/request');
const { paginationSchema } = require('../validators/performance');
const controller = require('../controllers/studentPerformance');

const router = express.Router();
router.use(protect(), authorizeStudent);
router.get('/marks', validate(paginationSchema, 'query'), controller.marks);
router.get('/assessment-history', controller.assessmentHistory);
router.get('/performance', controller.performance);

module.exports = router;
