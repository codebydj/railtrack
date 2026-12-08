# RailTrack — Smart Caching & Freshness Policy

## Default TTLs & Shared Cache Rules

| Feature | Default TTL | Shared Cache | Stale Fallback |
| --- | --- | --- | --- |
| `train_search` | 24 hours | Yes | Yes |
| `station_search` | 7 days | Yes | Yes |
| `train_schedule` | 7 days | Yes | Yes |
| `train_route` | 7 days | Yes | Yes |
| `coach_position` | 24 hours | Yes | Yes |
| `fare` | 6 hours | Yes | Yes |
| `platform_information` | 2 minutes | Yes | Yes |
| `live_train_status` | 45 seconds | Yes | Yes |
| `live_station_board` | 45 seconds | Yes | Yes |
| `seat_availability` | 45 seconds | Yes | No |
| `pnr_status` | 30 seconds | **No** (Privacy) | **No** |

## Freshness Rules
- **`LIVE`**: Freshly fetched from upstream (`cache.hit === false`).
- **`RECENT`**: Served from valid, unexpired cache (`ageSeconds <= 60`).
- **`STALE`**: Expired cache served only when all upstream providers fail and `allowStaleFallback` is `true` (`cache.stale === true`).
- **`UNAVAILABLE`**: No data available.

Cached responses are **never** labeled `LIVE`.
