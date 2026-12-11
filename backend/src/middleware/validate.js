const { createError } = require('./errorHandler');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const isNonEmptyString = (v) => typeof v === 'string' && v.trim().length > 0;

function validateLogin(req, res, next) {
  const { email, password } = req.body || {};

  if (!isNonEmptyString(email) || !isNonEmptyString(password)) {
    return next(createError(400, 'Email and password are required'));
  }
  if (!EMAIL_REGEX.test(email.trim())) {
    return next(createError(400, 'Please provide a valid email address'));
  }
  next();
}

// Lead validators are added in Step 5.
module.exports = { EMAIL_REGEX, isNonEmptyString, validateLogin };