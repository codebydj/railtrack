import { FEATURES } from '../../services/apiEngine/constants.js';

const pick = (...values) => values.find((v) => v !== undefined && v !== null && v !== '') ?? null;

const normalizeRunningDays = (rawDays) => {
  if (!rawDays) return null;
  if (Array.isArray(rawDays)) {
    const cleaned = rawDays.map((d) => String(d).trim()).filter(Boolean);
    return cleaned.length > 0 ? cleaned : null;
  }
  if (typeof rawDays === 'object') {
    const dayMap = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const active = dayMap.filter((day) => {
      const lower = day.toLowerCase();
      return Boolean(rawDays[lower] ?? rawDays[day] ?? rawDays[day.toUpperCase()]);
    });
    return active.length > 0 ? active : null;
  }
  if (typeof rawDays === 'string') {
    const parts = rawDays.split(/[,\s]+/).map((s) => s.trim()).filter(Boolean);
    return parts.length > 0 ? parts : null;
  }
  return null;
};

const normalizeStationRef = (rawStation, fallbackCode, fallbackName) => {
  if (rawStation && typeof rawStation === 'object') {
    const code = pick(rawStation.code, rawStation.stationCode, rawStation.station_code, fallbackCode);
    const name = pick(rawStation.name, rawStation.stationName, rawStation.station_name, fallbackName);
    return code || name ? { code: code ?? null, name: name ?? null } : null;
  }
  if (typeof rawStation === 'string') {
    return { code: rawStation, name: fallbackName ?? null };
  }
  if (fallbackCode || fallbackName) {
    return { code: fallbackCode ?? null, name: fallbackName ?? null };
  }
  return null;
};

const normalizeTrainSummary = (raw) => {
  if (!raw || typeof raw !== 'object') return null;

  const trainNumber = pick(raw.trainNumber, raw.train_number, raw.number, raw.trainNo);
  const trainName = pick(raw.trainName, raw.train_name, raw.name);

  if (!trainNumber && !trainName) return null;

  const source = normalizeStationRef(
    raw.source ?? raw.fromStation ?? raw.origin,
    pick(raw.sourceCode, raw.source_code, raw.from, raw.fromStationCode),
    pick(raw.sourceName, raw.source_name, raw.fromName, raw.fromStationName)
  );

  const destination = normalizeStationRef(
    raw.destination ?? raw.toStation ?? raw.dest,
    pick(raw.destinationCode, raw.destination_code, raw.to, raw.toStationCode),
    pick(raw.destinationName, raw.destination_name, raw.toName, raw.toStationName)
  );

  const classesRaw = pick(raw.classes, raw.availableClasses, raw.classCodes, raw.coaches);
  const classes = Array.isArray(classesRaw)
    ? classesRaw.map((c) => (typeof c === 'string' ? c : c?.code || c?.name)).filter(Boolean)
    : null;

  return {
    trainNumber: trainNumber ? String(trainNumber) : null,
    trainName: trainName ? String(trainName) : null,
    trainType: pick(raw.trainType, raw.train_type, raw.type, raw.category),
    source,
    destination,
    departureTime: pick(raw.departureTime, raw.departure_time, raw.depTime, raw.std),
    arrivalTime: pick(raw.arrivalTime, raw.arrival_time, raw.arrTime, raw.sta),
    duration: pick(raw.duration, raw.travelTime, raw.journeyDuration, raw.durationMinutes),
    distanceKm: pick(raw.distanceKm, raw.distance_km, raw.distance, raw.totalDistance),
    runningDays: normalizeRunningDays(pick(raw.runningDays, raw.running_days, raw.runDays, raw.operatingDays)),
    classes: classes && classes.length > 0 ? classes : null,
  };
};

const normalizeStopsList = (rawStops) => {
  if (!Array.isArray(rawStops) || rawStops.length === 0) return [];

  return rawStops.map((stop, idx) => {
    const seq = pick(stop.sequence, stop.seq, stop.stopNumber, stop.stnSerialNumber, idx + 1);
    const stationCode = pick(stop.stationCode, stop.station_code, stop.code, stop.station?.code);
    const stationName = pick(stop.stationName, stop.station_name, stop.name, stop.station?.name);

    return {
      sequence: Number(seq),
      stationCode: stationCode ? String(stationCode) : null,
      stationName: stationName ? String(stationName) : null,
      arrivalTime: pick(stop.arrivalTime, stop.arrival_time, stop.arrival, stop.arr, stop.sta),
      departureTime: pick(stop.departureTime, stop.departure_time, stop.departure, stop.dep, stop.std),
      haltMinutes: pick(stop.haltMinutes, stop.halt_minutes, stop.halt, stop.haltTime),
      distanceKm: pick(stop.distanceKm, stop.distance_km, stop.distance, stop.dist),
      day: pick(stop.day, stop.dayNumber, stop.day_number),
      platform: pick(stop.platform, stop.platformNumber, stop.pf),
      isSource: idx === 0,
      isDestination: idx === rawStops.length - 1,
    };
  });
};

export const normalizeTrainFeaturePayload = (feature, payload, params = {}) => {
  if (feature === FEATURES.TRAIN_SEARCH) {
    const list = Array.isArray(payload)
      ? payload
      : Array.isArray(payload?.trains)
      ? payload.trains
      : Array.isArray(payload?.results)
      ? payload.results
      : Array.isArray(payload?.items)
      ? payload.items
      : payload && typeof payload === 'object' && (payload.trainNumber || payload.number)
      ? [payload]
      : [];

    const trains = list.map(normalizeTrainSummary).filter(Boolean);
    return {
      query: params.query || null,
      count: trains.length,
      trains,
    };
  }

  if (feature === FEATURES.TRAIN_SCHEDULE || feature === FEATURES.TRAIN_ROUTE) {
    const summary = normalizeTrainSummary(payload) || {
      trainNumber: params.trainNumber ? String(params.trainNumber) : null,
      trainName: null,
      trainType: null,
      source: null,
      destination: null,
      departureTime: null,
      arrivalTime: null,
      duration: null,
      distanceKm: null,
      runningDays: null,
      classes: null,
    };

    const rawStops = Array.isArray(payload)
      ? payload
      : payload?.stops || payload?.route || payload?.schedule || payload?.stations || [];

    const stops = normalizeStopsList(rawStops);

    // Derive source/destination from first/last stops if top-level fields were omitted
    if (stops.length > 0) {
      if (!summary.source) {
        summary.source = { code: stops[0].stationCode, name: stops[0].stationName };
      }
      if (!summary.destination) {
        const last = stops[stops.length - 1];
        summary.destination = { code: last.stationCode, name: last.stationName };
      }
      if (!summary.departureTime) summary.departureTime = stops[0].departureTime;
      if (!summary.arrivalTime) summary.arrivalTime = stops[stops.length - 1].arrivalTime;
      if (summary.distanceKm == null && stops[stops.length - 1].distanceKm != null) {
        summary.distanceKm = stops[stops.length - 1].distanceKm;
      }
    }

    return {
      ...summary,
      stopsCount: stops.length,
      stops,
    };
  }

  return payload ?? null;
};
