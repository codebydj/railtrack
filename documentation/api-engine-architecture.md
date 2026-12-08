# RailTrack — Multi-Provider API Engine Architecture

## Pipeline Flow

```text
railwayService.getLiveTrainStatus(...)
  │
  ▼
cacheManager.get(feature, params) ──► [Fresh Hit] ──► Return (RECENT/STALE, cache.hit=true)
  │
  ▼ [Miss / Expired]
requestDeduplicator.run(cacheKey)
  │
  ▼
providerSelector.selectProvidersForFeature(feature)
  ├── Checks enabled status, capability, credentials, auth attention, plan restriction
  ├── Checks quotaManager.canMakeRequest(id)
  └── Checks circuitBreaker.canRequest(id)
  │
  ▼
failoverManager.execute(eligibleProviders)
  ├── Executes primary provider adapter (endpoints + httpClient + normalizer)
  ├── Updates healthMonitor & quotaManager (atomic Firestore transaction)
  ├── Writes cacheManager.set() if sharedCache=true
  └── Falls back on eligible errors; stops immediately on 400/404 input errors
```

## Firestore Collections (Part 2)
- `api_providers`: Safe provider metadata (`providerId`, `enabled`, `supportedFeatures`, `quotaLimits`). No secrets.
- `api_usage`: Atomic transaction-updated per-minute, per-day, per-month counters and threshold flags (`warning80`, `warning90`, `exhausted`).
- `api_health`: Success/failure rates, average response times, consecutive failures, and circuit-breaker state.
- `app_settings`: Feature priority overrides (`app_settings/api_engine`).
- `api_cache`: Optional shared cache storage when enabled and permitted by provider terms.

## Internal Diagnostic Routes
- `GET /api/railway/providers`
- `GET /api/railway/providers/health`
- `GET /api/railway/providers/usage`
- `GET /api/railway/providers/capabilities`
