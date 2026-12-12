const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, required: true, maxlength: 5000 },
  category: { type: String, required: true, index: true },
  requiredSkills: [{ type: String, trim: true }],
  budget: { type: Number, required: true, min: 1 },
  paymentType: { type: String, enum: ['fixed', 'hourly'], default: 'fixed' },
  deadline: Date,
  experienceLevel: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Beginner' },
  freelancersNeeded: { type: Number, default: 1, min: 1 },
  attachments: [{ name: String, url: String }],
  visibility: { type: String, enum: ['public', 'private'], default: 'public' },
  status: { type: String, enum: ['Draft', 'Open', 'In Progress', 'Completed', 'Paused', 'Closed'], default: 'Open', index: true },
  client: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  isBeginnerFriendly: { type: Boolean, default: false },
  isPractice: { type: Boolean, default: false },
  applicantsCount: { type: Number, default: 0 },
  views: { type: Number, default: 0 }
}, { timestamps: true });

projectSchema.index({ title: 'text', description: 'text', requiredSkills: 'text' });

module.exports = mongoose.model('Project', projectSchema);
