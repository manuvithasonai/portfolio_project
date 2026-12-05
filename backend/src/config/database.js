const mongoose = require('mongoose');
const env = require('./env');
const models = require('../models');

async function connectDatabase() {
  mongoose.set('strictQuery', true);
  await mongoose.connect(env.MONGODB_URI, {
    autoIndex: env.NODE_ENV !== 'production',
  });
  // Explicitly create declared indexes in production as well as development.
  await Promise.all(Object.values(models).map((model) => model.createIndexes()));
  console.log('Connected to MongoDB');
}

module.exports = connectDatabase;
