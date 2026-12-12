const mongoose = require('mongoose');

module.exports = async function connectDatabase() {
  let uri = process.env.MONGODB_URI;
  if (!uri && process.env.NODE_ENV !== 'production') {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    const memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri('skillbridge');
    process.once('exit', () => memoryServer.stop());
    console.log('Using ephemeral MongoDB for local development');
  }
  if (!uri) throw new Error('MONGODB_URI is required in production');
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri);
  console.log('MongoDB connected');
};
