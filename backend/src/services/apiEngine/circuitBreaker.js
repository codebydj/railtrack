import { CIRCUIT_STATES } from './constants.js';

export const createCircuitBreaker = ({
  failureThreshold = 3,
  cooldownMs = 30000,
  now = () => Date.now(),
} = {}) => {
  const circuits = new Map();

  const ensureEntry = (providerId) => {
    if (!circuits.has(providerId)) {
      circuits.set(providerId, {
        state: CIRCUIT_STATES.CLOSED,
        consecutiveFailures: 0,
        openedAt: null,
        halfOpenInFlight: false,
      });
    }
    return circuits.get(providerId);
  };

  const getState = (providerId) => {
    const entry = ensureEntry(providerId);
    if (entry.state === CIRCUIT_STATES.OPEN && entry.openedAt !== null) {
      if (now() - entry.openedAt >= cooldownMs) {
        entry.state = CIRCUIT_STATES.HALF_OPEN;
        entry.halfOpenInFlight = false;
      }
    }
    return entry.state;
  };

  const canRequest = (providerId) => {
    const state = getState(providerId);
    const entry = ensureEntry(providerId);

    if (state === CIRCUIT_STATES.CLOSED) {
      return true;
    }

    if (state === CIRCUIT_STATES.HALF_OPEN && !entry.halfOpenInFlight) {
      entry.halfOpenInFlight = true;
      return true;
    }

    return false;
  };

  const recordSuccess = (providerId) => {
    const entry = ensureEntry(providerId);
    entry.state = CIRCUIT_STATES.CLOSED;
    entry.consecutiveFailures = 0;
    entry.openedAt = null;
    entry.halfOpenInFlight = false;
  };

  const recordFailure = (providerId, { tripImmediately = false } = {}) => {
    const entry = ensureEntry(providerId);
    entry.halfOpenInFlight = false;
    entry.consecutiveFailures += 1;

    if (tripImmediately || entry.consecutiveFailures >= failureThreshold) {
      entry.state = CIRCUIT_STATES.OPEN;
      entry.openedAt = now();
    }
  };

  const getSnapshot = (providerId) => {
    const state = getState(providerId);
    const entry = ensureEntry(providerId);
    return {
      state,
      consecutiveFailures: entry.consecutiveFailures,
      openedAt: entry.openedAt ? new Date(entry.openedAt).toISOString() : null,
    };
  };

  const reset = (providerId) => {
    if (providerId) {
      circuits.delete(providerId);
    } else {
      circuits.clear();
    }
  };

  return {
    getState,
    canRequest,
    recordSuccess,
    recordFailure,
    getSnapshot,
    reset,
  };
};
