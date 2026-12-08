import { FieldValue } from 'firebase-admin/firestore';
import { getDb } from '../../config/firebase.js';
import { DEFAULT_CACHE_POLICY } from './constants.js';
import { logger } from '../../utils/logger.js';

export const buildCacheKey = (feature, params = {}) => {
  const relevantKeys = [
    'trainNumber',
    'stationCode',
    'pnr',
    'query',
    'date',
    'from',
    'to',
    'classCode',
    'quota',
    'hours',
  ];

  const normalizedParts = relevantKeys
    .filter((k) => params[k] !== undefined && params[k] !== null && params[k] !== '')
    .map((k) => `${k}=${String(params[k]).trim().toUpperCase()}`);

  return `${feature}:${normalizedParts.join('|') || 'default'}`;
};

export const createMemoryCacheAdapter = () => {
  const map = new Map();
  return {
    get: async (key) => map.get(key) || null,
    set: async (key, entry) => {
      map.set(key, entry);
    },
    delete: async (key) => {
      map.delete(key);
    },
    keys: async () => Array.from(map.keys()),
    clear: async () => {
      map.clear();
    },
  };
};

export const createCacheManager = ({
  adapter = createMemoryCacheAdapter(),
  dbProvider = getDb,
  persistSharedToFirestore = false,
  now = () => Date.now(),
  policies = DEFAULT_CACHE_POLICY,
} = {}) => {
  const getPolicy = (feature) =>
    policies[feature] || { ttlMs: 60 * 1000, sharedCache: true, allowStaleFallback: false };

  const get = async (feature, params = {}) => {
    const policy = getPolicy(feature);
    if (!policy.sharedCache) {
      return { hit: false, stale: false, entry: null };
    }

    const key = buildCacheKey(feature, params);
    let entry = await adapter.get(key);

    if (!entry && persistSharedToFirestore) {
      const db = dbProvider();
      if (db) {
        try {
          const snap = await db.collection('api_cache').doc(encodeURIComponent(key)).get();
          if (snap.exists) {
            entry = snap.data();
            await adapter.set(key, entry);
          }
        } catch (err) {
          logger.warn(`Firestore cache read failed for ${key}:`, err.message);
        }
      }
    }

    if (!entry) {
      return { hit: false, stale: false, entry: null };
    }

    const ageMs = now() - entry.cachedAtMs;
    const isExpired = ageMs > entry.ttlMs;

    if (!isExpired) {
      return {
        hit: true,
        stale: false,
        ageSeconds: Math.round(ageMs / 1000),
        entry,
      };
    }

    return {
      hit: false,
      stale: Boolean(policy.allowStaleFallback),
      ageSeconds: Math.round(ageMs / 1000),
      entry: policy.allowStaleFallback ? entry : null,
    };
  };

  const set = async (feature, params = {}, payload = {}, providerTerms = {}) => {
    const policy = getPolicy(feature);
    if (!policy.sharedCache || providerTerms.allowSharedCache === false) {
      return false;
    }

    const key = buildCacheKey(feature, params);
    const entry = {
      key,
      feature,
      provider: payload.provider,
      data: payload.data,
      sourceTimestamp: payload.sourceTimestamp ?? null,
      confidence: payload.confidence ?? null,
      isEstimatedPosition: Boolean(payload.isEstimatedPosition),
      hasVerifiedGps: Boolean(payload.hasVerifiedGps),
      fetchedAt: new Date(now()).toISOString(),
      cachedAtMs: now(),
      ttlMs: policy.ttlMs,
    };

    await adapter.set(key, entry);

    if (persistSharedToFirestore) {
      const db = dbProvider();
      if (db) {
        try {
          await db
            .collection('api_cache')
            .doc(encodeURIComponent(key))
            .set({
              ...entry,
              updatedAt: FieldValue.serverTimestamp(),
            });
        } catch (err) {
          logger.warn(`Firestore cache write failed for ${key}:`, err.message);
        }
      }
    }

    return true;
  };

  const invalidate = async (feature, params = {}) => {
    const key = buildCacheKey(feature, params);
    await adapter.delete(key);
  };

  const invalidateByFeature = async (feature) => {
    const allKeys = await adapter.keys();
    await Promise.all(
      allKeys.filter((k) => k.startsWith(`${feature}:`)).map((k) => adapter.delete(k))
    );
  };

  const clear = async () => {
    await adapter.clear();
  };

  return {
    getPolicy,
    get,
    set,
    invalidate,
    invalidateByFeature,
    clear,
  };
};
