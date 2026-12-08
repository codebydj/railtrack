import { FieldValue } from 'firebase-admin/firestore';
import { getDb } from '../../config/firebase.js';
import { logger } from '../../utils/logger.js';
import { QUOTA_THRESHOLDS } from './constants.js';

const getTimeBuckets = (date = new Date()) => {
  const iso = date.toISOString();
  return {
    minuteKey: iso.slice(0, 16), // YYYY-MM-DDTHH:mm
    dayKey: iso.slice(0, 10), // YYYY-MM-DD
    monthKey: iso.slice(0, 7), // YYYY-MM
  };
};

const getNextMonthResetIso = (date = new Date()) => {
  const next = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1, 0, 0, 0));
  return next.toISOString();
};

export const createQuotaManager = ({ dbProvider = getDb, now = () => Date.now() } = {}) => {
  const store = new Map();

  const createEmptyRecord = (providerId, limits = {}) => {
    const current = new Date(now());
    const buckets = getTimeBuckets(current);
    return {
      providerId,
      limits: {
        perMinute: limits.perMinute ?? null,
        perDay: limits.perDay ?? null,
        perMonth: limits.perMonth ?? null,
      },
      buckets,
      requestsPerMinute: 0,
      requestsPerDay: 0,
      requestsPerMonth: 0,
      usedQuota: 0,
      remainingQuota: limits.perMonth ?? null,
      resetDate: getNextMonthResetIso(current),
      lastSuccessfulRequest: null,
      lastFailedRequest: null,
      lastHttpStatus: null,
      lastFeature: null,
      lastEndpoint: null,
      lastResponseTimeMs: null,
      rateLimitBlockedUntil: null,
      exhausted: false,
      warning80: false,
      warning90: false,
    };
  };

  const rollBucketsIfNeeded = (record) => {
    const current = new Date(now());
    const nextBuckets = getTimeBuckets(current);

    if (record.buckets.minuteKey !== nextBuckets.minuteKey) {
      record.requestsPerMinute = 0;
    }
    if (record.buckets.dayKey !== nextBuckets.dayKey) {
      record.requestsPerDay = 0;
    }
    if (record.buckets.monthKey !== nextBuckets.monthKey) {
      record.requestsPerMonth = 0;
      record.usedQuota = 0;
      record.remainingQuota = record.limits.perMonth ?? null;
      record.exhausted = false;
      record.warning80 = false;
      record.warning90 = false;
      record.resetDate = getNextMonthResetIso(current);
    }

    record.buckets = nextBuckets;
    return record;
  };

  const evaluateThresholds = (record) => {
    const monthlyLimit = record.limits.perMonth;
    if (monthlyLimit && monthlyLimit > 0) {
      const ratio = record.usedQuota / monthlyLimit;
      record.warning80 = ratio >= QUOTA_THRESHOLDS.WARNING_80;
      record.warning90 = ratio >= QUOTA_THRESHOLDS.WARNING_90;
      record.exhausted = ratio >= QUOTA_THRESHOLDS.EXHAUSTED_100 || record.remainingQuota === 0;
    }
  };

  const registerProvider = (providerId, limits = {}) => {
    if (!store.has(providerId)) {
      store.set(providerId, createEmptyRecord(providerId, limits));
    } else {
      const record = store.get(providerId);
      record.limits = {
        perMinute: limits.perMinute ?? record.limits.perMinute,
        perDay: limits.perDay ?? record.limits.perDay,
        perMonth: limits.perMonth ?? record.limits.perMonth,
      };
      if (record.remainingQuota === null && record.limits.perMonth !== null) {
        record.remainingQuota = Math.max(0, record.limits.perMonth - record.usedQuota);
      }
    }
  };

  const persistWithTransaction = async (providerId, mutator) => {
    const db = dbProvider();
    if (!db) return;

    const docRef = db.collection('api_usage').doc(providerId);
    try {
      await db.runTransaction(async (tx) => {
        const snap = await tx.get(docRef);
        const existing = snap.exists ? snap.data() : null;
        const base = existing || store.get(providerId) || createEmptyRecord(providerId);
        const updated = mutator({ ...base });
        tx.set(
          docRef,
          {
            ...updated,
            updatedAt: FieldValue.serverTimestamp(),
          },
          { merge: true }
        );
      });
    } catch (err) {
      logger.warn(`Firestore transaction failed for api_usage/${providerId}:`, err.message);
    }
  };

  const canMakeRequest = (providerId) => {
    if (!store.has(providerId)) {
      return { allowed: true, reason: null };
    }

    const record = rollBucketsIfNeeded(store.get(providerId));

    if (record.rateLimitBlockedUntil && now() < record.rateLimitBlockedUntil) {
      return { allowed: false, reason: 'rate_limit_cooldown' };
    }

    if (record.exhausted) {
      return { allowed: false, reason: 'monthly_quota_exhausted' };
    }

    if (record.limits.perMinute !== null && record.requestsPerMinute >= record.limits.perMinute) {
      return { allowed: false, reason: 'minute_rate_limit_reached' };
    }

    if (record.limits.perDay !== null && record.requestsPerDay >= record.limits.perDay) {
      return { allowed: false, reason: 'daily_quota_reached' };
    }

    if (record.limits.perMonth !== null && record.usedQuota >= record.limits.perMonth) {
      record.exhausted = true;
      return { allowed: false, reason: 'monthly_quota_exhausted' };
    }

    return { allowed: true, reason: null };
  };

  const recordSuccess = async (
    providerId,
    { feature, endpoint, statusCode = 200, durationMs = 0, quotaHeaders = {}, limits = {} } = {}
  ) => {
    registerProvider(providerId, limits);
    const record = rollBucketsIfNeeded(store.get(providerId));

    const cost = quotaHeaders.creditsCost ?? 1;
    record.requestsPerMinute += 1;
    record.requestsPerDay += 1;
    record.requestsPerMonth += 1;
    record.usedQuota += cost;

    if (typeof quotaHeaders.limitMinute === 'number' && !Number.isNaN(quotaHeaders.limitMinute)) {
      record.limits.perMinute = quotaHeaders.limitMinute;
    }

    if (typeof quotaHeaders.limitMonth === 'number' && !Number.isNaN(quotaHeaders.limitMonth)) {
      record.limits.perMonth = quotaHeaders.limitMonth;
    }

    if (typeof quotaHeaders.remainingMonth === 'number' && !Number.isNaN(quotaHeaders.remainingMonth)) {
      record.remainingQuota = Math.max(0, quotaHeaders.remainingMonth);
    } else if (record.limits.perMonth !== null) {
      record.remainingQuota = Math.max(0, record.limits.perMonth - record.usedQuota);
    }

    record.lastSuccessfulRequest = new Date(now()).toISOString();
    record.lastHttpStatus = statusCode;
    record.lastFeature = feature || null;
    record.lastEndpoint = endpoint || null;
    record.lastResponseTimeMs = Math.round(durationMs);

    evaluateThresholds(record);

    await persistWithTransaction(providerId, () => ({ ...record }));
  };

  const recordFailure = async (
    providerId,
    error,
    { feature, endpoint = null, durationMs = 0, billingRules = {}, limits = {} } = {}
  ) => {
    registerProvider(providerId, limits);
    const record = rollBucketsIfNeeded(store.get(providerId));

    const is429 = error?.statusCode === 429;
    const shouldBill =
      (is429 && billingRules.count429AsQuota) ||
      (!is429 && billingRules.countFailedRequests);

    if (shouldBill) {
      record.requestsPerMonth += 1;
      record.usedQuota += 1;
      if (record.limits.perMonth !== null) {
        record.remainingQuota = Math.max(0, record.limits.perMonth - record.usedQuota);
      }
    }

    if (is429) {
      const retryAfterMs = (error.retryAfterSeconds ?? 60) * 1000;
      record.rateLimitBlockedUntil = now() + retryAfterMs;
    }

    if (error?.quotaExhausted) {
      record.exhausted = true;
      record.remainingQuota = 0;
    }

    record.lastFailedRequest = new Date(now()).toISOString();
    record.lastHttpStatus = error?.statusCode || null;
    record.lastFeature = feature || null;
    record.lastEndpoint = endpoint || null;
    record.lastResponseTimeMs = Math.round(durationMs);

    evaluateThresholds(record);

    await persistWithTransaction(providerId, () => ({ ...record }));
  };

  const getUsage = (providerId) => {
    if (!store.has(providerId)) return null;
    const record = rollBucketsIfNeeded(store.get(providerId));
    return {
      ...record,
      rateLimitBlockedUntil: record.rateLimitBlockedUntil
        ? new Date(record.rateLimitBlockedUntil).toISOString()
        : null,
    };
  };

  const getAllUsage = (providerIds = []) => {
    const ids = new Set([...providerIds, ...store.keys()]);
    return Array.from(ids)
      .map((id) => getUsage(id))
      .filter(Boolean);
  };

  const reset = (providerId) => {
    if (providerId) {
      store.delete(providerId);
    } else {
      store.clear();
    }
  };

  return {
    registerProvider,
    canMakeRequest,
    recordSuccess,
    recordFailure,
    getUsage,
    getAllUsage,
    reset,
  };
};
