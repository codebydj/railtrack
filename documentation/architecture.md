# RailTrack — System Architecture (Part 1)

## 1. High-Level Overview

RailTrack uses a decoupled monorepo architecture with two independent applications:

- **`frontend/`**: A React 18 + Vite single-page application (SPA) styled with Tailwind CSS, designed for deployment on **Vercel**.
- **`backend/`**: A Node.js + Express.js REST API server with Helmet, CORS, Morgan, and Firebase Admin SDK integration, designed for deployment on **Render**.

```text
[ Browser / Mobile ]
        │
        ▼  HTTPS / REST JSON (Axios)
[ React + Vite Frontend (Vercel) ]
        │
        ▼  VITE_API_BASE_URL/health
[ Express.js API Backend (Render) ]
        │
        ▼  Firebase Admin SDK (Service Account Env Vars)
[ Cloud Firestore ]
```

## 2. Frontend Architecture

- **Layout Shell (`src/layouts/AppLayout.jsx`)**:
  - Collapsible desktop sidebar (`Sidebar.jsx`).
  - Sticky top header (`Topbar.jsx`) with global search placeholder, backend connection status pill, theme toggle, and profile/settings link.
  - Accessible mobile navigation drawer (`<dialog>` modal) and mobile bottom navigation bar (`MobileBottomNav.jsx`).
- **Theme System (`src/context/ThemeContext.jsx`)**:
  - Supports `light` (default), `dark`, and `system` modes.
  - Persists choice in `localStorage` under `railtrack-theme`.
  - Uses an inline head script in `index.html` plus `<meta name="color-scheme">` and CSS `color-scheme` rules to prevent theme flashing on load.
- **API Client (`src/services/apiClient.js`)**:
  - Centralized Axios instance configured with `VITE_API_BASE_URL` and an 8-second timeout.
  - `SystemStatusContext.jsx` checks `GET /api/health` on startup and exposes `connected`, `connecting`, or `unavailable` states.

## 3. Backend Architecture

- **`src/config/env.js`**: Loads `dotenv` and validates `PORT`, `NODE_ENV`, `FRONTEND_URL` (required in production), and optional Firebase credentials.
- **`src/config/firebase.js`**: Initializes Firebase Admin SDK only when credentials are present. Never crashes the server if unconfigured, and verifies actual Firestore connectivity (`listCollections()`) before reporting `"connected"`.
- **`src/app.js` & `src/server.js`**: Configures Helmet security headers, strict origin-checked CORS, Morgan logging, JSON parsing, `/api/health` route, 404 handler, centralized error handler, and graceful `SIGINT`/`SIGTERM` shutdown.

## 4. Future Firestore Collections Architecture (Planned — Not Created in Part 1)

In upcoming phases, Cloud Firestore will store the following top-level collections:

- **`users`**: User profile preferences, default home station, notification settings, and theme preference.
- **`saved_journeys`**: User-saved trips, PNR tracking entries, boarding/destination stations, and travel dates.
- **`favourites`**: Bookmarked trains and stations per user for quick dashboard access.
- **`notifications`**: Train delay alerts, platform change notifications, and PNR status change logs.
- **`api_providers`**: Admin-managed railway data provider configurations, priority order, and quota health.
- **`analytics_snapshots`**: Aggregated corridor punctuality and route performance metrics.
