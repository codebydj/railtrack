# RailTrack

**RailTrack** is a modern Indian Railway Tracking and Travel Companion platform inspired by Where is My Train and Google Maps.

> **Current Milestone:** Part 1 — Project Foundation

## Technology Stack

- **Frontend:** React 18, Vite, JavaScript, React Router, Tailwind CSS, Lucide React, Axios, Framer Motion
- **Backend:** Node.js, Express.js, JavaScript, Helmet, CORS, dotenv, Morgan
- **Database & Cloud:** Firebase Admin SDK & Cloud Firestore (prepared, optional in Part 1)
- **Deployment Targets:** Vercel (Frontend), Render (Backend)

## Monorepo Structure

```text
railtrack/
├── frontend/          # Independent React + Vite web application
├── backend/           # Independent Express.js REST API server
├── documentation/     # Architecture, setup guide, test report, changelog
├── .gitignore
├── package.json       # Root convenience scripts
└── README.md
```

## Quick Start (Windows PowerShell)

```powershell
# 1. Install dependencies for both apps
npm run install:all

# 2. Copy environment templates
Copy-Item backend\.env.example backend\.env
Copy-Item frontend\.env.example frontend\.env

# 3. Start backend (Terminal 1)
npm run dev:backend

# 4. Start frontend (Terminal 2)
npm run dev:frontend
```

- Frontend: `http://localhost:5173`
- Backend Health Check: `http://localhost:5000/api/health`

## Documentation

- [Architecture Overview](documentation/architecture.md)
- [Setup & Deployment Guide](documentation/setup-guide.md)
- [Phase 1 Test Report](documentation/phase-01-test-report.md)
- [Changelog](documentation/changelog.md)
