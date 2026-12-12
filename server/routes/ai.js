const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const Project = require('../models/Project');

function matchSkills(userSkills = [], required = []) {
  const normalized = userSkills.map((skill) => skill.toLowerCase());
  const matching = required.filter((skill) => normalized.includes(skill.toLowerCase()));
  const missing = required.filter((skill) => !normalized.includes(skill.toLowerCase()));
  return { matching, missing, percentage: required.length ? Math.round((matching.length / required.length) * 100) : 0 };
}

router.post('/match', authenticate, async (req, res, next) => {
  try {
    const projects = await Project.find({ status: 'Open' }).limit(100);
    const recommendations = projects.map((project) => ({
      project,
      ...matchSkills(req.user.skills, project.requiredSkills)
    })).sort((a, b) => b.percentage - a.percentage).slice(0, 10);
    res.json({ recommendations });
  } catch (error) { next(error); }
});

router.post('/proposal', authenticate, async (req, res, next) => {
  try {
    const project = await Project.findById(req.body.project);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    const skills = req.user.skills?.join(', ') || 'my relevant skills';
    const draft = `Hello,\n\nI’m interested in “${project.title}”. My experience with ${skills} aligns with your required skills: ${project.requiredSkills.join(', ') || 'the project requirements'}.\n\nI would approach this project by clarifying the deliverables, sharing a clear timeline, and providing regular progress updates. My proposed budget is $${req.body.price || project.budget}.\n\nI’d be happy to discuss your goals and begin work.\n\nBest,\n${req.user.name}`;
    res.json({ draft, source: process.env.GEMINI_API_KEY ? 'gemini-ready' : 'rule-based' });
  } catch (error) { next(error); }
});

router.post('/description', authenticate, async (req, res, next) => {
  try {
    const title = req.body.title || 'Your project';
    const skills = (req.body.skills || []).join(', ');
    const draft = `${title}\n\nWe are looking for a reliable freelancer to deliver a high-quality result. Please include your approach, relevant experience, and expected timeline.\n\nKey deliverables:\n- Clear project plan\n- Regular progress updates\n- Final files and a short handover\n\nRequired skills: ${skills || 'To be discussed'}`;
    res.json({ draft, source: 'rule-based' });
  } catch (error) { next(error); }
});

module.exports = router;
