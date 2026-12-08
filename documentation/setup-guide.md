# RailTrack — Setup & Deployment Guide (Windows)

This guide walks through installing, running, configuring Firebase, and preparing RailTrack for Vercel and Render on **Windows 11** using **PowerShell** or **Command Prompt (CMD)**.

---

## 1. Prerequisites

- **Node.js** v18 or higher (tested on v22.17.0)
- **npm** (included with Node.js)
- **Git**

Verify in PowerShell:

```powershell
node -v
npm -v
git --version
```

---

## 2. Install Dependencies

From the project root (`d:\PROJECTS\railtrack`):

```powershell
npm run install:all
```

Or install each application independently:

```powershell
cd backend
npm install
cd ..\frontend
npm install
```

---

## 3. Configure Environment Variables

### Backend (`backend\.env`)

Copy the example file:

```powershell
Copy-Item backend\.env.example backend\.env
```

Default values in `backend\.env`:

```env
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

### Frontend (`frontend\.env`)

Copy the example file:

```powershell
Copy-Item frontend\.env.example frontend\.env
```

Default value in `frontend\.env`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

> **Security Note:** Never commit `.env` files or Firebase service account JSON files to Git. Both are listed in `.gitignore`.

---

## 4. Run Locally

Open two PowerShell terminals in `d:\PROJECTS\railtrack`:

**Terminal 1 — Start Backend:**
```powershell
npm run dev:backend
```

**Terminal 2 — Start Frontend:**
```powershell
npm run dev:frontend
```

Open `http://localhost:5173` in your browser.

---

## 5. Test API Health

With the backend running, test the health endpoint in PowerShell:

```powershell
Invoke-RestMethod -Uri http://localhost:5000/api/health
```

Expected JSON output (when Firebase is not yet configured):

```json
{
  "success": true,
  "application": "RailTrack",
  "status": "healthy",
  "timestamp": "2026-12-08T...",
  "environment": "development",
  "services": {
    "api": "online",
    "firebase": "not_configured"
  }
}
```

---

## 6. Configure Firebase (Optional in Part 1)

1. Go to [Firebase Console](https://console.firebase.google.com/) and create a project (e.g., `railtrack-app`).
2. Enable **Cloud Firestore** in your chosen region (e.g., `asia-south1` Mumbai).
3. Go to **Project Settings → Service Accounts → Generate new private key**.
4. Open the downloaded JSON file **locally** (never commit it) and copy these three values into `backend\.env`:
   - `FIREBASE_PROJECT_ID` (`project_id`)
   - `FIREBASE_CLIENT_EMAIL` (`client_email`)
   - `FIREBASE_PRIVATE_KEY` (`private_key`, keep `\n` escaped in quotes)
5. Restart the backend and check `GET /api/health` — `services.firebase` will now report `"connected"` after verifying Firestore connectivity.

---

## 7. Preparing for Deployment

### Frontend → Vercel
- **Root Directory:** `frontend`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Environment Variable:** `VITE_API_BASE_URL=https://your-render-backend.onrender.com/api`
- `frontend/vercel.json` is already configured with SPA rewrites so refreshing nested routes (e.g. `/map`, `/pnr`) does not return 404.

### Backend → Render
- **Root Directory:** `backend`
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Environment Variables:**
  - `NODE_ENV=production`
  - `FRONTEND_URL=https://your-vercel-app.vercel.app`
  - `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`
- Render automatically injects `PORT`, which `backend/src/config/env.js` reads via `process.env.PORT`.
