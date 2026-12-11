// Builds an Error the central handler knows how to turn into { error } + status.
function createError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

function notFound(req, res, next) {
  next(createError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  let status = err.status || err.statusCode || 500;
  let message = err.message || 'Internal server error';

  if (err.type === 'entity.parse.failed') {
    status = 400;
    message = 'Malformed JSON in request body';
  } else if (err.name === 'ValidationError') {
    status = 400;
    message = Object.values(err.errors).map((e) => e.message).join(', ');
  } else if (err.name === 'CastError') {
    status = 400;
    message = `Invalid value for ${err.path}`;
  } else if (err.code === 11000) {
    status = 400;
    message = 'A record with that value already exists';
  }

  // Never leak internals (stack traces, driver messages) to the client.
  if (status >= 500) {
    console.error(err);
    message = 'Internal server error';
  }

  res.status(status).json({ error: message });
}

module.exports = { createError, notFound, errorHandler };