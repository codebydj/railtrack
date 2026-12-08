import { createRailwayEngineAdapter } from '../../providers/railwayEngine/index.js';
import { createRailCoreAdapter } from '../../providers/railCore/index.js';
import { createRailRadarAdapter } from '../../providers/railRadar/index.js';
import { DEFAULT_FEATURE_PRIORITIES } from './constants.js';
import { createCircuitBreaker } from './circuitBreaker.js';
import { createHealthMonitor } from './healthMonitor.js';
import { createQuotaManager } from './quotaManager.js';
import { createCacheManager } from './cacheManager.js';
import { createRequestDeduplicator } from './requestDeduplicator.js';
import { createProviderSelector } from './providerSelector.js';
import { createFailoverManager } from './failoverManager.js';

export const createApiEngine = (options = {}) => {
  const providers = options.providers || [
    createRailwayEngineAdapter(options.railwayEngine),
    createRailCoreAdapter(options.railCore),
    createRailRadarAdapter(options.railRadar),
  ];

  const circuitBreaker = options.circuitBreaker || createCircuitBreaker(options.circuitBreakerConfig);
  const healthMonitor =
    options.healthMonitor ||
    createHealthMonitor({
      circuitBreaker,
      dbProvider: options.dbProvider,
    });
  const quotaManager =
    options.quotaManager ||
    createQuotaManager({
      dbProvider: options.dbProvider,
      now: options.now,
    });

  for (const provider of providers) {
    quotaManager.registerProvider(provider.id, provider.billingRules?.limits || {});
  }

  const cacheManager =
    options.cacheManager ||
    createCacheManager({
      dbProvider: options.dbProvider,
      persistSharedToFirestore: options.persistSharedToFirestore ?? false,
      now: options.now,
    });

  const deduplicator = options.deduplicator || createRequestDeduplicator();

  const priorities = options.priorities || DEFAULT_FEATURE_PRIORITIES;

  const providerSelector = createProviderSelector({
    providers,
    priorities,
    quotaManager,
    circuitBreaker,
    healthMonitor,
    enabledOverrides: options.enabledOverrides,
  });

  const failoverManager = createFailoverManager({
    providerSelector,
    quotaManager,
    healthMonitor,
    cacheManager,
    deduplicator,
    maxTransientRetries: options.maxTransientRetries ?? 0,
  });

  const getProvidersSummary = () =>
    providers.map((p) => {
      const capabilities = p.getCapabilities();
      const supportedFeatures = Object.entries(capabilities)
        .filter(([, meta]) => meta.supported)
        .map(([feature]) => feature);

      return {
        id: p.id,
        name: p.name,
        plan: p.plan,
        configured: p.isConfigured(),
        supportedFeatures,
        limits: p.billingRules?.limits || {},
      };
    });

  const getCapabilitiesMatrix = () => {
    const matrix = {};
    for (const provider of providers) {
      matrix[provider.id] = {
        name: provider.name,
        configured: provider.isConfigured(),
        features: provider.getCapabilities(),
      };
    }
    return {
      priorities,
      providers: matrix,
    };
  };

  return {
    providers,
    priorities,
    circuitBreaker,
    healthMonitor,
    quotaManager,
    cacheManager,
    deduplicator,
    providerSelector,
    failoverManager,
    execute: failoverManager.execute,
    getProvidersSummary,
    getCapabilitiesMatrix,
  };
};

let defaultEngine = null;

export const getApiEngine = () => {
  if (!defaultEngine) {
    defaultEngine = createApiEngine();
  }
  return defaultEngine;
};
