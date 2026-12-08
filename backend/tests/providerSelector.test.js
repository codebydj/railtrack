import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createProviderSelector } from '../src/services/apiEngine/providerSelector.js';
import { createCircuitBreaker } from '../src/services/apiEngine/circuitBreaker.js';
import { createHealthMonitor } from '../src/services/apiEngine/healthMonitor.js';
import { createQuotaManager } from '../src/services/apiEngine/quotaManager.js';
import { createRailwayEngineAdapter } from '../src/providers/railwayEngine/index.js';
import { createRailCoreAdapter } from '../src/providers/railCore/index.js';
import { createRailRadarAdapter } from '../src/providers/railRadar/index.js';
import { FEATURES } from '../src/services/apiEngine/constants.js';

const mockProvider = (id, { configured = true, supported = [] } = {}) => ({
  id,
  name: id,
  isConfigured: () => configured,
  supportsFeature: (f) => supported.includes(f),
});

describe('Provider Selector', () => {
  it('selects primary provider when available and skips unsupported features', () => {
    const p1 = mockProvider('railway_engine', { supported: [FEATURES.LIVE_TRAIN_STATUS] });
    const p2 = mockProvider('railradar', { supported: [FEATURES.LIVE_TRAIN_STATUS, FEATURES.SEAT_AVAILABILITY] });
    const p3 = mockProvider('railcore', { supported: [FEATURES.SEAT_AVAILABILITY] });

    const selector = createProviderSelector({ providers: [p1, p2, p3] });

    const live = selector.selectProvidersForFeature(FEATURES.LIVE_TRAIN_STATUS);
    assert.deepEqual(
      live.eligible.map((p) => p.id),
      ['railway_engine', 'railradar']
    );

    const seats = selector.selectProvidersForFeature(FEATURES.SEAT_AVAILABILITY);
    assert.deepEqual(
      seats.eligible.map((p) => p.id),
      ['railradar', 'railcore']
    );
    assert.ok(seats.skipped.some((s) => s.providerId === 'railway_engine' && s.reason === 'unsupported_feature'));
  });

  it('skips disabled, unconfigured, quota-exhausted, and open-circuit providers', async () => {
    const p1 = mockProvider('railway_engine', { supported: [FEATURES.TRAIN_SEARCH] });
    const p2 = mockProvider('railradar', { supported: [FEATURES.TRAIN_SEARCH], configured: false });
    const p3 = mockProvider('railcore', { supported: [FEATURES.TRAIN_SEARCH] });

    const circuitBreaker = createCircuitBreaker({ failureThreshold: 1 });
    const healthMonitor = createHealthMonitor({ circuitBreaker, dbProvider: () => null });
    const quotaManager = createQuotaManager({ dbProvider: () => null });

    circuitBreaker.recordFailure('railway_engine', { tripImmediately: true });
    quotaManager.registerProvider('railcore', { perMonth: 1 });
    await quotaManager.recordSuccess('railcore', { feature: FEATURES.TRAIN_SEARCH });

    const selector = createProviderSelector({
      providers: [p1, p2, p3],
      circuitBreaker,
      healthMonitor,
      quotaManager,
    });

    const result = selector.selectProvidersForFeature(FEATURES.TRAIN_SEARCH);
    assert.equal(result.eligible.length, 0);
    assert.deepEqual(result.skipped, [
      { providerId: 'railway_engine', reason: 'circuit_open' },
      { providerId: 'railradar', reason: 'missing_credentials' },
      { providerId: 'railcore', reason: 'monthly_quota_exhausted' },
    ]);
  });

  it('skips provider when disabled via enabledOverrides', () => {
    const p1 = mockProvider('railway_engine', { supported: [FEATURES.TRAIN_SEARCH] });
    const p2 = mockProvider('railradar', { supported: [FEATURES.TRAIN_SEARCH] });

    const selector = createProviderSelector({
      providers: [p1, p2],
      enabledOverrides: { railway_engine: false },
    });

    const result = selector.selectProvidersForFeature(FEATURES.TRAIN_SEARCH);
    assert.deepEqual(
      result.eligible.map((p) => p.id),
      ['railradar']
    );
    assert.ok(
      result.skipped.some((s) => s.providerId === 'railway_engine' && s.reason === 'disabled')
    );
  });

  it('skips railway_engine for station_search and routes to railradar -> railcore', () => {
    const engine = createRailwayEngineAdapter({ apiKey: 'k1' });
    const radar = createRailRadarAdapter({ apiKey: 'k2' });
    const core = createRailCoreAdapter({ apiKey: 'k3' });

    const selector = createProviderSelector({ providers: [engine, radar, core] });
    const result = selector.selectProvidersForFeature(FEATURES.STATION_SEARCH);

    assert.deepEqual(
      result.eligible.map((p) => p.id),
      ['railradar', 'railcore']
    );
    assert.ok(
      result.skipped.some(
        (s) => s.providerId === 'railway_engine' && s.reason === 'unsupported_feature'
      )
    );
  });
});
