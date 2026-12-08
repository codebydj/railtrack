export const API_CONFIG = {
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
  timeout: 8000,
};

export const APP_INFO = {
  name: 'RailTrack',
  tagline: 'Indian Railway Tracking & Travel Companion',
  version: '0.2.0',
  phase: 'Part 2 — Multi-Provider Railway API Engine',
};

export const VERSION_HISTORY = [
  {
    version: '0.2.0',
    title: 'Part 2 — Multi-Provider Railway API Engine',
    features: [
      'Independent adapters for Railway Engine, RailCore, and RailRadar',
      'Feature-based provider selection and automatic failover manager',
      'Per-provider quota tracking, circuit breaker, and health monitor',
      'Smart caching with request deduplication and freshness metadata',
      'Internal /api/railway/providers diagnostic routes (no exposed secrets)',
    ],
  },
  {
    version: '0.1.0',
    title: 'Part 1 — Project Foundation',
    features: [
      'React + Vite + Tailwind CSS responsive shell and 12 initial routes',
      'Light, Dark, and System theme persistence without FOUC',
      'Express.js REST API foundation with Helmet, CORS, and /api/health',
      'Centralized Firebase Admin SDK setup and deployment configs',
    ],
  },
];
