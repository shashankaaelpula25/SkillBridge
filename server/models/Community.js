const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  type: { type: String, required: true },
  title: { type: String, required: true },
  message: String,
  link: String,
  read: { type: Boolean, default: false, index: true }
}, { timestamps: true });

const conversationSchema = new mongoose.Schema({
  participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }],
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project' },
  lastMessageAt: Date
}, { timestamps: true });
conversationSchema.index({ participants: 1 });

const messageSchema = new mongoose.Schema({
  conversation: { type: mongoose.Schema.Types.ObjectId, ref: 'Conversation', required: true, index: true },
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  text: { type: String, maxlength: 5000 },
  attachments: [{ name: String, url: String }],
  readBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
}, { timestamps: true });

const reportSchema = new mongoose.Schema({
  reporter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  targetType: { type: String, enum: ['user', 'project', 'message', 'review'], required: true },
  targetId: { type: mongoose.Schema.Types.ObjectId, required: true },
  category: String,
  description: { type: String, required: true },
  status: { type: String, enum: ['Open', 'Under Review', 'Resolved', 'Rejected'], default: 'Open' }
}, { timestamps: true });

const disputeSchema = new mongoose.Schema({
  contract: { type: mongoose.Schema.Types.ObjectId, ref: 'Contract', required: true },
  milestone: { type: mongoose.Schema.Types.ObjectId, ref: 'Milestone' },
  submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  category: String,
  description: { type: String, required: true },
  evidence: [{ name: String, url: String }],
  status: { type: String, enum: ['Open', 'Under Review', 'Awaiting Information', 'Resolved', 'Rejected', 'Closed'], default: 'Open' },
  adminNotes: String,
  resolution: String
}, { timestamps: true });

module.exports = {
  Notification: mongoose.model('Notification', notificationSchema),
  Conversation: mongoose.model('Conversation', conversationSchema),
  Message: mongoose.model('Message', messageSchema),
  Report: mongoose.model('Report', reportSchema),
  Dispute: mongoose.model('Dispute', disputeSchema)
};
