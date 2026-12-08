# RailTrack — Failover Strategy & Error Mapping

## HTTP Error Mapping

| Status / Condition | Classification | Retry Same Provider? | Fallback to Next Provider? | Side Effects |
| --- | --- | --- | --- | --- |
| `401` / Missing Key | `UNAUTHORIZED` | No | Yes | Marks `authRequiresAttention = true`; trips circuit |
| `402` | `QUOTA_EXHAUSTED` | No | Yes | Marks `exhausted = true` until reset |
| `403` | `PLAN_RESTRICTED` | No | Yes | Disables that feature on the provider |
| `429` | `RATE_LIMITED` | No | Yes | Respects `Retry-After` cooldown; bills RailRadar if applicable |
| `500, 502, 503, 504` | `UPSTREAM_5XX` | Configurable (`0` default) | Yes | Increments consecutive failures toward Circuit Breaker |
| Timeout (`ECONNABORTED`) | `TIMEOUT` | Configurable (`0` default) | Yes | Increments consecutive failures toward Circuit Breaker |
| `400, 404` | `BAD_REQUEST` / `NOT_FOUND` | No | **No** (`isInputError`) | Returns error directly without burning fallback quota |
| Malformed JSON | `MALFORMED_RESPONSE` | No | Yes | Records failure and falls back |

## Circuit Breaker States
- **CLOSED:** Normal traffic allowed.
- **OPEN:** Tripped after `failureThreshold` (default 3) consecutive non-input failures or immediate auth failure; blocks requests during `cooldownMs` (default 30s).
- **HALF_OPEN:** Automatically allows 1 probe request after cooldown; resets to `CLOSED` on success or re-opens on failure.
