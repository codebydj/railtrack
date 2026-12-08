import { useContext } from 'react';
import { SystemStatusContext } from '../context/SystemStatusContext';

export function useSystemStatus() {
  const context = useContext(SystemStatusContext);
  if (!context) {
    throw new Error('useSystemStatus must be used within a SystemStatusProvider');
  }
  return context;
}
