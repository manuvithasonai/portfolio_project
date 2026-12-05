const express = require('express');
const { protect, authorizeStudent } = require('../middleware/auth');
const { validate } = require('../validators/request');
const { profileSchema, skillsSchema, githubSchema, linkedinSchema, portfolioSchema } = require('../validators/profile');
const { imageFiles, pdfFile } = require('../middleware/fileUploads');
const controller = require('../controllers/studentProfile');

const router = express.Router();
router.use(protect(), authorizeStudent);
router.get('/profile', controller.getProfile);
router.patch('/profile', validate(profileSchema), controller.updateProfile);
router.put('/profile/skills', validate(skillsSchema), controller.updateSkills);
router.put('/profile/github', validate(githubSchema), controller.updateGithub);
router.put('/profile/linkedin', validate(linkedinSchema), controller.updateLinkedin);
router.patch('/profile/portfolio', validate(portfolioSchema), controller.updatePortfolio);
router.post('/profile/photo', imageFiles(), controller.uploadPhoto);
router.delete('/profile/photo', controller.removePhoto);
router.post('/profile/resume', pdfFile(), controller.uploadResume);
router.delete('/profile/resume', controller.removeResume);

module.exports = router;
