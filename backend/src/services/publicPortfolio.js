const User = require('../models/User');
const Project = require('../models/Project');
const AppError = require('../utils/AppError');

async function getPublicPortfolio(slug) {
  const student = await User.findOne({ portfolioSlug: slug, portfolioIsPublic: true, isActive: true, role: 'STUDENT' });
  if (!student) throw new AppError('Portfolio not found.', 404);

  const projects = await Project.find({ owner: student._id, isPublic: true, verificationStatus: 'VERIFIED' }).sort({ createdAt: -1 });
  const portfolio = {
    slug: student.portfolioSlug,
    fullName: student.fullName,
    course: student.course,
    skills: student.skills || [],
    profilePhoto: student.profilePhoto,
    githubProfile: student.githubProfile,
    linkedinProfile: student.linkedinProfile,
    portfolioUrl: student.portfolioUrl,
    resumeUrl: student.resumeUrl,
    ...(student.portfolioShowEmail ? { email: student.email } : {}),
    ...(student.portfolioShowPhone && student.phone ? { phone: student.phone } : {}),
  };
  const publicProjects = projects.map((project) => ({
    projectName: project.projectName,
    slug: project.slug,
    description: project.description,
    problemStatement: project.problemStatement,
    features: project.features,
    technologies: project.technologies,
    githubUrl: project.githubUrl,
    deploymentUrl: project.deploymentUrl,
    screenshots: project.screenshots.map(({ url }) => url),
    projectStatus: project.projectStatus,
  }));

  return { portfolio, projects: publicProjects };
}

module.exports = { getPublicPortfolio };
