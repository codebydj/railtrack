import { CONFIDENCE } from '../../services/apiEngine/constants.js';

const extractPayload = (raw) => (raw && typeof raw === 'object' && raw.data !== undefined ? raw.data : raw);

export const normalizeRailwayEngineResponse = (feature, rawResponse) => {
  const payload = extractPayload(rawResponse);
  const sourceTimestamp =
    payload?.updatedAt || payload?.timestamp || payload?.lastUpdated || rawResponse?.timestamp || null;

  const hasVerifiedGps = Boolean(
    payload?.gps?.latitude != null && payload?.gps?.longitude != null
  );

  return {
    feature,
    normalized: payload ?? null,
    sourceTimestamp,
    confidence: hasVerifiedGps
      ? CONFIDENCE.HIGH
      : payload?.confidence || (payload ? CONFIDENCE.MEDIUM : CONFIDENCE.UNKNOWN),
    isEstimatedPosition: Boolean(payload?.estimated && !hasVerifiedGps),
    hasVerifiedGps,
  };
};
