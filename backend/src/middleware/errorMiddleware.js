import { env } from '../config/env.js';

export function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

export function notFoundHandler(req, res) {
  res.status(404).json({
    error: 'API route not found',
    path: req.originalUrl
  });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  const status = Number(err?.statusCode || err?.status || 500);
  const safeStatus = status >= 400 && status < 600 ? status : 500;
  const message =
    err instanceof Error && err.message
      ? err.message
      : 'Internal backend server error.';

  res.status(safeStatus).json({
    error: message,
    ...(env.nodeEnv !== 'production' && err?.stack ? { detail: err.stack } : {})
  });
}

