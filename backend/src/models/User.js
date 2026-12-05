const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true, maxlength: 160 },
  username: { type: String, required: true, trim: true, lowercase: true, unique: true, maxlength: 40 },
  email: { type: String, required: true, trim: true, lowercase: true, unique: true, maxlength: 254 },
  phone: { type: String, trim: true, maxlength: 32 },
  aarohanId: { type: String, trim: true, uppercase: true, unique: true, sparse: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['ADMIN', 'STUDENT'], default: 'STUDENT', required: true },
  course: { type: String, trim: true, maxlength: 160 },
  skills: [{ type: String, trim: true, maxlength: 80 }],
  profilePhoto: { type: String, trim: true },
  profilePhotoPublicId: { type: String, select: false },
  githubProfile: { type: String, trim: true },
  linkedinProfile: { type: String, trim: true },
  portfolioUrl: { type: String, trim: true },
  // Kept as a separate canonical slug for public portfolio lookup and the
  // unique index required by the database contract.
  portfolioSlug: { type: String, trim: true, lowercase: true, unique: true, sparse: true },
  portfolioIsPublic: { type: Boolean, default: false, required: true },
  portfolioShowEmail: { type: Boolean, default: false, required: true },
  portfolioShowPhone: { type: Boolean, default: false, required: true },
  resumeUrl: { type: String, trim: true },
  resumePublicId: { type: String, select: false },
  isActive: { type: Boolean, default: true, required: true },
  mustChangePassword: { type: Boolean, default: false, required: true },
  tokenVersion: { type: Number, default: 0, select: false },
  preferredLanguage: { type: String, trim: true, lowercase: true, default: 'en', required: true },
}, { timestamps: true, minimize: false });

// Public signup code should call this constructor instead of accepting a role
// field. The role is always assigned server-side as STUDENT.
userSchema.statics.createStudent = function createStudent(input) {
  const allowedFields = [
    'fullName', 'username', 'email', 'phone', 'course', 'skills',
    'githubProfile', 'linkedinProfile', 'portfolioUrl', 'portfolioSlug',
    'preferredLanguage', 'passwordHash',
  ];
  const student = Object.fromEntries(
    allowedFields.filter((field) => input[field] !== undefined).map((field) => [field, input[field]]),
  );
  student.role = 'STUDENT';
  return this.create(student);
};

module.exports = mongoose.model('User', userSchema);
