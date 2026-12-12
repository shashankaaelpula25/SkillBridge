const test = require('node:test');
const assert = require('node:assert/strict');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Project = require('../models/Project');

test('user password comparison accepts the correct password', async () => {
  const user = new User({ name: 'Test User', email: 'test@example.com', password: 'hash-placeholder' });
  user.password = await bcrypt.hash('Demo123!', 4);
  assert.equal(await user.comparePassword('Demo123!'), true);
  assert.equal(await user.comparePassword('wrong-password'), false);
});

test('project model validates required marketplace fields', async () => {
  const project = new Project({
    title: 'Demo project',
    description: 'A detailed description',
    category: 'Web Development',
    budget: 250,
    client: '507f1f77bcf86cd799439011'
  });
  await assert.doesNotReject(() => project.validate());
});

test('project model rejects a negative budget', async () => {
  const project = new Project({
    title: 'Demo project',
    description: 'A detailed description',
    category: 'Web Development',
    budget: -1,
    client: '507f1f77bcf86cd799439011'
  });
  await assert.rejects(() => project.validate(), (error) => error.errors.budget.kind === 'min');
});
