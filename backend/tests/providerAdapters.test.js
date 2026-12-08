import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createRailwayEngineAdapter } from '../src/providers/railwayEngine/index.js';
import { createRailCoreAdapter } from '../src/providers/railCore/index.js';
import { createRailRadarAdapter } from '../src/providers/railRadar/index.js';
import { FEATURES } from '../src/services/apiEngine/constants.js';

const makeTransport = (handler) => ({
  request: async (config) => handler(config),
});

describe('Provider Adapters', () => {
  it('Railway Engine: handles valid response and normalizes fields', async () => {
    const adapter = createRailwayEngineAdapter({
      apiKey: 'test-engine-key',
      transport: makeTransport(async (cfg) => {
        assert.equal(cfg.headers['x-api-key'], 'test-engine-key');
        assert.equal(cfg.url, '/v1/train/12951/status');
        return {
          status: 200,
          headers: { 'x-ratelimit-remaining': '59' },
          data: {
            trainNumber: '12951',
            currentStation: 'KOTA',
            delayMinutes: 5,
            updatedAt: '2026-12-08T10:00:00Z',
          },
        };
      }),
    });

    const res = await adapter.execute(FEATURES.LIVE_TRAIN_STATUS, { trainNumber: '12951' });
    assert.equal(res.provider.id, 'railway_engine');
    assert.equal(res.normalized.currentStation, 'KOTA');
    assert.equal(res.sourceTimestamp, '2026-12-08T10:00:00Z');
    assert.equal(res.quotaHeaders.remainingMinute, 59);
  });

  it('RailCore: handles valid response with X-RailCore-Key and credit headers', async () => {
    const adapter = createRailCoreAdapter({
      apiKey: 'test-railcore-key',
      transport: makeTransport(async (cfg) => {
        assert.equal(cfg.headers['X-RailCore-Key'], 'test-railcore-key');
        assert.equal(cfg.url, '/v1/trains/12951/schedule');
        return {
          status: 200,
          headers: {
            'x-railcore-credits-cost': '1',
            'x-railcore-credits-remaining': '499',
          },
          data: { data: { trainNumber: '12951', stops: [] } },
        };
      }),
    });

    const res = await adapter.execute(FEATURES.TRAIN_SCHEDULE, { trainNumber: '12951' });
    assert.equal(res.provider.id, 'railcore');
    assert.equal(res.quotaHeaders.remainingMonth, 499);
  });

  it('RailRadar: handles valid response with Bearer token and rate limit headers', async () => {
    const adapter = createRailRadarAdapter({
      apiKey: 'rg_test_key',
      transport: makeTransport(async (cfg) => {
        assert.equal(cfg.headers.Authorization, 'Bearer rg_test_key');
        assert.equal(cfg.url, '/v1/lookup/search/stations');
        return {
          status: 200,
          headers: {
            'x-ratelimit-remaining-month': '99',
            'x-ratelimit-remaining-min': '9',
          },
          data: { stations: [{ code: 'NDLS', name: 'New Delhi' }] },
        };
      }),
    });

    const res = await adapter.execute(FEATURES.STATION_SEARCH, { query: 'NDLS' });
    assert.equal(res.provider.id, 'railradar');
    assert.equal(res.quotaHeaders.remainingMonth, 99);
    assert.equal(res.quotaHeaders.remainingMinute, 9);
  });

  it('throws MISSING_CREDENTIALS when API key is absent', async () => {
    const adapter = createRailwayEngineAdapter({ apiKey: '' });
    await assert.rejects(
      () => adapter.execute(FEATURES.LIVE_TRAIN_STATUS, { trainNumber: '12951' }),
      (err) => err.code === 'MISSING_CREDENTIALS' && err.authError === true
    );
  });

  it('classifies invalid/empty response payload', async () => {
    const adapter = createRailwayEngineAdapter({
      apiKey: 'k',
      transport: makeTransport(async () => ({ status: 200, data: 'not-json-string' })),
    });
    await assert.rejects(
      () => adapter.execute(FEATURES.LIVE_TRAIN_STATUS, { trainNumber: '12951' }),
      (err) => err.code === 'INVALID_PAYLOAD' && err.fallbackEligible === true
    );
  });

  it('classifies malformed JSON SyntaxError', async () => {
    const adapter = createRailRadarAdapter({
      apiKey: 'k',
      transport: makeTransport(async () => {
        throw new SyntaxError('Unexpected token < in JSON');
      }),
    });
    await assert.rejects(
      () => adapter.execute(FEATURES.PNR_STATUS, { pnr: '1234567890' }),
      (err) => err.code === 'MALFORMED_RESPONSE' && err.fallbackEligible === true
    );
  });

  it('classifies timeout errors as retryable and fallback-eligible', async () => {
    const adapter = createRailCoreAdapter({
      apiKey: 'k',
      transport: makeTransport(async () => {
        const e = new Error('timeout of 8000ms exceeded');
        e.code = 'ECONNABORTED';
        throw e;
      }),
    });
    await assert.rejects(
      () => adapter.execute(FEATURES.TRAIN_ROUTE, { trainNumber: '12951' }),
      (err) => err.code === 'TIMEOUT' && err.isTimeout === true && err.retryable === true
    );
  });

  it('classifies HTTP 401, 403, 429 (with Retry-After), and 5xx accurately', async () => {
    const cases = [
      { status: 401, expectedCode: 'UNAUTHORIZED', authError: true, retryable: false },
      { status: 403, expectedCode: 'PLAN_RESTRICTED', planRestricted: true, retryable: false },
      { status: 429, expectedCode: 'RATE_LIMITED', retryAfterSeconds: 45, retryable: false },
      { status: 503, expectedCode: 'UPSTREAM_5XX', retryable: true },
    ];

    for (const c of cases) {
      const adapter = createRailwayEngineAdapter({
        apiKey: 'k',
        transport: makeTransport(async () => {
          const err = new Error(`HTTP ${c.status}`);
          err.response = {
            status: c.status,
            headers: c.status === 429 ? { 'retry-after': '45' } : {},
          };
          throw err;
        }),
      });

      await assert.rejects(
        () => adapter.execute(FEATURES.LIVE_TRAIN_STATUS, { trainNumber: '12951' }),
        (err) => {
          assert.equal(err.code, c.expectedCode);
          assert.equal(err.retryable, c.retryable);
          if (c.authError) assert.equal(err.authError, true);
          if (c.planRestricted) assert.equal(err.planRestricted, true);
          if (c.retryAfterSeconds) assert.equal(err.retryAfterSeconds, c.retryAfterSeconds);
          return true;
        }
      );
    }
  });
});
