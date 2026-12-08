import crypto from 'crypto';
import { buildEngineResponse } from './responseNormalizer.js';
import { buildCacheKey } from './cacheManager.js';
import { ProviderError } from '../../providers/shared/httpClient.js';

export const createFailoverManager = ({
  providerSelector,
  quotaManager,
  healthMonitor,
  cacheManager,
  deduplicator,
  maxTransientRetries = 0,
} = {}) => {
  const executeWithControlledRetry = async (provider, feature, params) => {
    let attempts = 0;
    while (true) {
      try {
        return await provider.execute(feature, params);
      } catch (error) {
        const canRetry = error?.retryable && attempts < maxTransientRetries;
        if (!canRetry) {
          throw error;
        }
        attempts += 1;
      }
    }
  };

  const execute = async (feature, params = {}, options = {}) => {
    const requestId = options.requestId || crypto.randomUUID();
    const startMs = Date.now();

    // 1. Check fresh cache first (unless explicitly bypassed)
    let staleFallbackEntry = null;
    if (cacheManager && !options.bypassCache) {
      const cached = await cacheManager.get(feature, params);
      if (cached.hit && cached.entry) {
        return buildEngineResponse({
          feature,
          provider: cached.entry.provider,
          data: cached.entry.data,
          sourceTimestamp: cached.entry.sourceTimestamp,
          confidence: cached.entry.confidence,
          isEstimatedPosition: cached.entry.isEstimatedPosition,
          hasVerifiedGps: cached.entry.hasVerifiedGps,
          cacheHit: true,
          stale: false,
          fetchedAt: cached.entry.fetchedAt,
          ageSeconds: cached.ageSeconds,
          requestId,
          durationMs: Date.now() - startMs,
        });
      }
      if (cached.stale && cached.entry) {
        staleFallbackEntry = { entry: cached.entry, ageSeconds: cached.ageSeconds };
      }
    }

    const dedupeKey = buildCacheKey(feature, params);

    const runPipeline = async () => {
      const { eligible, skipped } = providerSelector.selectProvidersForFeature(feature);
      const attempts = [];

      if (eligible.length === 0) {
        if (staleFallbackEntry) {
          return buildEngineResponse({
            feature,
            provider: staleFallbackEntry.entry.provider,
            data: staleFallbackEntry.entry.data,
            sourceTimestamp: staleFallbackEntry.entry.sourceTimestamp,
            confidence: staleFallbackEntry.entry.confidence,
            isEstimatedPosition: staleFallbackEntry.entry.isEstimatedPosition,
            hasVerifiedGps: staleFallbackEntry.entry.hasVerifiedGps,
            cacheHit: true,
            stale: true,
            fetchedAt: staleFallbackEntry.entry.fetchedAt,
            ageSeconds: staleFallbackEntry.ageSeconds,
            requestId,
            durationMs: Date.now() - startMs,
          });
        }

        const err = new ProviderError(`No eligible providers available for feature "${feature}".`, {
          statusCode: 503,
          code: 'NO_ELIGIBLE_PROVIDERS',
        });
        err.skippedProviders = skipped;
        throw err;
      }

      for (const provider of eligible) {
        const attemptStart = Date.now();
        try {
          const result = await executeWithControlledRetry(provider, feature, params);
          const attemptDuration = Date.now() - attemptStart;

          healthMonitor?.recordSuccess(provider.id, {
            durationMs: attemptDuration,
            statusCode: result.statusCode,
          });

          await quotaManager?.recordSuccess(provider.id, {
            feature,
            endpoint: result.endpoint,
            statusCode: result.statusCode,
            durationMs: attemptDuration,
            quotaHeaders: result.quotaHeaders,
            limits: provider.billingRules?.limits,
          });

          if (cacheManager) {
            await cacheManager.set(
              feature,
              params,
              {
                provider: result.provider,
                data: result.normalized,
                sourceTimestamp: result.sourceTimestamp,
                confidence: result.confidence,
                isEstimatedPosition: result.isEstimatedPosition,
                hasVerifiedGps: result.hasVerifiedGps,
              },
              provider.cachingTerms
            );
          }

          return buildEngineResponse({
            feature,
            provider: result.provider,
            data: result.normalized,
            sourceTimestamp: result.sourceTimestamp,
            confidence: result.confidence,
            isEstimatedPosition: result.isEstimatedPosition,
            hasVerifiedGps: result.hasVerifiedGps,
            cacheHit: false,
            stale: false,
            fetchedAt: new Date().toISOString(),
            ageSeconds: 0,
            requestId,
            durationMs: Date.now() - startMs,
          });
        } catch (error) {
          const attemptDuration = Date.now() - attemptStart;
          const enrichedError = error;
          enrichedError.feature = feature;

          healthMonitor?.recordFailure(provider.id, enrichedError, {
            durationMs: attemptDuration,
          });

          await quotaManager?.recordFailure(provider.id, enrichedError, {
            feature,
            durationMs: attemptDuration,
            billingRules: provider.billingRules,
            limits: provider.billingRules?.limits,
          });

          attempts.push({
            providerId: provider.id,
            code: enrichedError.code || 'ERROR',
            statusCode: enrichedError.statusCode || 500,
          });

          // Non-retryable input/not-found errors (400/404) do not trigger fallback
          if (enrichedError.isInputError) {
            throw enrichedError;
          }
        }
      }

      // All eligible providers failed — use stale cache fallback if permitted
      if (staleFallbackEntry) {
        return buildEngineResponse({
          feature,
          provider: staleFallbackEntry.entry.provider,
          data: staleFallbackEntry.entry.data,
          sourceTimestamp: staleFallbackEntry.entry.sourceTimestamp,
          confidence: staleFallbackEntry.entry.confidence,
          isEstimatedPosition: staleFallbackEntry.entry.isEstimatedPosition,
          hasVerifiedGps: staleFallbackEntry.entry.hasVerifiedGps,
          cacheHit: true,
          stale: true,
          fetchedAt: staleFallbackEntry.entry.fetchedAt,
          ageSeconds: staleFallbackEntry.ageSeconds,
          requestId,
          durationMs: Date.now() - startMs,
        });
      }

      const finalError = new ProviderError(
        `All eligible providers failed for feature "${feature}".`,
        {
          statusCode: 502,
          code: 'ALL_PROVIDERS_FAILED',
        }
      );
      finalError.attempts = attempts;
      finalError.skippedProviders = skipped;
      throw finalError;
    };

    if (deduplicator) {
      return deduplicator.run(dedupeKey, runPipeline);
    }

    return runPipeline();
  };

  return {
    execute,
  };
};
