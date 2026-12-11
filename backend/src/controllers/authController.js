const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Admin } = require('../config/models');
const { jwtSecret, jwtExpiresIn } = require('../config/env');
const { createError } = require('../middleware/errorHandler');

// Same message for unknown email and wrong password, so attackers can't find valid emails.
const INVALID_CREDENTIALS = 'Invalid email or password';

// Checked against when the email doesn't exist, so the response takes the same time
// either way and doesn't reveal which emails are registered.
const DUMMY_HASH = bcrypt.hashSync('timing-equalizer-placeholder', 10);

async function login(req, res) {
  const email = req.body.email.trim().toLowerCase();
  const { password } = req.body;

  const admin = await Admin.findOne({ email });
  const passwordOk = await bcrypt.compare(password, admin ? admin.passwordHash : DUMMY_HASH);

  if (!admin || !passwordOk) {
    throw createError(401, INVALID_CREDENTIALS);
  }

  const token = jwt.sign({ sub: admin.id, email: admin.email }, jwtSecret, {
    expiresIn: jwtExpiresIn,
  });

  res.status(200).json({ token, admin: { email: admin.email } });
}

// Protected: confirms a token is still valid and returns who it belongs to.
function me(req, res) {
  res.status(200).json({ admin: { email: req.admin.email } });
}

module.exports = { login, me };