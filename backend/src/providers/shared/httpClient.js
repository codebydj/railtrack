import axios from 'axios';

export class ProviderError extends Error {
  constructor(message, details = {}) {
    super(message);
    this.name = 'ProviderError';
    this.providerId = details.providerId || null;
    this.statusCode = details.statusCode || null;
    this.code = details.code || 'PROVIDER_ERROR';
    this.retryable = Boolean(details.retryable);
    this.fallbackEligible = Boolean(details.fallbackEligible);
    this.retryAfterSeconds = details.retryAfterSeconds ?? null;
    this.authError = Boolean(details.authError);
    this.quotaExhausted = Boolean(details.quotaExhausted);
    this.planRestricted = Boolean(details.planRestricted);
    this.isTimeout = Boolean(details.isTimeout);
    this.isInputError = Boolean(details.isInputError);
    this.headers = details.headers || {};
  }
}

const parseRetryAfterSeconds = (retryAfterHeader) => {
  if (!retryAfterHeader) return null;
  const numeric = Number.parseInt(String(retryAfterHeader), 10);
  if (!Number.isNaN(numeric) && numeric >= 0) {
    return numeric;
  }
  const dateMs = Date.parse(String(retryAfterHeader));
  if (!Number.isNaN(dateMs)) {
    return Math.max(0, Math.ceil((dateMs - Date.now()) / 1000));
  }
  return null;
};

/**
 * Normalizes HTTP, timeout, and malformed payload errors into a structured ProviderError.
 * Never includes API keys or secret headers in error messages.
 */
export const classifyProviderError = (error, providerId) => {
  if (error instanceof ProviderError) {
    return error;
  }

  // Timeout or network abort
  if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT' || /timeout/i.test(error.message || '')) {
    return new ProviderError(`Provider ${providerId} request timed out.`, {
      providerId,
      statusCode: 504,
      code: 'TIMEOUT',
      retryable: true,
      fallbackEligible: true,
      isTimeout: true,
    });
  }

  // Malformed JSON or parse error
  if (error instanceof SyntaxError || error.code === 'ERR_BAD_RESPONSE') {
    return new ProviderError(`Provider ${providerId} returned a malformed response.`, {
      providerId,
      statusCode: 502,
      code: 'MALFORMED_RESPONSE',
      retryable: false,
      fallbackEligible: true,
    });
  }

  const statusCode = error.response?.status || null;
  const headers = error.response?.headers || {};

  if (statusCode === 401) {
    return new ProviderError(`Provider ${providerId} authentication failed (401).`, {
      providerId,
      statusCode,
      code: 'UNAUTHORIZED',
      retryable: false,
      fallbackEligible: true,
      authError: true,
      headers,
    });
  }

  if (statusCode === 402) {
    return new ProviderError(`Provider ${providerId} monthly credits exhausted (402).`, {
      providerId,
      statusCode,
      code: 'QUOTA_EXHAUSTED',
      retryable: false,
      fallbackEligible: true,
      quotaExhausted: true,
      headers,
    });
  }

  if (statusCode === 403) {
    return new ProviderError(`Provider ${providerId} permission or plan restriction (403).`, {
      providerId,
      statusCode,
      code: 'PLAN_RESTRICTED',
      retryable: false,
      fallbackEligible: true,
      planRestricted: true,
      headers,
    });
  }

  if (statusCode === 429) {
    const retryAfterSeconds = parseRetryAfterSeconds(headers['retry-after']);
    return new ProviderError(`Provider ${providerId} rate limit exceeded (429).`, {
      providerId,
      statusCode,
      code: 'RATE_LIMITED',
      retryable: false,
      fallbackEligible: true,
      retryAfterSeconds,
      headers,
    });
  }

  if (statusCode === 400 || statusCode === 404) {
    return new ProviderError(
      error.response?.data?.message ||
        error.response?.data?.error?.message ||
        `Request rejected by ${providerId} (${statusCode}).`,
      {
        providerId,
        statusCode,
        code: statusCode === 400 ? 'BAD_REQUEST' : 'NOT_FOUND',
        retryable: false,
        fallbackEligible: false,
        isInputError: true,
        headers,
      }
    );
  }

  if (statusCode && statusCode >= 500) {
    return new ProviderError(`Provider ${providerId} server error (${statusCode}).`, {
      providerId,
      statusCode,
      code: 'UPSTREAM_5XX',
      retryable: true,
      fallbackEligible: true,
      headers,
    });
  }

  return new ProviderError(error.message || `Provider ${providerId} network error.`, {
    providerId,
    statusCode: statusCode || 503,
    code: error.code || 'NETWORK_ERROR',
    retryable: true,
    fallbackEligible: true,
    headers,
  });
};

/**
 * Creates a standardized Axios instance for a provider adapter.
 */
export const createProviderHttpClient = ({ baseURL, timeoutMs, defaultHeaders = {}, transport = null }) => {
  if (transport) {
    return transport;
  }

  return axios.create({
    baseURL,
    timeout: timeoutMs,
    headers: {
      Accept: 'application/json',
      ...defaultHeaders,
    },
    validateStatus: (status) => status >= 200 && status < 300,
  });
};

/**
 * Validates that an upstream response payload is a non-null JSON object/array.
 */
export const assertValidJsonPayload = (data, providerId) => {
  if (data === null || data === undefined || typeof data !== 'object') {
    throw new ProviderError(`Provider ${providerId} returned non-JSON or empty payload.`, {
      providerId,
      statusCode: 502,
      code: 'INVALID_PAYLOAD',
      retryable: false,
      fallbackEligible: true,
    });
  }
  return data;
};
