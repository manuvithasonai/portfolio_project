function safeUser(user) {
  return {
    id: user.id,
    fullName: user.fullName,
    username: user.username,
    email: user.email,
    phone: user.phone,
    aarohanId: user.aarohanId,
    role: user.role,
    course: user.course,
    skills: user.skills,
    profilePhoto: user.profilePhoto,
    githubProfile: user.githubProfile,
    linkedinProfile: user.linkedinProfile,
    portfolioUrl: user.portfolioUrl,
    portfolioSlug: user.portfolioSlug,
    portfolioIsPublic: user.portfolioIsPublic,
    portfolioShowEmail: user.portfolioShowEmail,
    portfolioShowPhone: user.portfolioShowPhone,
    resumeUrl: user.resumeUrl,
    isActive: user.isActive,
    mustChangePassword: user.mustChangePassword,
    preferredLanguage: user.preferredLanguage,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

module.exports = safeUser;
