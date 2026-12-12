const router = require('express').Router();
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { authenticate } = require('../middleware/auth');

const sign = (user) => jwt.sign({ sub: user.id, role: user.role }, process.env.JWT_SECRET, {
  expiresIn: process.env.JWT_EXPIRES_IN || '7d'
});

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, role = 'freelancer' } = req.body;
    if (!name || !email || !password || password.length < 8) {
      return res.status(400).json({ message: 'Name, valid email and an 8+ character password are required' });
    }
    if (!['freelancer', 'client'].includes(role)) return res.status(400).json({ message: 'Invalid role' });
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) return res.status(409).json({ message: 'Account already exists' });
    const user = await User.create({ name, email, password, role, activeRole: role });
    res.status(201).json({ token: sign(user), user: user.toSafeObject() });
  } catch (error) { next(error); }
});

router.post('/login', async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.body.email?.toLowerCase() }).select('+password');
    if (!user || user.suspended || !(await user.comparePassword(req.body.password || ''))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    res.json({ token: sign(user), user: user.toSafeObject() });
  } catch (error) { next(error); }
});

router.get('/me', authenticate, (req, res) => res.json({ user: req.user.toSafeObject() }));

router.post('/forgot', async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.body.email?.toLowerCase() });
    if (user) {
      const raw = crypto.randomBytes(32).toString('hex');
      user.resetTokenHash = crypto.createHash('sha256').update(raw).digest('hex');
      user.resetTokenExpires = Date.now() + 30 * 60 * 1000;
      await user.save({ validateBeforeSave: false });
    }
    res.json({ message: 'If an account exists, password reset instructions were sent.' });
  } catch (error) { next(error); }
});

router.post('/reset', async (req, res, next) => {
  try {
    const hash = crypto.createHash('sha256').update(req.body.token || '').digest('hex');
    const user = await User.findOne({ resetTokenHash: hash, resetTokenExpires: { $gt: Date.now() } }).select('+resetTokenHash +resetTokenExpires');
    if (!user) return res.status(400).json({ message: 'Reset token is invalid or expired' });
    user.password = req.body.password;
    user.resetTokenHash = undefined;
    user.resetTokenExpires = undefined;
    await user.save();
    res.json({ message: 'Password reset successfully' });
  } catch (error) { next(error); }
});

module.exports = router;
