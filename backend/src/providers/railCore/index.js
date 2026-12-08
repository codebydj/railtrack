import { env } from '../../config/env.js';
import { ProviderError } from '../shared/httpClient.js';
import { RAILCORE_CAPABILITIES } from './endpoints.js';
import { createRailCoreClient } from './client.js';
import { normalizeRailCoreResponse } from './normalizer.js';

export const createRailCoreAdapter = (overrides = {}) => {
  const config = {
    id: 'railcore',
    name: 'RailCore',
    baseUrl: overrides.baseUrl ?? env.providers.railCore.baseUrl,
    apiKey: overrides.apiKey ?? env.providers.railCore.apiKey,
    timeoutMs: overrides.timeoutMs ?? env.apiEngineTimeoutMs,
    plan: overrides.plan ?? 'free',
    billingRules: {
      countFailedRequests: false,
      count429AsQuota: false,
      limits: { perMinute: 10, perDay: 100, perMonth: 500 },
    },
    cachingTerms: {
      allowSharedCache: true,
      allowStaleFallback: true,
    },
  };

  const client = createRailCoreClient({
    apiKey: config.apiKey,
    baseUrl: config.baseUrl,
    timeoutMs: config.timeoutMs,
    transport: overrides.transport || null,
  });

  const supportsFeature = (feature) => Boolean(RAILCORE_CAPABILITIES[feature]?.supported);

  const getCapabilities = () =>
    Object.fromEntries(
      Object.entries(RAILCORE_CAPABILITIES).map(([feature, cap]) => [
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
    remainingMinute: null,
    remainingDay: null,
    remainingMonth: headers['x-railcore-credits-remaining']
      ? Number(headers['x-railcore-credits-remaining'])
      : null,
    creditsCost: headers['x-railcore-credits-cost']
      ? Number(headers['x-railcore-credits-cost'])
      : 1,
  });

  const execute = async (feature, params = {}) => {
    const endpoint = RAILCORE_CAPABILITIES[feature];
    if (!endpoint || !endpoint.supported) {
      throw new ProviderError(`RailCore does not support feature "${feature}".`, {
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

    const normalized = normalizeRailCoreResponse(feature, result.data);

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
