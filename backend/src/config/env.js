import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const parseOrigins = (rawOrigins) => {
  if (!rawOrigins || typeof rawOrigins !== 'string') {
    return ['http://localhost:5173'];
  }
  return rawOrigins
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
};

const validateEnv = () => {
  const nodeEnv = process.env.NODE_ENV || 'development';
  const port = Number.parseInt(process.env.PORT || '5000', 10);

  if (Number.isNaN(port) || port <= 0 || port > 65535) {
    throw new Error(`Invalid PORT value: "${process.env.PORT}". Must be a valid port number.`);
  }

  if (nodeEnv === 'production' && !process.env.FRONTEND_URL) {
    throw new Error('FRONTEND_URL environment variable is required in production for CORS.');
  }

  const timeoutMs = Number.parseInt(process.env.API_ENGINE_TIMEOUT_MS || '8000', 10);

  return {
    port,
    nodeEnv,
    isProduction: nodeEnv === 'production',
    allowedOrigins: parseOrigins(process.env.FRONTEND_URL),
    apiEngineTimeoutMs: Number.isNaN(timeoutMs) || timeoutMs < 1000 ? 8000 : timeoutMs,
    firebase: {
      projectId: process.env.FIREBASE_PROJECT_ID?.trim() || '',
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL?.trim() || '',
      privateKey: process.env.FIREBASE_PRIVATE_KEY
        ? process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n')
        : '',
      serviceAccountJson: process.env.FIREBASE_SERVICE_ACCOUNT_JSON?.trim() || '',
    },
    providers: {
      railwayEngine: {
        apiKey: process.env.RAILWAY_ENGINE_API_KEY?.trim() || '',
        baseUrl: (process.env.RAILWAY_ENGINE_BASE_URL || 'https://railengine.vercel.app').replace(/\/+$/, ''),
      },
      railCore: {
        apiKey: process.env.RAILCORE_API_KEY?.trim() || '',
        baseUrl: (process.env.RAILCORE_BASE_URL || 'https://ir.railcore.tech').replace(/\/+$/, ''),
      },
      railRadar: {
        apiKey: process.env.RAILRADAR_API_KEY?.trim() || '',
        baseUrl: (process.env.RAILRADAR_BASE_URL || 'https://api.railradar.in').replace(/\/+$/, ''),
      },
    },
  };
};

export const env = validateEnv();
