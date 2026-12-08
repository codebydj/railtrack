# RailTrack — Railway API Providers

All provider credentials are stored **server-side only** in `backend/.env` (or Render environment variables). Never expose keys to `frontend/` or public Firestore documents.

## 1. Railway Engine
- **Documentation:** `https://railengine.vercel.app/docs`
- **Base URL:** `https://railengine.vercel.app`
- **Authentication:** `x-api-key: <RAILWAY_ENGINE_API_KEY>`
- **Free Tier Quota:** Free forever, **60 requests / minute**
- **Verified Endpoints:**
  - `GET /v1/train/:number/status`
  - `GET /v1/trains/search`
  - `GET /v1/train/:number/schedule`
  - `GET /v1/train/:number/route`
  - `GET /v1/stations/:code/board`
  - `GET /v1/pnr/:pnr`
  - `GET /v1/train/:number/fare`
  - `GET /v1/train/:number/coach-composition`
  - `GET /v1/station/:code/platforms`
- **Discrepancy / Unavailable:** Although `GET /v1/stations/search` is listed in docs, live verification against `https://railengine.vercel.app/v1/stations/search` returned `404 NOT_FOUND`. `station_search` is marked unavailable in the adapter so requests route to RailRadar → RailCore.

## 2. RailCore
- **Documentation:** `https://railcore.tech/docs`
- **Base URL:** `https://ir.railcore.tech`
- **Authentication:** `X-RailCore-Key: <RAILCORE_API_KEY>` (also supports `Authorization: Bearer` / `X-Api-Key`)
- **Free Tier Quota:** **500 requests / month**, **100 requests / day**, **10 requests / minute**
- **Billing Rule:** Failed requests are free; only `2xx` responses deduct credits (`X-RailCore-Credits-Cost`, `X-RailCore-Credits-Remaining`).
- **Verified Endpoints:**
  - `GET /v1/trains/:number/live`
  - `GET /v1/trains/search`
  - `GET /v1/trains/:number/schedule`
  - `GET /v1/trains/:number/route`
  - `GET /v1/stations/search`
  - `GET /v1/stations/:code/live`
  - `GET /v1/availability/seats`
  - `GET /v1/fares/estimate`
  - `GET /v1/trains/:number/coaches`
- **Discrepancy / Unavailable:** Public PNR Status API is marked **in development** on `railcore.tech/docs` and is disabled in the adapter.

## 3. RailRadar
- **Documentation:** `https://railradar.in/docs`
- **Base URL:** `https://api.railradar.in`
- **Authentication:** `Authorization: Bearer <RAILRADAR_API_KEY>`
- **Free Tier Quota:** Conservative adapter defaults are **100 requests / month** and **10 requests / minute** (documentation varies between 100–500/month and 10–30/min). Live responses from `api.railradar.in` currently return `X-RateLimit-Limit-Month: 500` and `X-RateLimit-Limit-Min: 30`, which `quotaManager` reads dynamically when available.
- **Billing Rule:** `429 Too Many Requests` responses still count against monthly quota. Tracks `X-RateLimit-Limit-Month`, `X-RateLimit-Remaining-Month`, `X-RateLimit-Limit-Min`, `X-RateLimit-Remaining-Min`.
- **Verified Endpoints:**
  - `GET /v1/trains/:number/live`
  - `GET /v1/lookup/search/trains`
  - `GET /v1/trains/:number` (schedule)
  - `GET /v1/trains/:number/route`
  - `GET /v1/lookup/search/stations`
  - `GET /v1/stations/:code/live`
  - `GET /v1/pnr/:pnr`
  - `GET /v1/trains/:number/seats`
  - `GET /v1/trains/:number/fare`
  - `GET /v1/trains/:number/coaches` (and `/coaches/:station`)

## Environment Setup (Windows PowerShell)

```powershell
# Add keys to backend\.env (never commit)
RAILWAY_ENGINE_API_KEY=your_key_here
RAILCORE_API_KEY=your_key_here
RAILRADAR_API_KEY=your_key_here
```
