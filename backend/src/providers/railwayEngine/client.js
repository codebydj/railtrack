import {
  assertValidJsonPayload,
  classifyProviderError,
  createProviderHttpClient,
  ProviderError,
} from '../shared/httpClient.js';

export const createRailwayEngineClient = ({
  apiKey,
  baseUrl,
  timeoutMs = 8000,
  transport = null,
}) => {
  const http = createProviderHttpClient({
    baseURL: baseUrl,
    timeoutMs,
    defaultHeaders: apiKey ? { 'x-api-key': apiKey } : {},
    transport,
  });

  const isConfigured = () => Boolean(apiKey);

  const request = async ({ method, path, params = {} }) => {
    if (!isConfigured()) {
      throw new ProviderError('Railway Engine API key is not configured.', {
        providerId: 'railway_engine',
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
        headers: { 'x-api-key': apiKey },
      });

      const payload = assertValidJsonPayload(response.data, 'railway_engine');
      return {
        data: payload,
        headers: response.headers || {},
        status: response.status || 200,
      };
    } catch (error) {
      throw classifyProviderError(error, 'railway_engine');
    }
  };

  return {
    isConfigured,
    request,
  };
};
