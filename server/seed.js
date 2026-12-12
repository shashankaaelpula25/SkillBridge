require('dotenv').config();
const connectDatabase = require('./config/db');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Project = require('./models/Project');
const { Proposal, Contract, Milestone } = require('./models/Marketplace');
const { Portfolio, Review, Payment } = require('./models/Experience');
const { Notification } = require('./models/Community');

async function seed() {
  await connectDatabase();
  const password = process.env.SEED_ADMIN_PASSWORD || 'Admin123!';
  const adminHash = await bcrypt.hash(password, 12);
  const demoHash = await bcrypt.hash('Demo123!', 12);
  const admin = await User.findOneAndUpdate(
    { email: process.env.SEED_ADMIN_EMAIL || 'admin@skillbridge.local' },
    { name: 'SkillBridge Admin', email: process.env.SEED_ADMIN_EMAIL || 'admin@skillbridge.local', password: adminHash, role: 'admin', activeRole: 'client', emailVerified: true },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  const freelancerNames = ['Aarav Patel', 'Maya Singh', 'Liam Chen', 'Sara Khan', 'Noah Williams'];
  const freelancers = [];
  for (let i = 0; i < freelancerNames.length; i++) {
    freelancers.push(await User.findOneAndUpdate(
      { email: `freelancer${i + 1}@demo.skillbridge.local` },
      { name: freelancerNames[i], email: `freelancer${i + 1}@demo.skillbridge.local`, password: demoHash, role: 'freelancer', activeRole: 'freelancer', emailVerified: true, skills: ['JavaScript', 'React', 'CSS', 'Node.js'].slice(0, 2 + (i % 3)), profileCompletion: 70 + i * 5 },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    ));
  }
  const clients = [];
  for (let i = 0; i < 3; i++) {
    clients.push(await User.findOneAndUpdate(
      { email: `client${i + 1}@demo.skillbridge.local` },
      { name: ['Northstar Studio', 'Greenleaf Labs', 'Pixel Local'][i], email: `client${i + 1}@demo.skillbridge.local`, password: demoHash, role: 'client', activeRole: 'client', emailVerified: true, companyName: ['Northstar Studio', 'Greenleaf Labs', 'Pixel Local'][i], verificationStatus: i === 0 ? 'verified' : 'pending' },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    ));
  }
  const categories = ['Web Development', 'Graphic Design', 'UI/UX Design', 'Content Writing', 'Digital Marketing', 'Python Automation'];
  const projectTitles = ['Build a responsive café website', 'Create a social media kit', 'Design a mobile app dashboard', 'Write five product descriptions', 'Set up a small SEO campaign', 'Automate CSV reporting', 'Fix React component bugs', 'Create an onboarding illustration', 'Redesign a landing page', 'Edit a 60-second promo video', 'Build a portfolio contact form', 'Draft a startup blog series', 'Create email marketing templates', 'Build a simple inventory script', 'Audit website accessibility'];
  for (let i = 0; i < projectTitles.length; i++) {
    await Project.findOneAndUpdate(
      { title: projectTitles[i] },
      { title: projectTitles[i], description: `Demo project: ${projectTitles[i]}. The client needs a clear, well-documented result with regular progress updates.`, category: categories[i % categories.length], requiredSkills: [categories[i % categories.length] === 'Web Development' ? 'React' : 'Communication', 'CSS', 'Problem Solving'], budget: 120 + i * 45, paymentType: 'fixed', deadline: new Date(Date.now() + (15 + i) * 86400000), experienceLevel: i < 7 ? 'Beginner' : i < 12 ? 'Intermediate' : 'Advanced', client: clients[i % clients.length]._id, status: 'Open', isBeginnerFriendly: i < 7, isPractice: false },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }
  const firstProject = await Project.findOne({ title: projectTitles[0] });
  const proposal = await Proposal.findOneAndUpdate(
    { project: firstProject._id, freelancer: freelancers[0]._id },
    { project: firstProject._id, freelancer: freelancers[0]._id, coverLetter: 'I can deliver a clean, responsive website and keep you updated throughout.', proposedPrice: 320, completionTime: '10 days', relevantSkills: ['React', 'CSS'], status: 'Accepted' },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  const contract = await Contract.findOneAndUpdate(
    { proposal: proposal._id },
    { contractId: 'SB-DEMO-001', project: firstProject._id, client: clients[0]._id, freelancer: freelancers[0]._id, proposal: proposal._id, budget: 320, status: 'Active' },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  await Milestone.findOneAndUpdate(
    { contract: contract._id, title: 'Design and responsive build' },
    { contract: contract._id, title: 'Design and responsive build', description: 'Complete the responsive website and hand over source files.', amount: 320, deadline: new Date(Date.now() + 10 * 86400000), status: 'In Progress', deliverables: ['Responsive pages', 'Source files'] },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  await Notification.findOneAndUpdate(
    { user: freelancers[0]._id, type: 'contract', title: 'Demo contract ready' },
    { user: freelancers[0]._id, type: 'contract', title: 'Demo contract ready', message: 'A demo contract was created for your first project.', link: '/dashboard' },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  console.log('Seed complete');
  console.log(`Admin: ${admin.email} / ${password}`);
  console.log('Demo users: freelancer1@demo.skillbridge.local / Demo123! and client1@demo.skillbridge.local / Demo123!');
  await mongoose.disconnect();
}

seed().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});
