import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

export const notFoundHandler = (req, res, _next) => {
  res.status(404).json({
    success: false,
    error: {
      message: `Route not found: ${req.method} ${req.originalUrl}`,
      statusCode: 404,
    },
  });
};

export const errorHandler = (err, _req, res, _next) => {
  const statusCode = err.statusCode || err.status || 500;
  const isServerError = statusCode >= 500;

  if (isServerError) {
    logger.error('Unhandled server error:', err.message);
  }

  res.status(statusCode).json({
    success: false,
    error: {
      message:
        env.isProduction && isServerError
          ? 'An unexpected internal server error occurred.'
          : err.message || 'Internal Server Error',
      statusCode,
    },
  });
};
