const jwt = require('jsonwebtoken');
const env = require('../config/env');
const User = require('../models/User');
const AppError = require('../utils/AppError');

const TOKEN_COOKIE = 'aarohan_token';

function readCookie(req, name) {
  const cookieHeader = req.headers.cookie || '';
  for (const part of cookieHeader.split(';')) {
    const separator = part.indexOf('=');
    if (separator < 0 || part.slice(0, separator).trim() !== name) continue;
    try {
      return decodeURIComponent(part.slice(separator + 1).trim());
    } catch {
      return null;
    }
  }
  return null;
}

function setAuthCookie(res, token) {
  const secure = env.NODE_ENV === 'production' ? '; Secure' : '';
  res.setHeader('Set-Cookie', `${TOKEN_COOKIE}=${encodeURIComponent(token)}; HttpOnly; Path=/; SameSite=Strict; Max-Age=86400${secure}`);
}

function clearAuthCookie(res) {
  const secure = env.NODE_ENV === 'production' ? '; Secure' : '';
  res.setHeader('Set-Cookie', `${TOKEN_COOKIE}=; HttpOnly; Path=/; SameSite=Strict; Max-Age=0${secure}`);
}

function protect(options = {}) {
  return async (req, _res, next) => {
    try {
      const token = readCookie(req, TOKEN_COOKIE);
      if (!token) throw new AppError('Authentication required.', 401);

      let payload;
      try {
        payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });
      } catch {
        throw new AppError('Invalid or expired authentication token.', 401);
      }

      if (!payload.sub || payload.userId !== payload.sub || !['ADMIN', 'STUDENT'].includes(payload.role)) {
        throw new AppError('Invalid authentication token.', 401);
      }

      const user = await User.findById(payload.sub).select('+tokenVersion');
      if (!user || !user.isActive || (user.tokenVersion || 0) !== (payload.ver || 0) || user.role !== payload.role) {
        throw new AppError('Authentication is no longer valid.', 401);
      }
      if (user.mustChangePassword && !options.allowPasswordChange) {
        throw new AppError('You must change your temporary password before continuing.', 403);
      }

      req.user = user;
      return next();
    } catch (error) {
      return next(error);
    }
  };
}

function authorizeAdmin(req, _res, next) {
  if (!req.user || req.user.role !== 'ADMIN') return next(new AppError('Administrator access required.', 403));
  return next();
}

function authorizeStudent(req, _res, next) {
  if (!req.user || req.user.role !== 'STUDENT') return next(new AppError('Student access required.', 403));
  return next();
}

module.exports = { TOKEN_COOKIE, setAuthCookie, clearAuthCookie, protect, authorizeAdmin, authorizeStudent };
