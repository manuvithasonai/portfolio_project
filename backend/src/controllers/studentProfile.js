const service = require('../services/studentProfile');
const safeUser = require('../utils/safeUser');
const { success } = require('../utils/response');

function endpoint(operation, message, dataKey = null) {
  return async (req, res, next) => {
    try {
      const result = await operation(req);
      return success(res, dataKey ? { [dataKey]: result } : result, message);
    } catch (error) { return next(error); }
  };
}

const getProfile = (req, res) => success(res, { profile: safeUser(req.user) }, 'Profile retrieved.');
const updateProfile = endpoint(async (req) => safeUser(await service.updateProfile(req.user, req.validated)), 'Profile updated.', 'profile');
const updateSkills = endpoint((req) => service.updateSkills(req.user, req.validated.skills), 'Skills updated.', 'skills');
const updateGithub = endpoint((req) => service.updateSocialProfile(req.user, 'githubProfile', req.validated.githubProfile), 'GitHub profile updated.', 'githubProfile');
const updateLinkedin = endpoint((req) => service.updateSocialProfile(req.user, 'linkedinProfile', req.validated.linkedinProfile), 'LinkedIn profile updated.', 'linkedinProfile');
const updatePortfolio = endpoint(async (req) => {
  const user = await service.updatePortfolio(req.user, req.validated);
  return {
    portfolioUrl: user.portfolioUrl,
    portfolioSlug: user.portfolioSlug,
    portfolioIsPublic: user.portfolioIsPublic,
    portfolioShowEmail: user.portfolioShowEmail,
    portfolioShowPhone: user.portfolioShowPhone,
  };
}, 'Portfolio settings updated.', 'settings');
const uploadPhoto = endpoint((req) => service.uploadProfilePhoto(req.user, req.file), 'Profile photo uploaded.');
const removePhoto = endpoint((req) => service.removeProfilePhoto(req.user), 'Profile photo removed.');
const uploadResume = endpoint((req) => service.uploadResume(req.user, req.file), 'Resume uploaded.');
const removeResume = endpoint((req) => service.removeResume(req.user), 'Resume removed.');

module.exports = { getProfile, updateProfile, updateSkills, updateGithub, updateLinkedin, updatePortfolio, uploadPhoto, removePhoto, uploadResume, removeResume };
