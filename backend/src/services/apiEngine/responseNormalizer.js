import crypto from 'crypto';
import { FRESHNESS } from './constants.js';

/**
 * Computes honest freshness metadata.
 * Never labels cached or outdated data as LIVE.
 */
export const computeFreshness = ({ fetchedAt, sourceTimestamp = null, cacheHit = false, stale = false, ageSeconds = 0 }) => {
  let status = FRESHNESS.LIVE;

  if (stale) {
    status = FRESHNESS.STALE;
  } else if (cacheHit) {
    status = ageSeconds <= 60 ? FRESHNESS.RECENT : FRESHNESS.STALE;
  }

  return {
    status,
    fetchedAt: fetchedAt || new Date().toISOString(),
    sourceTimestamp: sourceTimestamp ?? null,
    ageSeconds: Math.max(0, Math.round(ageSeconds)),
  };
};

/**
 * Wraps normalized provider output in the standard RailTrack API Engine response envelope.
 */
export const buildEngineResponse = ({
  feature,
  provider,
  data,
  sourceTimestamp = null,
  confidence = null,
  isEstimatedPosition = false,
  hasVerifiedGps = false,
  cacheHit = false,
  stale = false,
  fetchedAt = null,
  ageSeconds = 0,
  requestId = crypto.randomUUID(),
  durationMs = 0,
}) => {
  const freshness = computeFreshness({
    fetchedAt,
    sourceTimestamp,
    cacheHit,
    stale,
    ageSeconds,
  });

  return {
    success: true,
    feature,
    provider: provider || { id: null, name: null },
    data: data ?? null,
    freshness,
    confidence: confidence ?? null,
    positionMeta: {
      hasVerifiedGps: Boolean(hasVerifiedGps),
      isEstimatedPosition: Boolean(isEstimatedPosition),
    },
    cache: {
      hit: Boolean(cacheHit),
      stale: Boolean(stale),
    },
    meta: {
      requestId,
      durationMs: Math.max(0, Math.round(durationMs)),
    },
  };
};
