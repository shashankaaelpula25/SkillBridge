const mongoose = require('mongoose');

const proposalSchema = new mongoose.Schema({
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
  freelancer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  coverLetter: { type: String, required: true, maxlength: 5000 },
  proposedPrice: { type: Number, required: true, min: 1 },
  completionTime: { type: String, required: true },
  relevantSkills: [String],
  portfolioLinks: [String],
  notes: String,
  status: { type: String, enum: ['Pending', 'Shortlisted', 'Accepted', 'Rejected', 'Withdrawn'], default: 'Pending', index: true }
}, { timestamps: true });
proposalSchema.index({ project: 1, freelancer: 1 }, { unique: true });

const contractSchema = new mongoose.Schema({
  contractId: { type: String, unique: true, required: true },
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
  client: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  freelancer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  proposal: { type: mongoose.Schema.Types.ObjectId, ref: 'Proposal', required: true },
  budget: { type: Number, required: true },
  startDate: { type: Date, default: Date.now },
  endDate: Date,
  terms: String,
  status: { type: String, enum: ['Draft', 'Active', 'Completed', 'Cancelled', 'Disputed'], default: 'Active', index: true }
}, { timestamps: true });

const milestoneSchema = new mongoose.Schema({
  contract: { type: mongoose.Schema.Types.ObjectId, ref: 'Contract', required: true, index: true },
  title: { type: String, required: true },
  description: String,
  amount: { type: Number, required: true, min: 0 },
  deadline: Date,
  deliverables: [String],
  status: { type: String, enum: ['Pending', 'In Progress', 'Submitted', 'Revision Requested', 'Approved', 'Paid'], default: 'Pending', index: true },
  submissionNotes: String,
  attachments: [{ name: String, url: String }],
  history: [{ status: String, note: String, actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, at: { type: Date, default: Date.now } }]
}, { timestamps: true });

module.exports = {
  Proposal: mongoose.model('Proposal', proposalSchema),
  Contract: mongoose.model('Contract', contractSchema),
  Milestone: mongoose.model('Milestone', milestoneSchema)
};
