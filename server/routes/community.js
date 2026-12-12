const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const { Notification, Conversation, Message, Report, Dispute } = require('../models/Community');

router.get('/notifications', authenticate, async (req, res, next) => {
  try {
    const notifications = await Notification.find({ user: req.user.id }).sort({ createdAt: -1 }).limit(100);
    res.json({ notifications, unread: notifications.filter((n) => !n.read).length });
  } catch (error) { next(error); }
});

router.patch('/notifications/read', authenticate, async (req, res, next) => {
  try {
    await Notification.updateMany({ user: req.user.id, ...(req.body.id ? { _id: req.body.id } : {}) }, { read: true });
    res.json({ message: 'Notifications updated' });
  } catch (error) { next(error); }
});

router.get('/conversations', authenticate, async (req, res, next) => {
  try {
    const conversations = await Conversation.find({ participants: req.user.id }).populate('participants', 'name avatar');
    res.json({ conversations });
  } catch (error) { next(error); }
});

router.post('/conversations', authenticate, async (req, res, next) => {
  try {
    const participants = [...new Set([req.user.id, req.body.user])];
    if (participants.length !== 2) return res.status(400).json({ message: 'A second participant is required' });
    let conversation = await Conversation.findOne({ participants: { $all: participants, $size: 2 } });
    if (!conversation) conversation = await Conversation.create({ participants, project: req.body.project });
    res.status(201).json({ conversation });
  } catch (error) { next(error); }
});

router.get('/conversations/:id/messages', authenticate, async (req, res, next) => {
  try {
    const conversation = await Conversation.findById(req.params.id);
    if (!conversation || !conversation.participants.some((id) => id.toString() === req.user.id)) return res.status(403).json({ message: 'Permission denied' });
    const messages = await Message.find({ conversation: conversation.id }).populate('sender', 'name avatar').sort({ createdAt: 1 });
    res.json({ messages });
  } catch (error) { next(error); }
});

router.post('/conversations/:id/messages', authenticate, async (req, res, next) => {
  try {
    const conversation = await Conversation.findById(req.params.id);
    if (!conversation || !conversation.participants.some((id) => id.toString() === req.user.id)) return res.status(403).json({ message: 'Permission denied' });
    const message = await Message.create({ conversation: conversation.id, sender: req.user.id, text: req.body.text, attachments: req.body.attachments });
    conversation.lastMessageAt = new Date();
    await conversation.save();
    res.status(201).json({ message });
  } catch (error) { next(error); }
});

router.post('/reports', authenticate, async (req, res, next) => {
  try {
    const report = await Report.create({ ...req.body, reporter: req.user.id });
    res.status(201).json({ report });
  } catch (error) { next(error); }
});

router.post('/disputes', authenticate, async (req, res, next) => {
  try {
    const dispute = await Dispute.create({ ...req.body, submittedBy: req.user.id });
    res.status(201).json({ dispute });
  } catch (error) { next(error); }
});

module.exports = router;
