const router = require('express').Router();
const User = require('../models/User');
const Project = require('../models/Project');
const { Contract } = require('../models/Marketplace');
const { Report, Dispute } = require('../models/Community');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate, authorize('admin'));

router.get('/stats', async (req, res, next) => {
  try {
    const [users, freelancers, clients, projects, contracts, reports, disputes] = await Promise.all([
      User.countDocuments(), User.countDocuments({ role: 'freelancer' }), User.countDocuments({ role: 'client' }),
      Project.countDocuments(), Contract.countDocuments(), Report.countDocuments({ status: 'Open' }),
      Dispute.countDocuments({ status: { $in: ['Open', 'Under Review'] } })
    ]);
    res.json({ users, freelancers, clients, projects, contracts, reports, disputes });
  } catch (error) { next(error); }
});

router.get('/users', async (req, res, next) => {
  try {
    const users = await User.find({ name: req.query.search ? new RegExp(req.query.search, 'i') : /.*/ }).sort({ createdAt: -1 }).limit(100);
    res.json({ users: users.map((user) => user.toSafeObject()) });
  } catch (error) { next(error); }
});

router.patch('/users/:id', async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (typeof req.body.suspended === 'boolean') user.suspended = req.body.suspended;
    if (req.body.verificationStatus) user.verificationStatus = req.body.verificationStatus;
    await user.save();
    res.json({ user: user.toSafeObject() });
  } catch (error) { next(error); }
});

router.get('/reports', async (req, res, next) => {
  try {
    res.json({ reports: await Report.find().sort({ createdAt: -1 }).limit(100) });
  } catch (error) { next(error); }
});

router.patch('/reports/:id', async (req, res, next) => {
  try {
    const report = await Report.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    res.json({ report });
  } catch (error) { next(error); }
});

router.get('/disputes', async (req, res, next) => {
  try {
    res.json({ disputes: await Dispute.find().populate('contract submittedBy').sort({ createdAt: -1 }) });
  } catch (error) { next(error); }
});

router.patch('/disputes/:id', async (req, res, next) => {
  try {
    const dispute = await Dispute.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.json({ dispute });
  } catch (error) { next(error); }
});

module.exports = router;
