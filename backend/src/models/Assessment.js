const mongoose = require('mongoose');

const ASSESSMENT_CATEGORIES = [
  'JAVASCRIPT',
  'REACT',
  'NODE_JS',
  'MONGODB',
  'PYTHON_AIML',
  'PROJECT',
  'MOCK_INTERVIEW',
  'ATTENDANCE',
];

const assessmentSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 200 },
  description: { type: String, trim: true, maxlength: 5000 },
  category: { type: String, enum: ASSESSMENT_CATEGORIES, required: true },
  academicYear: { type: String, trim: true, maxlength: 32 },
  term: { type: String, trim: true, maxlength: 80 },
  maximumMarks: { type: Number, required: true, min: 0.01 },
  startsAt: Date,
  dueAt: Date,
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  isPublished: { type: Boolean, default: false, required: true },
}, { timestamps: true });

assessmentSchema.index({ category: 1, createdAt: -1 });
assessmentSchema.index({ dueAt: 1 });

module.exports = mongoose.model('Assessment', assessmentSchema);
module.exports.ASSESSMENT_CATEGORIES = ASSESSMENT_CATEGORIES;
