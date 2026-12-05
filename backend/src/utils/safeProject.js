function safeProject(project) {
  const value = project.toObject ? project.toObject() : { ...project };
  if (Array.isArray(value.screenshots)) {
    value.screenshots = value.screenshots.map(({ publicId: _publicId, ...screenshot }) => screenshot);
  }
  return value;
}

module.exports = safeProject;
