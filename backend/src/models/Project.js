const mongoose = require('mongoose');

const screenshotSchema = new mongoose.Schema({
  url: { type: String, required: true, trim: true },
  publicId: { type: String, required: true },
}, { timestamps: true });

const projectSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  projectName: { type: String, required: true, trim: true, maxlength: 160 },
  slug: { type: String, required: true, trim: true, lowercase: true, unique: true, maxlength: 180 },
  description: { type: String, required: true, trim: true, maxlength: 10000 },
  problemStatement: { type: String, required: true, trim: true, maxlength: 5000 },
  features: [{ type: String, trim: true, maxlength: 500 }],
  technologies: [{ type: String, trim: true, maxlength: 80 }],
  githubUrl: { type: String, trim: true, maxlength: 2048 },
  deploymentUrl: { type: String, trim: true, maxlength: 2048 },
  screenshots: { type: [screenshotSchema], default: [] },
  projectStatus: { type: String, enum: ['IN_PROGRESS', 'COMPLETED'], default: 'IN_PROGRESS', required: true },
  verificationStatus: { type: String, enum: ['PENDING', 'VERIFIED', 'REJECTED'], default: 'PENDING', required: true },
  verificationReason: { type: String, trim: true, maxlength: 2000 },
  verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  verifiedAt: Date,
  teamMembers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  projectScore: { type: Number, min: 0, max: 100, default: 0, required: true },
  projectScoreUpdatedAt: { type: Date, default: null },
  isPublic: { type: Boolean, default: false, required: true },
}, { timestamps: true });

projectSchema.index({ owner: 1, createdAt: -1 });
projectSchema.index({ projectStatus: 1, createdAt: -1 });
projectSchema.index({ verificationStatus: 1, createdAt: -1 });

module.exports = mongoose.model('Project', projectSchema);
