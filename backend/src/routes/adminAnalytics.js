const express = require('express');
const { protect, authorizeAdmin } = require('../middleware/auth');
const adminAnalyticsController = require('../controllers/adminAnalytics');

const router = express.Router();
router.use(protect(), authorizeAdmin);
router.get('/', adminAnalyticsController.overview);

module.exports = router;
