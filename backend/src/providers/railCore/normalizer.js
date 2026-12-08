import { CONFIDENCE, FEATURES } from '../../services/apiEngine/constants.js';
import { normalizeTrainFeaturePayload } from '../shared/trainNormalizer.js';

const extractPayload = (raw) => (raw && typeof raw === 'object' && raw.data !== undefined ? raw.data : raw);

export const normalizeRailCoreResponse = (feature, rawResponse, params = {}) => {
  const payload = extractPayload(rawResponse);
  const sourceTimestamp =
    payload?.updatedAt || payload?.timestamp || rawResponse?.meta?.timestamp || null;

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
    isEstimatedPosition: Boolean(payload?.isEstimated),
    hasVerifiedGps: Boolean(payload?.coordinates?.lat != null && payload?.coordinates?.lng != null),
  };
};
