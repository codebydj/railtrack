/**
 * Coalesces simultaneous identical in-flight requests so concurrent callers
 * share a single upstream provider execution and never trigger duplicate billing.
 */
export const createRequestDeduplicator = () => {
  const inFlight = new Map();

  const run = async (key, executor) => {
    if (inFlight.has(key)) {
      return inFlight.get(key);
    }

    const promise = (async () => {
      try {
        return await executor();
      } finally {
        inFlight.delete(key);
      }
    })();

    inFlight.set(key, promise);
    return promise;
  };

  const getPendingCount = () => inFlight.size;

  return {
    run,
    getPendingCount,
  };
};
