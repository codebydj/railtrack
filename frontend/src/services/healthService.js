import apiClient from './apiClient';

/**
 * Fetches backend health status from GET /api/health.
 */
export const fetchHealthStatus = async () => {
  return apiClient.get('/health');
};
