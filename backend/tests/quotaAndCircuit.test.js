import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createQuotaManager } from '../src/services/apiEngine/quotaManager.js';
import { createCircuitBreaker } from '../src/services/apiEngine/circuitBreaker.js';
import { CIRCUIT_STATES, FEATURES } from '../src/services/apiEngine/constants.js';

describe('Quota Manager & Circuit Breaker', () => {
  it('tracks usage, triggers 80%/90%/100% thresholds, and persists via Firestore transaction', async () => {
    let txCalls = 0;
    const storedDocs = new Map();

    const mockDb = {
      collection: (col) => ({
        doc: (id) => ({
          _key: `${col}/${id}`,
        }),
      }),
      runTransaction: async (fn) => {
        txCalls += 1;
        const tx = {
          get: async (ref) => ({
            exists: storedDocs.has(ref._key),
            data: () => storedDocs.get(ref._key),
          }),
          set: (ref, data) => {
            storedDocs.set(ref._key, data);
          },
        };
        await fn(tx);
      },
    };

    const quota = createQuotaManager({ dbProvider: () => mockDb });
    quota.registerProvider('railcore', { perMinute: 20, perDay: 20, perMonth: 10 });

    for (let i = 0; i < 8; i += 1) {
      await quota.recordSuccess('railcore', { feature: FEATURES.TRAIN_SCHEDULE, endpoint: '/v1/trains/12951/schedule' });
    }
    let usage = quota.getUsage('railcore');
    assert.equal(usage.usedQuota, 8);
    assert.equal(usage.remainingQuota, 2);
    assert.equal(usage.warning80, true);
    assert.equal(usage.warning90, false);
    assert.equal(usage.exhausted, false);

    await quota.recordSuccess('railcore', { feature: FEATURES.TRAIN_SCHEDULE });
    usage = quota.getUsage('railcore');
    assert.equal(usage.warning90, true);

    await quota.recordSuccess('railcore', { feature: FEATURES.TRAIN_SCHEDULE });
    usage = quota.getUsage('railcore');
    assert.equal(usage.exhausted, true);
    assert.equal(quota.canMakeRequest('railcore').allowed, false);
    assert.equal(txCalls, 10);
    assert.ok(storedDocs.has('api_usage/railcore'));
  });

  it('respects provider billing rules on failed requests and 429 Retry-After', async () => {
    let currentTime = 1_000_000;
    const quota = createQuotaManager({ dbProvider: () => null, now: () => currentTime });
    quota.registerProvider('railradar', { perMonth: 100 });
    quota.registerProvider('railcore', { perMonth: 100 });

    // RailRadar bills 429 against monthly quota
    await quota.recordFailure(
      'railradar',
      { statusCode: 429, retryAfterSeconds: 30 },
      { billingRules: { countFailedRequests: false, count429AsQuota: true } }
    );
    assert.equal(quota.getUsage('railradar').usedQuota, 1);
    assert.equal(quota.canMakeRequest('railradar').reason, 'rate_limit_cooldown');

    // After 31 seconds, cooldown expires
    currentTime += 31_000;
    assert.equal(quota.canMakeRequest('railradar').allowed, true);

    // RailCore does NOT bill failed requests
    await quota.recordFailure(
      'railcore',
      { statusCode: 500 },
      { billingRules: { countFailedRequests: false, count429AsQuota: false } }
    );
    assert.equal(quota.getUsage('railcore').usedQuota, 0);
  });

  it('transitions Circuit Breaker CLOSED -> OPEN -> HALF_OPEN -> CLOSED', () => {
    let nowMs = 10_000;
    const cb = createCircuitBreaker({ failureThreshold: 2, cooldownMs: 5000, now: () => nowMs });

    assert.equal(cb.getState('railway_engine'), CIRCUIT_STATES.CLOSED);
    cb.recordFailure('railway_engine');
    assert.equal(cb.getState('railway_engine'), CIRCUIT_STATES.CLOSED);
    cb.recordFailure('railway_engine');
    assert.equal(cb.getState('railway_engine'), CIRCUIT_STATES.OPEN);
    assert.equal(cb.canRequest('railway_engine'), false);

    nowMs += 5000;
    assert.equal(cb.getState('railway_engine'), CIRCUIT_STATES.HALF_OPEN);
    assert.equal(cb.canRequest('railway_engine'), true);
    // Second concurrent probe while HALF_OPEN is blocked
    assert.equal(cb.canRequest('railway_engine'), false);

    cb.recordSuccess('railway_engine');
    assert.equal(cb.getState('railway_engine'), CIRCUIT_STATES.CLOSED);
  });

  it('dynamically updates RailRadar limits from live quota headers while keeping conservative defaults', async () => {
    const quota = createQuotaManager({ dbProvider: () => null });
    quota.registerProvider('railradar', { perMinute: 10, perMonth: 100 });

    assert.equal(quota.getUsage('railradar').limits.perMonth, 100);
    assert.equal(quota.getUsage('railradar').limits.perMinute, 10);

    await quota.recordSuccess('railradar', {
      feature: FEATURES.STATION_SEARCH,
      endpoint: '/v1/lookup/search/stations',
      quotaHeaders: {
        limitMonth: 500,
        limitMinute: 30,
        remainingMonth: 499,
        remainingMinute: 29,
      },
    });

    const updated = quota.getUsage('railradar');
    assert.equal(updated.limits.perMonth, 500);
    assert.equal(updated.limits.perMinute, 30);
    assert.equal(updated.remainingQuota, 499);
  });
});
