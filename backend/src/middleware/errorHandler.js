// PostgreSQL error handling middleware
const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  let statusCode = err.statusCode || 500;
  let message = err.message || 'Server Error';

  // PostgreSQL unique violation (e.g. duplicate email)
  if (err.code === '23505') {
    statusCode = 400;
    message = `Duplicate value: ${err.detail || 'A record with this value already exists'}`;
  }

  // PostgreSQL foreign key violation
  if (err.code === '23503') {
    statusCode = 400;
    message = 'Referenced record not found';
  }

  // PostgreSQL not null violation
  if (err.code === '23502') {
    statusCode = 400;
    message = `Missing required field: ${err.column || 'unknown'}`;
  }

  // PostgreSQL invalid input syntax (e.g. invalid UUID)
  if (err.code === '22P02') {
    statusCode = 400;
    message = 'Invalid input format';
  }

  // PostgreSQL check constraint violation
  if (err.code === '23514') {
    statusCode = 400;
    message = 'Value does not meet requirements';
  }

  res.status(statusCode).json({
    success: false,
    error: message,
    message: message
  });
};

// Async handler wrapper
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = {
  errorHandler,
  asyncHandler
};