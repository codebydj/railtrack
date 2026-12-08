import { env } from '../../config/env.js';
import { ProviderError } from '../shared/httpClient.js';
import { RAILRADAR_CAPABILITIES } from './endpoints.js';
import { createRailRadarClient } from './client.js';
import { normalizeRailRadarResponse } from './normalizer.js';

export const createRailRadarAdapter = (overrides = {}) => {
  const config = {
    id: 'railradar',
    name: 'RailRadar',
    baseUrl: overrides.baseUrl ?? env.providers.railRadar.baseUrl,
    apiKey: overrides.apiKey ?? env.providers.railRadar.apiKey,
    timeoutMs: overrides.timeoutMs ?? env.apiEngineTimeoutMs,
    plan: overrides.plan ?? 'free',
    billingRules: {
      countFailedRequests: false,
      count429AsQuota: true, // Per railradar.in/docs: 429 still counts against monthly quota
      limits: { perMinute: 10, perDay: null, perMonth: 100 },
    },
    cachingTerms: {
      allowSharedCache: true,
      allowStaleFallback: true,
    },
  };

  const client = createRailRadarClient({
    apiKey: config.apiKey,
    baseUrl: config.baseUrl,
    timeoutMs: config.timeoutMs,
    transport: overrides.transport || null,
  });

  const supportsFeature = (feature) => Boolean(RAILRADAR_CAPABILITIES[feature]?.supported);

  const getCapabilities = () =>
    Object.fromEntries(
      Object.entries(RAILRADAR_CAPABILITIES).map(([feature, cap]) => [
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
    remainingMinute: headers['x-ratelimit-remaining-min']
      ? Number(headers['x-ratelimit-remaining-min'])
      : null,
    remainingDay: null,
    remainingMonth: headers['x-ratelimit-remaining-month']
      ? Number(headers['x-ratelimit-remaining-month'])
      : null,
    limitMonth: headers['x-ratelimit-limit-month']
      ? Number(headers['x-ratelimit-limit-month'])
      : null,
    limitMinute: headers['x-ratelimit-limit-min']
      ? Number(headers['x-ratelimit-limit-min'])
      : null,
  });

  const execute = async (feature, params = {}) => {
    const endpoint = RAILRADAR_CAPABILITIES[feature];
    if (!endpoint || !endpoint.supported) {
      throw new ProviderError(`RailRadar does not support feature "${feature}".`, {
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

    const normalized = normalizeRailRadarResponse(feature, result.data);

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
