import { createContext, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { fetchHealthStatus } from '../services/healthService';

export const SystemStatusContext = createContext(null);

export function SystemStatusProvider({ children }) {
  const [status, setStatus] = useState('connecting');
  const [healthData, setHealthData] = useState(null);
  const [error, setError] = useState(null);
  const [lastChecked, setLastChecked] = useState(null);
  const hasFetchedInitial = useRef(false);

  const checkHealth = useCallback(async () => {
    setStatus('connecting');
    setError(null);
    try {
      const data = await fetchHealthStatus();
      setHealthData(data);
      setStatus('connected');
      setLastChecked(new Date().toISOString());
    } catch (err) {
      setHealthData(null);
      setStatus('unavailable');
      setError(err.message || 'Backend API unavailable');
      setLastChecked(new Date().toISOString());
    }
  }, []);

  useEffect(() => {
    if (hasFetchedInitial.current) return;
    hasFetchedInitial.current = true;
    checkHealth();
  }, [checkHealth]);

  const value = useMemo(
    () => ({
      status,
      healthData,
      error,
      lastChecked,
      refreshHealth: checkHealth,
    }),
    [status, healthData, error, lastChecked, checkHealth]
  );

  return <SystemStatusContext.Provider value={value}>{children}</SystemStatusContext.Provider>;
}
