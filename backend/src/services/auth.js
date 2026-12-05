const bcrypt = require('bcrypt');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const { createToken } = require('./tokens');
const { recordAdminAction } = require('./adminAudit');

async function registerStudent(data) {
  try {
    const passwordHash = await bcrypt.hash(data.password, 12);
    return await User.create({
      fullName: data.fullName,
      username: data.username,
      email: data.email,
      course: data.course,
      passwordHash,
      role: 'STUDENT',
      isActive: false,
      mustChangePassword: false,
    });
  } catch (error) {
    if (error.code === 11000) throw new AppError('Username or email is already in use.', 409);
    throw error;
  }
}

async function login(req, data, role) {
  const identity = data.usernameOrEmail.toLowerCase();
  const user = await User.findOne({ $or: [{ username: identity }, { email: identity }] }).select('+passwordHash +tokenVersion');
  const passwordMatches = user ? await bcrypt.compare(data.password, user.passwordHash) : false;
  if (!user || !passwordMatches || user.role !== role || !user.isActive) {
    throw new AppError('Invalid credentials or inactive account.', 401);
  }
  if (role === 'ADMIN') {
    await recordAdminAction(req, { action: 'admin.login', resourceType: 'User', resourceId: user._id });
  }
  return { user, token: createToken(user) };
}

async function logout(req) {
  await User.updateOne({ _id: req.user._id }, { $inc: { tokenVersion: 1 } });
  if (req.user.role === 'ADMIN') {
    await recordAdminAction(req, { action: 'admin.logout', resourceType: 'User', resourceId: req.user._id });
  }
}

async function changePassword(req, data) {
  const user = await User.findById(req.user._id).select('+passwordHash +tokenVersion');
  const matches = await bcrypt.compare(data.currentPassword, user.passwordHash);
  if (!matches) throw new AppError('Current password is incorrect.', 400);
  if (data.currentPassword === data.newPassword) throw new AppError('Choose a password different from the current password.', 400);

  user.passwordHash = await bcrypt.hash(data.newPassword, 12);
  user.mustChangePassword = false;
  user.tokenVersion = (user.tokenVersion || 0) + 1;
  await user.save();
  if (user.role === 'ADMIN') {
    await recordAdminAction(req, { action: 'admin.password_change', resourceType: 'User', resourceId: user._id });
  }
  return { user, token: createToken(user) };
}

module.exports = { registerStudent, login, logout, changePassword };
