import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { buildCacheKey, createCacheManager } from '../src/services/apiEngine/cacheManager.js';
import { createApiEngine } from '../src/services/apiEngine/index.js';
import { FEATURES, FRESHNESS } from '../src/services/apiEngine/constants.js';
import { ProviderError } from '../src/providers/shared/httpClient.js';

describe('Cache Manager & Deduplication', () => {
  it('separates cache keys cleanly by feature and parameters', () => {
    const k1 = buildCacheKey(FEATURES.SEAT_AVAILABILITY, {
      trainNumber: '12951',
      from: 'MMCT',
      to: 'NDLS',
      date: '2026-12-20',
      classCode: '3A',
      quota: 'GN',
    });
    const k2 = buildCacheKey(FEATURES.SEAT_AVAILABILITY, {
      trainNumber: '12951',
      from: 'MMCT',
      to: 'NDLS',
      date: '2026-12-21',
      classCode: '3A',
      quota: 'GN',
    });
    assert.notEqual(k1, k2);
  });

  it('handles cache hit, expiry, and stale fallback honestly (never labels cached as LIVE)', async () => {
    let nowMs = 1_000_000;
    let shouldFail = false;

    const p1 = {
      id: 'railway_engine',
      name: 'Railway Engine',
      plan: 'free',
      billingRules: { limits: { perMonth: 100 } },
      cachingTerms: { allowSharedCache: true, allowStaleFallback: true },
      isConfigured: () => true,
      supportsFeature: () => true,
      getCapabilities: () => ({}),
      execute: async () => {
        if (shouldFail) {
          throw new ProviderError('Down', { providerId: 'railway_engine', statusCode: 503, retryable: true });
        }
        return {
          provider: { id: 'railway_engine', name: 'Railway Engine' },
          endpoint: '/v1/train/12951/status',
          statusCode: 200,
          quotaHeaders: {},
          normalized: { delayMinutes: 4 },
          sourceTimestamp: '2026-12-08T10:00:00Z',
        };
      },
    };

    const cacheManager = createCacheManager({ now: () => nowMs });
    const engine = createApiEngine({ providers: [p1], cacheManager, dbProvider: () => null, now: () => nowMs });

    // Miss -> LIVE
    const first = await engine.execute(FEATURES.LIVE_TRAIN_STATUS, { trainNumber: '12951' });
    assert.equal(first.cache.hit, false);
    assert.equal(first.freshness.status, FRESHNESS.LIVE);

    // Hit within TTL -> RECENT (never LIVE)
    nowMs += 10_000;
    const second = await engine.execute(FEATURES.LIVE_TRAIN_STATUS, { trainNumber: '12951' });
    assert.equal(second.cache.hit, true);
    assert.equal(second.cache.stale, false);
    assert.equal(second.freshness.status, FRESHNESS.RECENT);

    // Expired & provider fails -> STALE fallback
    nowMs += 120_000;
    shouldFail = true;
    const third = await engine.execute(FEATURES.LIVE_TRAIN_STATUS, { trainNumber: '12951' });
    assert.equal(third.cache.hit, true);
    assert.equal(third.cache.stale, true);
    assert.equal(third.freshness.status, FRESHNESS.STALE);
  });

  it('never stores PNR status in shared cache', async () => {
    const cache = createCacheManager();
    const stored = await cache.set(
      FEATURES.PNR_STATUS,
      { pnr: '1234567890' },
      { provider: { id: 'railway_engine', name: 'Railway Engine' }, data: { pnr: '1234567890' } }
    );
    assert.equal(stored, false);
    const lookup = await cache.get(FEATURES.PNR_STATUS, { pnr: '1234567890' });
    assert.equal(lookup.hit, false);
  });

  it('deduplicates concurrent identical requests into a single upstream call', async () => {
    let upstreamCalls = 0;
    const p1 = {
      id: 'railway_engine',
      name: 'Railway Engine',
      plan: 'free',
      billingRules: { limits: { perMonth: 100 } },
      cachingTerms: { allowSharedCache: true },
      isConfigured: () => true,
      supportsFeature: () => true,
      getCapabilities: () => ({}),
      execute: async () => {
        upstreamCalls += 1;
        await new Promise((r) => setTimeout(r, 30));
        return {
          provider: { id: 'railway_engine', name: 'Railway Engine' },
          endpoint: '/v1/train/12951/status',
          statusCode: 200,
          quotaHeaders: {},
          normalized: { trainNumber: '12951' },
        };
      },
    };

    const engine = createApiEngine({ providers: [p1], dbProvider: () => null });
    const [a, b, c] = await Promise.all([
      engine.execute(FEATURES.LIVE_TRAIN_STATUS, { trainNumber: '12951' }),
      engine.execute(FEATURES.LIVE_TRAIN_STATUS, { trainNumber: '12951' }),
      engine.execute(FEATURES.LIVE_TRAIN_STATUS, { trainNumber: '12951' }),
    ]);

    assert.equal(upstreamCalls, 1);
    assert.equal(a.data.trainNumber, '12951');
    assert.equal(b.data.trainNumber, '12951');
    assert.equal(c.data.trainNumber, '12951');
  });
});
