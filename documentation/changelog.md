# Changelog

## [0.2.0] - Part 2: Multi-Provider Railway API Engine

### Added
- Independent provider adapters for **Railway Engine**, **RailCore**, and **RailRadar** (`backend/src/providers/`).
- Feature-based Provider Selector, Failover Manager, Quota Manager (with atomic Firestore transactions), Circuit Breaker, Health Monitor, Request Deduplicator, and Smart Cache Manager (`backend/src/services/apiEngine/`).
- Internal `railwayService` interface (`backend/src/services/railway/railwayService.js`) and `/api/railway/providers*` diagnostic routes.
- 24 automated unit and integration tests across 6 suites (`backend/tests/`).
- Part 2 documentation (`api-providers.md`, `provider-capabilities.md`, `api-engine-architecture.md`, `failover-strategy.md`, `cache-policy.md`, `phase-02-test-report.md`).
- Version history & features added section at the end of `SettingsPage.jsx`.

## [0.1.0] - Part 1: Project Foundation

### Added
- Monorepo structure with independent `frontend/` and `backend/` applications.
- Express.js backend with `GET /api/health`, Helmet, strict origin CORS, Morgan logging, 404 handler, centralized error handler, and graceful shutdown.
- Centralized Firebase Admin SDK initialization module (`backend/src/config/firebase.js`) with graceful unconfigured mode and real Firestore connectivity verification.
- React 18 + Vite + Tailwind CSS frontend shell with collapsible desktop sidebar, mobile `<dialog>` navigation drawer, mobile bottom navigation, and top header.
- Working Light / Dark / System theme system with `localStorage` persistence and FOUC prevention.
- Initial pages and routes: `/`, `/map`, `/trains`, `/stations`, `/pnr`, `/journey-planner`, `/my-journeys`, `/favourites`, `/notifications`, `/insights`, `/settings`, and 404 fallback.
- Centralized Axios client (`apiClient.js`) and `SystemStatusContext` displaying live backend API and Firebase status.
- Deployment configuration (`frontend/vercel.json`) and comprehensive documentation in `documentation/`.
