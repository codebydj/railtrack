export const FEATURES = Object.freeze({
  LIVE_TRAIN_STATUS: 'live_train_status',
  TRAIN_SEARCH: 'train_search',
  TRAIN_SCHEDULE: 'train_schedule',
  TRAIN_ROUTE: 'train_route',
  STATION_SEARCH: 'station_search',
  LIVE_STATION_BOARD: 'live_station_board',
  PNR_STATUS: 'pnr_status',
  SEAT_AVAILABILITY: 'seat_availability',
  FARE: 'fare',
  COACH_POSITION: 'coach_position',
  PLATFORM_INFORMATION: 'platform_information',
});

export const DEFAULT_FEATURE_PRIORITIES = Object.freeze({
  [FEATURES.LIVE_TRAIN_STATUS]: ['railway_engine', 'railradar', 'railcore'],
  [FEATURES.TRAIN_SEARCH]: ['railway_engine', 'railradar', 'railcore'],
  [FEATURES.TRAIN_SCHEDULE]: ['railway_engine', 'railcore', 'railradar'],
  [FEATURES.TRAIN_ROUTE]: ['railway_engine', 'railcore', 'railradar'],
  [FEATURES.STATION_SEARCH]: ['railway_engine', 'railradar', 'railcore'],
  [FEATURES.LIVE_STATION_BOARD]: ['railway_engine', 'railcore', 'railradar'],
  [FEATURES.PNR_STATUS]: ['railway_engine', 'railradar', 'railcore'],
  [FEATURES.SEAT_AVAILABILITY]: ['railradar', 'railcore', 'railway_engine'],
  [FEATURES.FARE]: ['railway_engine', 'railcore', 'railradar'],
  [FEATURES.COACH_POSITION]: ['railway_engine', 'railcore', 'railradar'],
  [FEATURES.PLATFORM_INFORMATION]: ['railway_engine', 'railradar', 'railcore'],
});

export const FRESHNESS = Object.freeze({
  LIVE: 'LIVE',
  RECENT: 'RECENT',
  STALE: 'STALE',
  UNAVAILABLE: 'UNAVAILABLE',
});

export const CONFIDENCE = Object.freeze({
  HIGH: 'HIGH',
  MEDIUM: 'MEDIUM',
  LOW: 'LOW',
  UNKNOWN: 'UNKNOWN',
});

export const CIRCUIT_STATES = Object.freeze({
  CLOSED: 'CLOSED',
  OPEN: 'OPEN',
  HALF_OPEN: 'HALF_OPEN',
});

export const DEFAULT_CACHE_POLICY = Object.freeze({
  [FEATURES.TRAIN_SEARCH]: { ttlMs: 24 * 60 * 60 * 1000, sharedCache: true, allowStaleFallback: true },
  [FEATURES.STATION_SEARCH]: { ttlMs: 7 * 24 * 60 * 60 * 1000, sharedCache: true, allowStaleFallback: true },
  [FEATURES.TRAIN_SCHEDULE]: { ttlMs: 7 * 24 * 60 * 60 * 1000, sharedCache: true, allowStaleFallback: true },
  [FEATURES.TRAIN_ROUTE]: { ttlMs: 7 * 24 * 60 * 60 * 1000, sharedCache: true, allowStaleFallback: true },
  [FEATURES.LIVE_TRAIN_STATUS]: { ttlMs: 45 * 1000, sharedCache: true, allowStaleFallback: true },
  [FEATURES.LIVE_STATION_BOARD]: { ttlMs: 45 * 1000, sharedCache: true, allowStaleFallback: true },
  [FEATURES.PNR_STATUS]: { ttlMs: 30 * 1000, sharedCache: false, allowStaleFallback: false },
  [FEATURES.SEAT_AVAILABILITY]: { ttlMs: 45 * 1000, sharedCache: true, allowStaleFallback: false },
  [FEATURES.FARE]: { ttlMs: 6 * 60 * 60 * 1000, sharedCache: true, allowStaleFallback: true },
  [FEATURES.COACH_POSITION]: { ttlMs: 24 * 60 * 60 * 1000, sharedCache: true, allowStaleFallback: true },
  [FEATURES.PLATFORM_INFORMATION]: { ttlMs: 2 * 60 * 1000, sharedCache: true, allowStaleFallback: true },
});

export const QUOTA_THRESHOLDS = Object.freeze({
  WARNING_80: 0.8,
  WARNING_90: 0.9,
  EXHAUSTED_100: 1.0,
});
