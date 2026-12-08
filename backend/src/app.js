import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env.js';
import apiRoutes from './routes/index.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';

const app = express();

// Security HTTP headers
app.use(helmet());

// Strict CORS configuration using allowed frontend origins
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow non-browser requests (e.g. curl, server-to-server, Render health checks)
      if (!origin) {
        return callback(null, true);
      }
      if (env.allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      const corsError = new Error(`CORS policy: Origin ${origin} is not allowed.`);
      corsError.statusCode = 403;
      return callback(corsError);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Request logging
app.use(morgan(env.isProduction ? 'combined' : 'dev'));

// Body parsers
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// Root info route
app.get('/', (_req, res) => {
  res.status(200).json({
    success: true,
    application: 'RailTrack API',
    phase: 'Part 1 - Project Foundation',
    healthCheck: '/api/health',
  });
});

// Mount API routes
app.use('/api', apiRoutes);

// 404 & centralized error handlers
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
