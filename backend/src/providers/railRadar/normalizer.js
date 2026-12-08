import { CONFIDENCE, FEATURES } from '../../services/apiEngine/constants.js';
import { normalizeTrainFeaturePayload } from '../shared/trainNormalizer.js';

const extractPayload = (raw) => (raw && typeof raw === 'object' && raw.data !== undefined ? raw.data : raw);

export const normalizeRailRadarResponse = (feature, rawResponse, params = {}) => {
  const payload = extractPayload(rawResponse);
  const sourceTimestamp =
    payload?.updatedAt || payload?.lastUpdated || payload?.timestamp || rawResponse?.timestamp || null;

  const isTrainFeature =
    feature === FEATURES.TRAIN_SEARCH ||
    feature === FEATURES.TRAIN_SCHEDULE ||
    feature === FEATURES.TRAIN_ROUTE;

  return {
    feature,
    normalized: isTrainFeature
      ? normalizeTrainFeaturePayload(feature, payload, params)
      : payload ?? null,
    sourceTimestamp,
    confidence: payload ? CONFIDENCE.MEDIUM : CONFIDENCE.UNKNOWN,
    isEstimatedPosition: Boolean(payload?.estimated),
    hasVerifiedGps: Boolean(payload?.gps?.lat != null && payload?.gps?.lng != null),
  };
};
