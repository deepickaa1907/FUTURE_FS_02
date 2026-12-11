const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config/env');
const { createError } = require('./errorHandler');

function authMiddleware(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return next(createError(401, 'Authentication token missing'));
  }

  try {
    const payload = jwt.verify(token, jwtSecret);
    req.admin = { id: payload.sub, email: payload.email };
    next();
  } catch (err) {
    const message = err.name === 'TokenExpiredError' ? 'Token expired' : 'Invalid token';
    next(createError(401, message));
  }
}

module.exports = authMiddleware;