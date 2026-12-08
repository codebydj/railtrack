# RailTrack — Phase 2 Test Report

**Date:** 2026-12-08  
**Milestone:** Part 2 — Multi-Provider Railway API Engine  
**Environment:** Windows 11, Node.js v22.17.0, npm 11.6.1

---

## 1. Automated Unit & Integration Tests (`npm --prefix backend test`)

Executed with `node --test tests/*.test.js` using **mocked provider transports** and a **mocked Firestore transaction client**:

- **Total Suites:** 6
- **Total Tests:** 24
- **Passed:** 24
- **Failed:** 0

### Breakdown by Suite
1. **Provider Adapters (`providerAdapters.test.js` — 8/8 passed):**
   - Valid responses & header parsing for Railway Engine, RailCore, and RailRadar.
   - Missing credentials (`MISSING_CREDENTIALS`).
   - Invalid/empty non-JSON payload (`INVALID_PAYLOAD`).
   - Malformed JSON `SyntaxError` (`MALFORMED_RESPONSE`).
   - Timeout (`ECONNABORTED` → `TIMEOUT`, retryable).
   - HTTP `401`, `403`, `429` (with `Retry-After` parsing), and `503`.
2. **Provider Selector (`providerSelector.test.js` — 3/3 passed):**
   - Feature-specific priority selection & skipping unsupported features (`seat_availability`).
   - Skipping `circuit_open`, `missing_credentials`, `monthly_quota_exhausted`, and `disabled` providers.
3. **Failover Manager (`failoverManager.test.js` — 4/4 passed):**
   - Primary failure → secondary success without duplicate retries.
   - Primary + secondary failure → tertiary success.
   - Non-retryable `404` input error stops immediately without triggering fallback.
   - All eligible providers failing throws `ALL_PROVIDERS_FAILED`.
4. **Quota Manager & Circuit Breaker (`quotaAndCircuit.test.js` — 3/3 passed):**
   - Usage increments, 80% / 90% / 100% thresholds, and atomic Firestore `runTransaction` persistence.
   - Provider-specific billing rules (`count429AsQuota: true` for RailRadar, `countFailedRequests: false` for RailCore) and `Retry-After` cooldown.
   - Circuit breaker transitions: `CLOSED` → `OPEN` → `HALF_OPEN` → `CLOSED`.
5. **Cache Manager & Deduplication (`cacheManager.test.js` — 4/4 passed):**
   - Cache key separation across parameters.
   - Cache hit (`RECENT`, never `LIVE`), expiry, and `STALE` fallback when upstream fails.
   - `pnr_status` excluded from shared cache (`sharedCache: false`).
   - Concurrent identical requests deduplicated into 1 upstream call.
6. **Security & Internal Routes (`securityAndRoutes.test.js` — 2/2 passed):**
   - `GET /api/railway/providers`, `/providers/health`, `/providers/usage`, `/providers/capabilities` return `200` with zero exposed API keys.
   - `frontend/src` contains no backend API key references and no user login/signup routes.

---

## 2. Frontend Build Verification

- **`npm --prefix frontend run build`:** Passed (`vite v7.3.8`, 2040 modules transformed, `dist/index.html`, `dist/assets/index-YXxf9g8g.css` 24.61 kB, `dist/assets/index-B7ghj96q.js` 665.25 kB).

---

## 3. Real Provider Integration Tests (Live API Keys)

- **Status:** **Not Tested** — `RAILWAY_ENGINE_API_KEY`, `RAILCORE_API_KEY`, and `RAILRADAR_API_KEY` are not configured in `backend/.env` yet. All adapter, failover, quota, and cache tests above ran against mocked transports and mocked Firestore transactions.
