import { env } from '../../config/env.js';
import { ProviderError } from '../shared/httpClient.js';
import { RAILWAY_ENGINE_CAPABILITIES } from './endpoints.js';
import { createRailwayEngineClient } from './client.js';
import { normalizeRailwayEngineResponse } from './normalizer.js';

export const createRailwayEngineAdapter = (overrides = {}) => {
  const config = {
    id: 'railway_engine',
    name: 'Railway Engine',
    baseUrl: overrides.baseUrl ?? env.providers.railwayEngine.baseUrl,
    apiKey: overrides.apiKey ?? env.providers.railwayEngine.apiKey,
    timeoutMs: overrides.timeoutMs ?? env.apiEngineTimeoutMs,
    plan: overrides.plan ?? 'free',
    billingRules: {
      countFailedRequests: false,
      count429AsQuota: false,
      limits: { perMinute: 60, perDay: null, perMonth: null },
    },
    cachingTerms: {
      allowSharedCache: true,
      allowStaleFallback: true,
    },
  };

  const client = createRailwayEngineClient({
    apiKey: config.apiKey,
    baseUrl: config.baseUrl,
    timeoutMs: config.timeoutMs,
    transport: overrides.transport || null,
  });

  const supportsFeature = (feature) => Boolean(RAILWAY_ENGINE_CAPABILITIES[feature]?.supported);

  const getCapabilities = () =>
    Object.fromEntries(
      Object.entries(RAILWAY_ENGINE_CAPABILITIES).map(([feature, cap]) => [
        feature,
        {
          supported: cap.supported,
          method: cap.method,
          planRequired: cap.planRequired,
          notes: cap.notes,
        },
      ])
    );

  const parseQuotaHeaders = (headers = {}) => ({
    remainingMinute: headers['x-ratelimit-remaining'] ? Number(headers['x-ratelimit-remaining']) : null,
    remainingDay: null,
    remainingMonth: null,
    creditsCost: null,
  });

  const execute = async (feature, params = {}) => {
    const endpoint = RAILWAY_ENGINE_CAPABILITIES[feature];
    if (!endpoint || !endpoint.supported) {
      throw new ProviderError(`Railway Engine does not support feature "${feature}".`, {
        providerId: config.id,
        statusCode: 501,
        code: 'UNSUPPORTED_FEATURE',
        retryable: false,
        fallbackEligible: true,
      });
    }

    const path = endpoint.path(params);
    const query = endpoint.query ? endpoint.query(params) : {};

    const result = await client.request({
      method: endpoint.method,
      path,
      params: query,
    });

    const normalized = normalizeRailwayEngineResponse(feature, result.data);

    return {
      provider: { id: config.id, name: config.name },
      endpoint: path,
      statusCode: result.status,
      quotaHeaders: parseQuotaHeaders(result.headers),
      ...normalized,
    };
  };

  return {
    id: config.id,
    name: config.name,
    plan: config.plan,
    billingRules: config.billingRules,
    cachingTerms: config.cachingTerms,
    isConfigured: client.isConfigured,
    supportsFeature,
    getCapabilities,
    execute,
  };
};
