import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createApiEngine } from '../src/services/apiEngine/index.js';
import { FEATURES, FRESHNESS } from '../src/services/apiEngine/constants.js';
import { ProviderError } from '../src/providers/shared/httpClient.js';

const makeAdapter = (id, executeFn) => ({
  id,
  name: id,
  plan: 'free',
  billingRules: { countFailedRequests: false, count429AsQuota: false, limits: { perMonth: 100 } },
  cachingTerms: { allowSharedCache: true, allowStaleFallback: true },
  isConfigured: () => true,
  supportsFeature: () => true,
  getCapabilities: () => ({}),
  execute: executeFn,
});

describe('Failover Manager', () => {
  it('falls back from primary failure to secondary success without duplicate retries', async () => {
    let p1Calls = 0;
    let p2Calls = 0;

    const p1 = makeAdapter('railway_engine', async () => {
      p1Calls += 1;
      throw new ProviderError('Upstream 503', { providerId: 'railway_engine', statusCode: 503, retryable: true });
    });
    const p2 = makeAdapter('railradar', async () => {
      p2Calls += 1;
      return {
        provider: { id: 'railradar', name: 'RailRadar' },
        endpoint: '/v1/trains/12951/live',
        statusCode: 200,
        quotaHeaders: {},
        normalized: { trainNumber: '12951', delayMinutes: 2 },
        sourceTimestamp: '2026-12-08T12:00:00Z',
        confidence: 'MEDIUM',
      };
    });
    const p3 = makeAdapter('railcore', async () => {
      throw new Error('Should not be reached');
    });

    const engine = createApiEngine({
      providers: [p1, p2, p3],
      dbProvider: () => null,
      maxTransientRetries: 0,
    });

    const res = await engine.execute(FEATURES.LIVE_TRAIN_STATUS, { trainNumber: '12951' });
    assert.equal(p1Calls, 1);
    assert.equal(p2Calls, 1);
    assert.equal(res.success, true);
    assert.equal(res.provider.id, 'railradar');
    assert.equal(res.freshness.status, FRESHNESS.LIVE);
  });

  it('falls back through primary and secondary to tertiary success', async () => {
    const p1 = makeAdapter('railway_engine', async () => {
      throw new ProviderError('429', { providerId: 'railway_engine', statusCode: 429, code: 'RATE_LIMITED' });
    });
    const p2 = makeAdapter('railradar', async () => {
      throw new ProviderError('402', { providerId: 'railradar', statusCode: 402, quotaExhausted: true });
    });
    const p3 = makeAdapter('railcore', async () => ({
      provider: { id: 'railcore', name: 'RailCore' },
      endpoint: '/v1/trains/12951/live',
      statusCode: 200,
      quotaHeaders: {},
      normalized: { trainNumber: '12951' },
    }));

    const engine = createApiEngine({ providers: [p1, p2, p3], dbProvider: () => null });
    const res = await engine.execute(FEATURES.LIVE_TRAIN_STATUS, { trainNumber: '12951' });
    assert.equal(res.provider.id, 'railcore');
  });

  it('does NOT trigger fallback on non-retryable 404 input error', async () => {
    let p2Called = false;
    const p1 = makeAdapter('railway_engine', async () => {
      throw new ProviderError('Train not found', {
        providerId: 'railway_engine',
        statusCode: 404,
        code: 'NOT_FOUND',
        isInputError: true,
      });
    });
    const p2 = makeAdapter('railradar', async () => {
      p2Called = true;
      return {};
    });

    const engine = createApiEngine({ providers: [p1, p2], dbProvider: () => null });
    await assert.rejects(
      () => engine.execute(FEATURES.LIVE_TRAIN_STATUS, { trainNumber: '00000' }),
      (err) => err.statusCode === 404 && err.isInputError === true
    );
    assert.equal(p2Called, false);
  });

  it('throws ALL_PROVIDERS_FAILED when all eligible providers fail', async () => {
    const fail = (id) =>
      makeAdapter(id, async () => {
        throw new ProviderError(`${id} down`, { providerId: id, statusCode: 502, retryable: true });
      });

    const engine = createApiEngine({
      providers: [fail('railway_engine'), fail('railradar'), fail('railcore')],
      dbProvider: () => null,
    });

    await assert.rejects(
      () => engine.execute(FEATURES.LIVE_TRAIN_STATUS, { trainNumber: '12951' }),
      (err) => err.code === 'ALL_PROVIDERS_FAILED' && err.attempts.length === 3
    );
  });
});
