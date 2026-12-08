import axios from 'axios';
import { API_CONFIG } from '../config/api';

const apiClient = axios.create({
  baseURL: API_CONFIG.baseURL,
  timeout: API_CONFIG.timeout,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const normalizedError = {
      message:
        error.response?.data?.error?.message ||
        error.message ||
        'Unable to reach RailTrack API server.',
      status: error.response?.status || null,
      isNetworkError: !error.response,
    };
    return Promise.reject(normalizedError);
  }
);

export default apiClient;
