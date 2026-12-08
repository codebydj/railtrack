import {
  assertValidJsonPayload,
  classifyProviderError,
  createProviderHttpClient,
  ProviderError,
} from '../shared/httpClient.js';

export const createRailRadarClient = ({
  apiKey,
  baseUrl,
  timeoutMs = 8000,
  transport = null,
}) => {
  const http = createProviderHttpClient({
    baseURL: baseUrl,
    timeoutMs,
    defaultHeaders: apiKey ? { Authorization: `Bearer ${apiKey}` } : {},
    transport,
  });

  const isConfigured = () => Boolean(apiKey);

  const request = async ({ method, path, params = {} }) => {
    if (!isConfigured()) {
      throw new ProviderError('RailRadar API key is not configured.', {
        providerId: 'railradar',
        statusCode: 401,
        code: 'MISSING_CREDENTIALS',
        retryable: false,
        fallbackEligible: true,
        authError: true,
      });
    }

    try {
      const response = await http.request({
        method,
        url: path,
        params,
        headers: { Authorization: `Bearer ${apiKey}` },
      });

      const payload = assertValidJsonPayload(response.data, 'railradar');
      return {
        data: payload,
        headers: response.headers || {},
        status: response.status || 200,
      };
    } catch (error) {
      throw classifyProviderError(error, 'railradar');
    }
  };

  return {
    isConfigured,
    request,
  };
};
