import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { env } from './env.js';
import { logger } from '../utils/logger.js';

let firestoreInstance = null;
let initializationError = null;
let isConfigured = false;

/**
 * Extracts Firebase service account credentials from environment variables.
 * Returns null when Firebase is not configured.
 */
const getFirebaseCredentials = () => {
  const { projectId, clientEmail, privateKey, serviceAccountJson } = env.firebase;

  if (serviceAccountJson) {
    try {
      const parsed = JSON.parse(serviceAccountJson);
      if (parsed.project_id && parsed.client_email && parsed.private_key) {
        return {
          projectId: parsed.project_id,
          clientEmail: parsed.client_email,
          privateKey: parsed.private_key.replace(/\\n/g, '\n'),
        };
      }
    } catch (err) {
      initializationError = 'Invalid FIREBASE_SERVICE_ACCOUNT_JSON format.';
      logger.warn('Firebase configuration error:', initializationError);
      return null;
    }
  }

  if (projectId && clientEmail && privateKey) {
    return { projectId, clientEmail, privateKey };
  }

  return null;
};

/**
 * Initializes Firebase Admin SDK if credentials are provided.
 * Never crashes the server if Firebase is not configured yet.
 */
export const initializeFirebase = () => {
  if (firestoreInstance) {
    return firestoreInstance;
  }

  const credentials = getFirebaseCredentials();
  if (!credentials) {
    isConfigured = false;
    logger.info('Firebase is not configured. Running in local/no-database mode.');
    return null;
  }

  isConfigured = true;

  try {
    const app =
      getApps().length > 0
        ? getApps()[0]
        : initializeApp({
            credential: cert(credentials),
          });

    firestoreInstance = getFirestore(app);
    initializationError = null;
    logger.info(`Firebase Admin SDK initialized for project: ${credentials.projectId}`);
    return firestoreInstance;
  } catch (error) {
    initializationError = error.message || 'Failed to initialize Firebase Admin SDK.';
    firestoreInstance = null;
    logger.error('Firebase initialization failed:', initializationError);
    return null;
  }
};

/**
 * Verifies actual Firestore connectivity rather than assuming env vars mean connected.
 * Uses a short timeout so health checks never hang.
 */
export const getFirebaseStatus = async () => {
  if (!isConfigured) {
    return initializationError ? 'configuration_error' : 'not_configured';
  }

  if (!firestoreInstance) {
    return 'unavailable';
  }

  try {
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Firestore health check timed out')), 2500)
    );
    await Promise.race([firestoreInstance.listCollections(), timeoutPromise]);
    return 'connected';
  } catch (error) {
    logger.warn('Firestore connectivity check failed:', error.message);
    return 'unavailable';
  }
};

export const getDb = () => firestoreInstance;
