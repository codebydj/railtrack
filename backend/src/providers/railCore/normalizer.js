import { CONFIDENCE } from '../../services/apiEngine/constants.js';

const extractPayload = (raw) => (raw && typeof raw === 'object' && raw.data !== undefined ? raw.data : raw);

export const normalizeRailCoreResponse = (feature, rawResponse) => {
  const payload = extractPayload(rawResponse);
  const sourceTimestamp =
    payload?.updatedAt || payload?.timestamp || rawResponse?.meta?.timestamp || null;

  return {
    feature,
    normalized: payload ?? null,
    sourceTimestamp,
    confidence: payload ? CONFIDENCE.MEDIUM : CONFIDENCE.UNKNOWN,
    isEstimatedPosition: Boolean(payload?.isEstimated),
    hasVerifiedGps: Boolean(payload?.coordinates?.lat != null && payload?.coordinates?.lng != null),
  };
};
