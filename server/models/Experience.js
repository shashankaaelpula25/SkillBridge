const mongoose = require('mongoose');

const portfolioSchema = new mongoose.Schema({
  freelancer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true },
  description: String,
  technologies: [String],
  category: String,
  images: [String],
  githubUrl: String,
  liveUrl: String,
  completionDate: Date,
  verified: { type: Boolean, default: false },
  contract: { type: mongoose.Schema.Types.ObjectId, ref: 'Contract', sparse: true },
  clientFeedback: String,
  skillsUsed: [String]
}, { timestamps: true });
portfolioSchema.index({ freelancer: 1, contract: 1 }, { unique: true, sparse: true });

const reviewSchema = new mongoose.Schema({
  contract: { type: mongoose.Schema.Types.ObjectId, ref: 'Contract', required: true, index: true },
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  quality: { type: Number, min: 1, max: 5 },
  communication: { type: Number, min: 1, max: 5 },
  timeliness: { type: Number, min: 1, max: 5 },
  professionalism: { type: Number, min: 1, max: 5 },
  feedback: { type: String, maxlength: 3000 },
  reported: { type: Boolean, default: false }
}, { timestamps: true });
reviewSchema.index({ contract: 1, author: 1 }, { unique: true });

const paymentSchema = new mongoose.Schema({
  contract: { type: mongoose.Schema.Types.ObjectId, ref: 'Contract', required: true, index: true },
  milestone: { type: mongoose.Schema.Types.ObjectId, ref: 'Milestone' },
  payer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  payee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true, min: 0 },
  status: { type: String, enum: ['Pending', 'Completed', 'Failed', 'Refunded'], default: 'Pending', index: true },
  provider: { type: String, default: 'simulated' },
  transactionId: { type: String, unique: true, sparse: true },
  receiptUrl: String
}, { timestamps: true });

module.exports = {
  Portfolio: mongoose.model('Portfolio', portfolioSchema),
  Review: mongoose.model('Review', reviewSchema),
  Payment: mongoose.model('Payment', paymentSchema)
};
