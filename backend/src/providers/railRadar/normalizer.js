import { CONFIDENCE } from '../../services/apiEngine/constants.js';

const extractPayload = (raw) => (raw && typeof raw === 'object' && raw.data !== undefined ? raw.data : raw);

export const normalizeRailRadarResponse = (feature, rawResponse) => {
  const payload = extractPayload(rawResponse);
  const sourceTimestamp =
    payload?.updatedAt || payload?.lastUpdated || payload?.timestamp || rawResponse?.timestamp || null;

  return {
    feature,
    normalized: payload ?? null,
    sourceTimestamp,
    confidence: payload ? CONFIDENCE.MEDIUM : CONFIDENCE.UNKNOWN,
    isEstimatedPosition: Boolean(payload?.estimated),
    hasVerifiedGps: Boolean(payload?.gps?.lat != null && payload?.gps?.lng != null),
  };
};
