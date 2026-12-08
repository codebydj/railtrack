import app from './app.js';
import { env } from './config/env.js';
import { initializeFirebase } from './config/firebase.js';
import { getApiEngine } from './services/apiEngine/index.js';
import { syncEngineMetadataToFirestore } from './services/apiEngine/firestoreSync.js';
import { logger } from './utils/logger.js';

// Initialize Firebase Admin SDK if configured (non-blocking)
const db = initializeFirebase();
const engine = getApiEngine();
if (db) {
  void syncEngineMetadataToFirestore({
    providers: engine.providers,
    priorities: engine.priorities,
  });
}

const server = app.listen(env.port, () => {
  logger.info(`RailTrack API server running on port ${env.port} (${env.nodeEnv})`);
  logger.info(`Allowed CORS origins: ${env.allowedOrigins.join(', ')}`);
});

const shutdown = (signal) => {
  logger.info(`${signal} received. Shutting down RailTrack API server gracefully...`);
  server.close((err) => {
    if (err) {
      logger.error('Error during server shutdown:', err.message);
      process.exit(1);
    }
    logger.info('Server closed cleanly.');
    process.exit(0);
  });

  // Force exit if connections hang beyond 10 seconds
  setTimeout(() => {
    logger.warn('Forced shutdown after timeout.');
    process.exit(1);
  }, 10000).unref();
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
