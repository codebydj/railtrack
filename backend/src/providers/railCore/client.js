import {
  assertValidJsonPayload,
  classifyProviderError,
  createProviderHttpClient,
  ProviderError,
} from '../shared/httpClient.js';

export const createRailCoreClient = ({
  apiKey,
  baseUrl,
  timeoutMs = 8000,
  transport = null,
}) => {
  const http = createProviderHttpClient({
    baseURL: baseUrl,
    timeoutMs,
    defaultHeaders: apiKey ? { 'X-RailCore-Key': apiKey } : {},
    transport,
  });

  const isConfigured = () => Boolean(apiKey);

  const request = async ({ method, path, params = {} }) => {
    if (!isConfigured()) {
      throw new ProviderError('RailCore API key is not configured.', {
        providerId: 'railcore',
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
        headers: { 'X-RailCore-Key': apiKey },
      });

      const payload = assertValidJsonPayload(response.data, 'railcore');
      return {
        data: payload,
        headers: response.headers || {},
        status: response.status || 200,
      };
    } catch (error) {
      throw classifyProviderError(error, 'railcore');
    }
  };

  return {
    isConfigured,
    request,
  };
};
