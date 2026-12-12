const jwt = require('jsonwebtoken');
const User = require('../models/User');

exports.authenticate = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.startsWith('Bearer ')
      ? req.headers.authorization.slice(7)
      : null;
    if (!token) return res.status(401).json({ message: 'Authentication required' });
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.sub);
    if (!user || user.suspended) return res.status(401).json({ message: 'Account unavailable' });
    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

exports.authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) return res.status(403).json({ message: 'Permission denied' });
  next();
};

exports.ownerOrAdmin = (getOwnerId) => async (req, res, next) => {
  const ownerId = await getOwnerId(req);
  if (req.user.role === 'admin' || ownerId?.toString() === req.user.id) return next();
  return res.status(403).json({ message: 'You do not own this resource' });
};
