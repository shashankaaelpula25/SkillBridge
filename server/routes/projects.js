const router = require('express').Router();
const Project = require('../models/Project');
const { authenticate, authorize } = require('../middleware/auth');

router.get('/', async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 12));
    const filter = { status: { $in: ['Open', 'In Progress'] } };
    if (req.query.category) filter.category = req.query.category;
    if (req.query.experience) filter.experienceLevel = req.query.experience;
    if (req.query.beginner === 'true') filter.isBeginnerFriendly = true;
    if (req.query.search) filter.$text = { $search: req.query.search };
    if (req.query.maxBudget) filter.budget = { $lte: Number(req.query.maxBudget) };
    const [items, total] = await Promise.all([
      Project.find(filter).populate('client', 'name avatar companyName verificationStatus').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
      Project.countDocuments(filter)
    ]);
    res.json({ items, total, page, pages: Math.ceil(total / limit) });
  } catch (error) { next(error); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id).populate('client', 'name avatar companyName verificationStatus');
    if (!project) return res.status(404).json({ message: 'Project not found' });
    project.views += 1;
    await project.save();
    res.json({ project });
  } catch (error) { next(error); }
});

router.post('/', authenticate, authorize('client', 'admin'), async (req, res, next) => {
  try {
    const project = await Project.create({ ...req.body, client: req.user.id });
    res.status(201).json({ project });
  } catch (error) { next(error); }
});

router.patch('/:id', authenticate, async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    if (req.user.role !== 'admin' && project.client.toString() !== req.user.id) return res.status(403).json({ message: 'Permission denied' });
    Object.assign(project, req.body);
    await project.save();
    res.json({ project });
  } catch (error) { next(error); }
});

module.exports = router;
