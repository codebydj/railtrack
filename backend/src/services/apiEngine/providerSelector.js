import { DEFAULT_FEATURE_PRIORITIES } from './constants.js';

export const createProviderSelector = ({
  providers = [],
  priorities = DEFAULT_FEATURE_PRIORITIES,
  quotaManager,
  circuitBreaker,
  healthMonitor,
  enabledOverrides = {},
} = {}) => {
  const providerMap = new Map(providers.map((p) => [p.id, p]));

  const isProviderEnabled = (providerId) => {
    if (Object.hasOwn(enabledOverrides, providerId)) {
      return Boolean(enabledOverrides[providerId]);
    }
    return true;
  };

  const selectProvidersForFeature = (feature) => {
    const orderedIds = priorities[feature] || Array.from(providerMap.keys());
    const eligible = [];
    const skipped = [];

    for (const providerId of orderedIds) {
      const provider = providerMap.get(providerId);
      if (!provider) {
        skipped.push({ providerId, reason: 'not_registered' });
        continue;
      }

      if (!isProviderEnabled(providerId)) {
        skipped.push({ providerId, reason: 'disabled' });
        continue;
      }

      if (!provider.supportsFeature(feature)) {
        skipped.push({ providerId, reason: 'unsupported_feature' });
        continue;
      }

      if (!provider.isConfigured()) {
        skipped.push({ providerId, reason: 'missing_credentials' });
        continue;
      }

      if (healthMonitor?.requiresAuthAttention(providerId)) {
        skipped.push({ providerId, reason: 'auth_requires_attention' });
        continue;
      }

      if (healthMonitor?.isEndpointRestricted(providerId, feature)) {
        skipped.push({ providerId, reason: 'plan_restricted' });
        continue;
      }

      const quotaCheck = quotaManager ? quotaManager.canMakeRequest(providerId) : { allowed: true };
      if (!quotaCheck.allowed) {
        skipped.push({ providerId, reason: quotaCheck.reason || 'quota_unavailable' });
        continue;
      }

      if (circuitBreaker && !circuitBreaker.canRequest(providerId)) {
        skipped.push({ providerId, reason: 'circuit_open' });
        continue;
      }

      eligible.push(provider);
    }

    return { eligible, skipped };
  };

  return {
    selectProvidersForFeature,
    getProvider: (id) => providerMap.get(id) || null,
    getAllProviders: () => Array.from(providerMap.values()),
  };
};
