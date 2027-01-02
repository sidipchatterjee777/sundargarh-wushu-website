# SDWA Website & ERP — Deployment Guide

## Recommended Topology (Same-Origin Reverse Proxy)
Prefer serving the built React SPA (`dist/`) and proxying `/api/*` to Express (`PORT=4000`) under the **same HTTPS origin** (e.g., `https://sundargarhwushu.org` + `/api/*`). This allows secure `httpOnly`, `SameSite=Lax` authentication cookies without cross-origin CSRF complexity.

If frontend and backend must live on separate origins, configure:
- `CLIENT_URL` on the API to the exact HTTPS frontend origin(s), comma-separated.
- `VITE_API_BASE_URL` at frontend build time to the exact HTTPS API origin.
- `COOKIE_SAME_SITE=none` (only when `NODE_ENV=production` over HTTPS).

## Required Backend Environment Variables (`server/`)
| Variable | Purpose | Production Notes |
|---|---|---|
| `NODE_ENV` | Runtime mode | Set to `production` |
| `PORT` | Express bind port | Host-provided or `4000` |
| `MONGODB_URI` | MongoDB Atlas SRV URI | Dedicated least-privilege DB user |
| `CLIENT_URL` | Allowed CORS origin(s) | Exact HTTPS origin(s), no wildcards |
| `JWT_SECRET` | HS256 signing key | Minimum 32 random bytes (enforced in prod) |
| `JWT_EXPIRES_IN` | Session lifetime | Recommended `7d` (invalidated server-side by `tokenVersion`) |
| `TRUST_PROXY` | Proxy hop count | Set `1` behind Render/Nginx/Cloudflare |
| `COOKIE_SAME_SITE` | Cookie policy | `lax` (same-origin) or `none` (HTTPS split-origin) |
| `CLOUDINARY_CLOUD_NAME` | Media uploads (optional) | Required for `/api/uploads/image` |
| `CLOUDINARY_API_KEY` | Media uploads (optional) | Keep strictly server-side |
| `CLOUDINARY_API_SECRET` | Media uploads (optional) | Keep strictly server-side |

## Build & Start Commands
- **Frontend:** `git lfs pull && pnpm install --frozen-lockfile && pnpm run build` -> serve `dist/` with SPA fallback to `index.html`.
- **Backend:** `cd server && npm ci --omit=dev && npm start` (verify `GET /api/health` returns `{"status":"ok","db":"connected"}`).

## Initial Production Database Bootstrap (Requires Written Approval)
Run once against the approved production database:
1. `node scripts/seedRoles.js` (seeds the 5 system roles without overwriting existing records).
2. `node scripts/verifyRoles.js` (confirms exact role slugs and restrictions).
3. `node scripts/createPlatformAdmin.js` (interactive CLI prompt; minimum 12-character password).
4. `node scripts/seedCms.js` (idempotent population of the 32 CMS collections).
5. Confirm `GET /api/cms/public` returns expected non-hidden records before DNS cutover.
