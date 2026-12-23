export class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
  }
}

export function notFoundHandler(req, res) {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(err, _req, res, _next) {
  // Handle PostgreSQL constraint errors cleanly
  if (err?.code === '23505') {
    return res.status(409).json({ error: 'A record with that unique value already exists.' });
  }
  if (err?.code === '22P02') {
    return res.status(400).json({ error: 'Invalid identifier or input format.' });
  }
  if (err?.code === '23503') {
    return res.status(400).json({ error: 'Referenced record does not exist.' });
  }
  if (err?.name === 'MulterError') {
    return res.status(400).json({ error: err.message || 'File upload failed.' });
  }

  const statusCode = err?.statusCode || 500;
  const message = statusCode < 500 ? err.message : 'Something went wrong on the server. Please try again.';

  if (statusCode >= 500) {
    console.error('[api-error]', err);
  }
  return res.status(statusCode).json({ error: message });
}

export function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}
