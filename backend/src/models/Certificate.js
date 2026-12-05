const mongoose = require('mongoose');

const certificateSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true },
  issuer: { type: String, required: true, trim: true },
  credentialId: { type: String, trim: true },
  credentialUrl: String,
  fileUrl: String,
  filePublicId: { type: String, select: false },
  issuedAt: Date,
  expiresAt: Date,
  verified: { type: Boolean, default: false },
  revokedAt: Date,
  revokedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  revocationReason: { type: String, trim: true, maxlength: 2000 },
}, { timestamps: true });

certificateSchema.index({ user: 1, issuedAt: -1 });
module.exports = mongoose.model('Certificate', certificateSchema);
