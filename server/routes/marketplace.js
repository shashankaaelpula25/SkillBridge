const router = require('express').Router();
const { v4: uuid } = require('uuid');
const { authenticate, authorize } = require('../middleware/auth');
const Project = require('../models/Project');
const { Proposal, Contract, Milestone } = require('../models/Marketplace');
const { Portfolio, Review, Payment } = require('../models/Experience');
const { Notification } = require('../models/Community');

router.post('/proposals', authenticate, authorize('freelancer'), async (req, res, next) => {
  try {
    const project = await Project.findById(req.body.project);
    if (!project || project.status !== 'Open') return res.status(400).json({ message: 'Project is not accepting proposals' });
    const proposal = await Proposal.create({ ...req.body, freelancer: req.user.id });
    project.applicantsCount += 1;
    await project.save();
    await Notification.create({ user: project.client, type: 'proposal', title: 'New proposal', message: `${req.user.name} applied to ${project.title}`, link: `/client/applicants/${project.id}` });
    res.status(201).json({ proposal });
  } catch (error) { next(error); }
});

router.get('/proposals', authenticate, async (req, res, next) => {
  try {
    const filter = req.user.role === 'freelancer' ? { freelancer: req.user.id } : {};
    if (req.user.role === 'client') {
      const projects = await Project.find({ client: req.user.id }).select('_id');
      filter.project = { $in: projects.map((p) => p.id) };
    }
    const proposals = await Proposal.find(filter).populate('project freelancer', 'title name avatar headline');
    res.json({ proposals });
  } catch (error) { next(error); }
});

router.patch('/proposals/:id', authenticate, async (req, res, next) => {
  try {
    const proposal = await Proposal.findById(req.params.id).populate('project');
    if (!proposal) return res.status(404).json({ message: 'Proposal not found' });
    if (req.user.role === 'client' && proposal.project.client.toString() !== req.user.id) return res.status(403).json({ message: 'Permission denied' });
    if (req.user.role === 'freelancer' && proposal.freelancer.toString() !== req.user.id) return res.status(403).json({ message: 'Permission denied' });
    proposal.status = req.body.status;
    await proposal.save();
    if (proposal.status === 'Accepted') {
      const contract = await Contract.create({
        contractId: `SB-${uuid().slice(0, 8).toUpperCase()}`,
        project: proposal.project.id, client: proposal.project.client,
        freelancer: proposal.freelancer, proposal: proposal.id, budget: proposal.proposedPrice
      });
      proposal.project.status = 'In Progress';
      await proposal.project.save();
      await Notification.create({ user: proposal.freelancer, type: 'contract', title: 'Proposal accepted', message: 'A contract was created.', link: `/freelancer/contracts/${contract.id}` });
      return res.json({ proposal, contract });
    }
    res.json({ proposal });
  } catch (error) { next(error); }
});

router.get('/contracts', authenticate, async (req, res, next) => {
  try {
    const filter = req.user.role === 'client' ? { client: req.user.id } : req.user.role === 'freelancer' ? { freelancer: req.user.id } : {};
    const contracts = await Contract.find(filter).populate('project client freelancer', 'title name avatar companyName');
    res.json({ contracts });
  } catch (error) { next(error); }
});

router.get('/portfolio', authenticate, async (req, res, next) => {
  try {
    const portfolio = await Portfolio.find({ freelancer: req.user.id }).populate('contract', 'contractId status');
    res.json({ portfolio });
  } catch (error) { next(error); }
});

router.get('/portfolio/:freelancerId', async (req, res, next) => {
  try {
    const portfolio = await Portfolio.find({ freelancer: req.params.freelancerId, verified: true });
    res.json({ portfolio });
  } catch (error) { next(error); }
});

router.post('/contracts/:id/milestones', authenticate, authorize('client'), async (req, res, next) => {
  try {
    const contract = await Contract.findById(req.params.id);
    if (!contract || contract.client.toString() !== req.user.id) return res.status(403).json({ message: 'Permission denied' });
    const milestone = await Milestone.create({ ...req.body, contract: contract.id });
    res.status(201).json({ milestone });
  } catch (error) { next(error); }
});

router.get('/contracts/:id/milestones', authenticate, async (req, res, next) => {
  try {
    const contract = await Contract.findById(req.params.id);
    if (!contract) return res.status(404).json({ message: 'Contract not found' });
    if (req.user.role !== 'admin' && ![contract.client.toString(), contract.freelancer.toString()].includes(req.user.id)) return res.status(403).json({ message: 'Permission denied' });
    const milestones = await Milestone.find({ contract: contract.id }).sort({ createdAt: 1 });
    res.json({ milestones });
  } catch (error) { next(error); }
});

router.patch('/milestones/:id', authenticate, async (req, res, next) => {
  try {
    const milestone = await Milestone.findById(req.params.id).populate('contract');
    if (!milestone) return res.status(404).json({ message: 'Milestone not found' });
    const contract = milestone.contract;
    const isClient = contract.client.toString() === req.user.id;
    const isFreelancer = contract.freelancer.toString() === req.user.id;
    if (!isClient && !isFreelancer && req.user.role !== 'admin') return res.status(403).json({ message: 'Permission denied' });
    const allowed = isFreelancer
      ? ['In Progress', 'Submitted', 'Revision Requested']
      : ['Revision Requested', 'Approved', 'Paid'];
    if (!allowed.includes(req.body.status)) return res.status(400).json({ message: 'Invalid milestone transition' });
    milestone.status = req.body.status;
    milestone.submissionNotes = req.body.submissionNotes || milestone.submissionNotes;
    milestone.history.push({ status: req.body.status, note: req.body.note, actor: req.user.id });
    await milestone.save();
    if (req.body.status === 'Approved') {
      const remaining = await Milestone.countDocuments({ contract: contract.id, status: { $ne: 'Approved' } });
      if (remaining === 0) {
        contract.status = 'Completed';
        await contract.save();
        const project = await Project.findById(contract.project);
        project.status = 'Completed';
        await project.save();
        await Portfolio.findOneAndUpdate(
          { freelancer: contract.freelancer, contract: contract.id },
          { freelancer: contract.freelancer, contract: contract.id, title: project.title, description: project.description, verified: true, completionDate: new Date(), skillsUsed: project.requiredSkills },
          { upsert: true, new: true, setDefaultsOnInsert: true }
        );
      }
    }
    res.json({ milestone });
  } catch (error) { next(error); }
});

router.post('/payments', authenticate, authorize('client'), async (req, res, next) => {
  try {
    const payment = await Payment.create({
      ...req.body, payer: req.user.id, provider: 'simulated',
      status: 'Completed', transactionId: `SIM-${uuid().slice(0, 12)}`
    });
    res.status(201).json({ payment, note: 'Simulated payment only; no money was transferred.' });
  } catch (error) { next(error); }
});

router.post('/reviews', authenticate, async (req, res, next) => {
  try {
    const contract = await Contract.findById(req.body.contract);
    if (!contract || contract.status !== 'Completed') return res.status(400).json({ message: 'Contract must be completed' });
    if (![contract.client.toString(), contract.freelancer.toString()].includes(req.user.id)) return res.status(403).json({ message: 'Permission denied' });
    const recipient = contract.client.toString() === req.user.id ? contract.freelancer : contract.client;
    const review = await Review.create({ ...req.body, author: req.user.id, recipient });
    res.status(201).json({ review });
  } catch (error) { next(error); }
});

module.exports = router;
