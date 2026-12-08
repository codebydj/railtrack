import { FieldValue } from 'firebase-admin/firestore';
import { getDb } from '../../config/firebase.js';
import { DEFAULT_FEATURE_PRIORITIES } from './constants.js';
import { logger } from '../../utils/logger.js';

/**
 * Syncs safe provider metadata (NO API keys or secrets) to Firestore collections:
 * - api_providers
 * - app_settings
 */
export const syncEngineMetadataToFirestore = async ({
  providers = [],
  priorities = DEFAULT_FEATURE_PRIORITIES,
  dbProvider = getDb,
} = {}) => {
  const db = dbProvider();
  if (!db) {
    return { synced: false, reason: 'firestore_not_available' };
  }

  try {
    const batch = db.batch();

    for (const provider of providers) {
      const capabilities = provider.getCapabilities();
      const supportedFeatures = Object.entries(capabilities)
        .filter(([, meta]) => meta.supported)
        .map(([feature]) => feature);

      const docRef = db.collection('api_providers').doc(provider.id);
      batch.set(
        docRef,
        {
          providerId: provider.id,
          name: provider.name,
          plan: provider.plan,
          enabled: true,
          configured: provider.isConfigured(),
          supportedFeatures,
          quotaLimits: provider.billingRules?.limits || {},
          updatedAt: FieldValue.serverTimestamp(),
        },
        { merge: true }
      );
    }

    const settingsRef = db.collection('app_settings').doc('api_engine');
    batch.set(
      settingsRef,
      {
        featurePriorities: priorities,
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true }
    );

    await batch.commit();
    return { synced: true };
  } catch (error) {
    logger.warn('Failed to sync API engine metadata to Firestore:', error.message);
    return { synced: false, reason: error.message };
  }
};
