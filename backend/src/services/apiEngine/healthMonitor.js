import { FieldValue } from 'firebase-admin/firestore';
import { getDb } from '../../config/firebase.js';
import { logger } from '../../utils/logger.js';

export const createHealthMonitor = ({ circuitBreaker, dbProvider = getDb } = {}) => {
  const stats = new Map();

  const ensureProvider = (providerId) => {
    if (!stats.has(providerId)) {
      stats.set(providerId, {
        providerId,
        totalRequests: 0,
        successCount: 0,
        failureCount: 0,
        consecutiveFailures: 0,
        totalResponseTimeMs: 0,
        avgResponseTimeMs: 0,
        lastSuccessAt: null,
        lastFailureAt: null,
        lastStatusCode: null,
        lastErrorCode: null,
        authRequiresAttention: false,
        disabledEndpoints: new Set(),
      });
    }
    return stats.get(providerId);
  };

  const persistHealth = async (providerId) => {
    const db = dbProvider();
    if (!db) return;

    const snapshot = getProviderHealth(providerId);
    try {
      await db
        .collection('api_health')
        .doc(providerId)
        .set(
          {
            ...snapshot,
            updatedAt: FieldValue.serverTimestamp(),
          },
          { merge: true }
        );
    } catch (err) {
      logger.warn(`Failed to persist api_health for ${providerId}:`, err.message);
    }
  };

  const recordSuccess = (providerId, { durationMs = 0, statusCode = 200 } = {}) => {
    const entry = ensureProvider(providerId);
    entry.totalRequests += 1;
    entry.successCount += 1;
    entry.consecutiveFailures = 0;
    entry.totalResponseTimeMs += durationMs;
    entry.avgResponseTimeMs = Math.round(entry.totalResponseTimeMs / entry.totalRequests);
    entry.lastSuccessAt = new Date().toISOString();
    entry.lastStatusCode = statusCode;
    entry.lastErrorCode = null;
    entry.authRequiresAttention = false;

    circuitBreaker?.recordSuccess(providerId);
    void persistHealth(providerId);
  };

  const recordFailure = (providerId, error, { durationMs = 0 } = {}) => {
    const entry = ensureProvider(providerId);
    entry.totalRequests += 1;
    entry.failureCount += 1;
    entry.consecutiveFailures += 1;
    entry.totalResponseTimeMs += durationMs;
    entry.avgResponseTimeMs = Math.round(entry.totalResponseTimeMs / entry.totalRequests);
    entry.lastFailureAt = new Date().toISOString();
    entry.lastStatusCode = error?.statusCode || null;
    entry.lastErrorCode = error?.code || 'ERROR';

    if (error?.authError) {
      entry.authRequiresAttention = true;
    }

    if (error?.planRestricted && error?.feature) {
      entry.disabledEndpoints.add(error.feature);
    }

    // Do not trip circuit breaker on 400/404 input errors
    if (!error?.isInputError) {
      circuitBreaker?.recordFailure(providerId, {
        tripImmediately: Boolean(error?.authError),
      });
    }

    void persistHealth(providerId);
  };

  const requiresAuthAttention = (providerId) => ensureProvider(providerId).authRequiresAttention;

  const isEndpointRestricted = (providerId, feature) =>
    ensureProvider(providerId).disabledEndpoints.has(feature);

  const getProviderHealth = (providerId) => {
    const entry = ensureProvider(providerId);
    const total = entry.totalRequests;
    const successRate = total > 0 ? Number(((entry.successCount / total) * 100).toFixed(2)) : null;
    const failureRate = total > 0 ? Number(((entry.failureCount / total) * 100).toFixed(2)) : null;
    const circuit = circuitBreaker?.getSnapshot(providerId) || { state: 'CLOSED', consecutiveFailures: 0 };

    return {
      providerId: entry.providerId,
      totalRequests: entry.totalRequests,
      successCount: entry.successCount,
      failureCount: entry.failureCount,
      successRate,
      failureRate,
      avgResponseTimeMs: entry.avgResponseTimeMs,
      consecutiveFailures: entry.consecutiveFailures,
      lastSuccessAt: entry.lastSuccessAt,
      lastFailureAt: entry.lastFailureAt,
      lastStatusCode: entry.lastStatusCode,
      lastErrorCode: entry.lastErrorCode,
      authRequiresAttention: entry.authRequiresAttention,
      restrictedFeatures: Array.from(entry.disabledEndpoints),
      circuitBreaker: circuit,
    };
  };

  const getAllHealth = (providerIds = []) => {
    const ids = new Set([...providerIds, ...stats.keys()]);
    return Array.from(ids).map((id) => getProviderHealth(id));
  };

  const reset = (providerId) => {
    if (providerId) {
      stats.delete(providerId);
    } else {
      stats.clear();
    }
  };

  return {
    recordSuccess,
    recordFailure,
    requiresAuthAttention,
    isEndpointRestricted,
    getProviderHealth,
    getAllHealth,
    reset,
  };
};
