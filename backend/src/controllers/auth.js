const authService = require('../services/auth');
const safeUser = require('../utils/safeUser');
const { success } = require('../utils/response');
const { setAuthCookie, clearAuthCookie } = require('../middleware/auth');

async function registerStudent(req, res, next) {
  try {
    const user = await authService.registerStudent(req.validated);
    return success(res, { user: safeUser(user) }, 'Registration received. An administrator must activate the account.', 201);
  } catch (error) { return next(error); }
}

function login(role) {
  return async (req, res, next) => {
    try {
      const { user, token } = await authService.login(req, req.validated, role);
      setAuthCookie(res, token);
      return success(res, { user: safeUser(user) }, 'Login successful.');
    } catch (error) { return next(error); }
  };
}

function currentUser(req, res) {
  return success(res, { user: safeUser(req.user) });
}

async function logout(req, res, next) {
  try {
    await authService.logout(req);
    clearAuthCookie(res);
    return success(res, {}, 'Logged out successfully.');
  } catch (error) { return next(error); }
}

async function changePassword(req, res, next) {
  try {
    const { user, token } = await authService.changePassword(req, req.validated);
    setAuthCookie(res, token);
    return success(res, { user: safeUser(user) }, 'Password changed successfully.');
  } catch (error) { return next(error); }
}

module.exports = { registerStudent, login, currentUser, logout, changePassword };
