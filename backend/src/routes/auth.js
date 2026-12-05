const express = require('express');
const rateLimit = require('express-rate-limit');
const authController = require('../controllers/auth');
const { protect } = require('../middleware/auth');
const { validate } = require('../validators/request');
const { registrationSchema, loginSchema, passwordChangeSchema } = require('../validators/auth');

const router = express.Router();
const authAttemptLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { success: false, message: 'Too many authentication attempts. Try again later.', errors: [] },
});

router.post('/students/register', authAttemptLimit, validate(registrationSchema), authController.registerStudent);
router.post('/students/login', authAttemptLimit, validate(loginSchema), authController.login('STUDENT'));
router.post('/admin/login', authAttemptLimit, validate(loginSchema), authController.login('ADMIN'));
router.get('/me', protect({ allowPasswordChange: true }), authController.currentUser);
router.post('/logout', protect({ allowPasswordChange: true }), authController.logout);
router.post('/change-password', protect({ allowPasswordChange: true }), validate(passwordChangeSchema), authController.changePassword);

module.exports = router;
