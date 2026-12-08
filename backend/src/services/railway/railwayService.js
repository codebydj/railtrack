import { FEATURES } from '../apiEngine/constants.js';
import { getApiEngine } from '../apiEngine/index.js';

export const createRailwayService = (engineProvider = getApiEngine) => {
  const engine = () => engineProvider();

  return {
    getLiveTrainStatus: (trainNumber, options = {}) =>
      engine().execute(FEATURES.LIVE_TRAIN_STATUS, { trainNumber, date: options.date }, options),

    searchTrains: (query, options = {}) =>
      engine().execute(FEATURES.TRAIN_SEARCH, { query }, options),

    getTrainSchedule: (trainNumber, options = {}) =>
      engine().execute(FEATURES.TRAIN_SCHEDULE, { trainNumber }, options),

    getTrainRoute: (trainNumber, options = {}) =>
      engine().execute(FEATURES.TRAIN_ROUTE, { trainNumber }, options),

    searchStations: (query, options = {}) =>
      engine().execute(FEATURES.STATION_SEARCH, { query }, options),

    getStationBoard: (stationCode, options = {}) =>
      engine().execute(FEATURES.LIVE_STATION_BOARD, { stationCode, hours: options.hours }, options),

    getPnrStatus: (pnr, options = {}) =>
      engine().execute(FEATURES.PNR_STATUS, { pnr }, options),

    getSeatAvailability: (params, options = {}) =>
      engine().execute(FEATURES.SEAT_AVAILABILITY, params, options),

    getFare: (params, options = {}) =>
      engine().execute(FEATURES.FARE, params, options),

    getCoachPosition: (trainNumber, options = {}) =>
      engine().execute(
        FEATURES.COACH_POSITION,
        { trainNumber, stationCode: options.stationCode },
        options
      ),

    getPlatformInformation: (stationCode, options = {}) =>
      engine().execute(FEATURES.PLATFORM_INFORMATION, { stationCode }, options),

    // Safe diagnostic / monitoring methods (never return API keys)
    getProvidersOverview: () => engine().getProvidersSummary(),

    getProvidersHealth: () => {
      const current = engine();
      return current.healthMonitor.getAllHealth(current.providers.map((p) => p.id));
    },

    getProvidersUsage: () => {
      const current = engine();
      return current.quotaManager.getAllUsage(current.providers.map((p) => p.id));
    },

    getProvidersCapabilities: () => engine().getCapabilitiesMatrix(),
  };
};

export const railwayService = createRailwayService();
