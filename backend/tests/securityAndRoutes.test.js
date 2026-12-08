import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import app from '../src/app.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

describe('Security & Internal Railway API Routes', () => {
  it('exposes /api/railway/providers* routes without leaking any API keys', async () => {
    const server = app.listen(0);
    const { port } = server.address();

    try {
      const endpoints = [
        '/api/railway/providers',
        '/api/railway/providers/health',
        '/api/railway/providers/usage',
        '/api/railway/providers/capabilities',
      ];

      for (const endpoint of endpoints) {
        const res = await fetch(`http://localhost:${port}${endpoint}`);
        assert.equal(res.status, 200);
        const rawText = await res.text();
        const json = JSON.parse(rawText);
        assert.equal(json.success, true);
        assert.equal(/apiKey|x-api-key|X-RailCore-Key|rk_live|rg_/i.test(rawText), false);
      }
    } finally {
      server.close();
    }
  });

  it('contains no provider API key env references or user auth routes in frontend', () => {
    const frontendSrc = path.resolve(__dirname, '../../frontend/src');
    const files = [];
    const walk = (dir) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else files.push(full);
      }
    };
    walk(frontendSrc);

    for (const file of files) {
      const content = fs.readFileSync(file, 'utf8');
      assert.equal(content.includes('RAILWAY_ENGINE_API_KEY'), false);
      assert.equal(content.includes('RAILCORE_API_KEY'), false);
      assert.equal(content.includes('RAILRADAR_API_KEY'), false);
      assert.equal(content.includes('VITE_RAILWAY_'), false);
    }

    const routesFile = fs.readFileSync(path.join(frontendSrc, 'routes/AppRoutes.jsx'), 'utf8');
    assert.equal(/\/login|\/register|\/signup/i.test(routesFile), false);
  });
});
