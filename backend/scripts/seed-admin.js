require('dotenv').config();

const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const User = require('../src/models/User');

const requiredVariables = ['MONGODB_URI', 'ADMIN_NAME', 'ADMIN_USERNAME', 'ADMIN_EMAIL', 'ADMIN_PASSWORD'];

async function seedAdmin() {
  const missing = requiredVariables.filter((name) => !process.env[name]?.trim());
  if (missing.length) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }

  const password = process.env.ADMIN_PASSWORD;
  if (Buffer.byteLength(password, 'utf8') > 72) {
    throw new Error('ADMIN_PASSWORD must be 72 bytes or fewer for bcrypt.');
  }
  if (password.length < 12) {
    throw new Error('ADMIN_PASSWORD must be at least 12 characters long.');
  }

  await mongoose.connect(process.env.MONGODB_URI, { autoIndex: false });
  await User.createIndexes();

  const existingAdmin = await User.exists({ role: 'ADMIN' });
  if (existingAdmin) {
    console.log('An admin account already exists; no account was created.');
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await User.create({
    fullName: process.env.ADMIN_NAME.trim(),
    username: process.env.ADMIN_USERNAME.trim(),
    email: process.env.ADMIN_EMAIL.trim(),
    passwordHash,
    role: 'ADMIN',
    isActive: true,
    mustChangePassword: true,
  });
  console.log('Initial admin account created. Change its password at first sign-in.');
}

seedAdmin()
  .catch((error) => {
    console.error(`Admin seed failed: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  });
