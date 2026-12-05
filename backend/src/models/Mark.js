const mongoose = require('mongoose');
const { ASSESSMENT_CATEGORIES } = require('./Assessment');

const markSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  assessment: { type: mongoose.Schema.Types.ObjectId, ref: 'Assessment', required: true },
  category: { type: String, enum: ASSESSMENT_CATEGORIES, required: true },
  obtainedMarks: {
    type: Number,
    required: true,
    min: 0,
    validate: { validator(value) { return value <= this.maximumMarks; }, message: 'Obtained marks cannot exceed maximum marks.' },
  },
  // Snapshot of the maximum at grading time; changing an assessment with marks is prohibited.
  maximumMarks: { type: Number, required: true, min: 0.01 },
  recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  gradedAt: { type: Date, required: true, default: Date.now },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

markSchema.index({ user: 1, gradedAt: -1 });
markSchema.index({ user: 1, assessment: 1 }, { unique: true });
markSchema.index({ category: 1, gradedAt: -1 });


markSchema.virtual('percentage').get(function percentage() {
  return this.maximumMarks > 0
    ? Math.round((this.obtainedMarks / this.maximumMarks) * 10000) / 100
    : null;
});

module.exports = mongoose.model('Mark', markSchema);
