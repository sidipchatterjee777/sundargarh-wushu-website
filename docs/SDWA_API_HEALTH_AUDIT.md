# SDWA Website & ERP — API Health, Latency & Security Probe Audit

**Audit Date:** 2 January 2027  
**Direct Backend:** `http://localhost:4000` (Express 5 + MongoDB `sdwa_dev_local`)  
**Vite Proxy:** `http://localhost:8443/api`  
**Total Live Probes:** **42+ non-destructive HTTP checks** (27 unauthenticated/security + 15 deep timing/edge-case + 22 authenticated Admin reads in Chrome).

---

## 1. Deep Health, Latency & Edge-Case Matrix (`probe_api_deep.mjs`)

| Method & Endpoint | Scenario | Status | Latency | Payload | Stack Leak? | Result |
|---|---|---:|---:|---:|---|---|
| `GET /api/health` | Direct (`:4000`) | `200` | `142 ms` | `32 B` | No | **PASS** |
| `GET /api/health` | Proxy (`:8443`) | `200` | `99.5 ms` | `32 B` | No | **PASS** |
| `GET /api/cms/public` | Direct (`:4000`) | `200` | `81.4 ms` | `45,817 B` | No | **PASS** |
| `GET /api/cms/public` | Proxy (`:8443`) | `200` | `99.3 ms` | `45,817 B` | No | **PASS** |
| `GET /api/cms/public` | Repeat timing check | `200` | `87.2 ms` | `45,817 B` | No | **PASS** *(no explicit `Cache-Control` — `DEF-018`)* |
| `OPTIONS /api/auth/login` | Allowed origin (`http://localhost:8443`) | `204` | `67.2 ms` | `0 B` | No | **PASS** |
| `OPTIONS /api/auth/login` | Untrusted origin (`https://evil.example`) | `403` | `66.3 ms` | `1,171 B` | **Yes (dev)** | **PASS** *(see `DEF-002`)* |
| `POST /api/auth/login` | Malformed JSON (`{bad json`) | `400` | `82.0 ms` | `1,046 B` | **Yes (dev)** | **PASS** *(see `DEF-002`)* |
| `POST /api/auth/login` | `1.1 MB` body (`> 1mb` limit) | `413` | `75.3 ms` | `1,204 B` | **Yes (dev)** | **PASS** *(see `DEF-002`)* |
| `GET /api/admin/users/not-an-objectid` | Unauthenticated | `401` | `57.2 ms` | `54 B` | No | **PASS** |
| `GET /api/cms/nonexistent-key` | Unauthenticated | `401` | `57.5 ms` | `54 B` | No | **PASS** |
| `POST /api/auth/register` | Must not exist | `404` | `73.2 ms` | `78 B` | No | **PASS** |
| `PATCH /api/messages/000000000000000000000001` | Must not exist | `404` | `75.7 ms` | `99 B` | No | **PASS** |
| `GET /api/auth/me` | Spoofed `X-Role` / `X-Permissions` | `401` | `60.0 ms` | `54 B` | No | **PASS** |
| `GET /api/admin/roles` | Forged cookie JWT | `401` | `63.4 ms` | `72 B` | No | **PASS** |

### Verified HTTP Response Security Headers (All Responses)
- `X-Powered-By`: *removed (`null`)*
- `X-Content-Type-Options`: `nosniff`
- `X-Frame-Options`: `SAMEORIGIN`
- `Strict-Transport-Security`: `max-age=31536000; includeSubDomains`
- `Referrer-Policy`: `no-referrer`
- `Content-Security-Policy`: *present* (`true`)

---

## 2. Public Validation & Unauthenticated Guard Matrix (`27` Probes)

| Category | Endpoints Verified | Expected | Actual | Result |
|---|---|---|---|---|
| Health & CORS | `GET /api/health` (direct, proxy, allowed origin, untrusted origin) | `200`/`403` | `200`/`200`/`200`/`403` | **PASS** |
| Unknown API route | `GET /api/does-not-exist` | `404` JSON | `404` JSON | **PASS** |
| Public CMS payload | `GET /api/cms/public` | `200`, `0` hidden leaks | `13` `one`, `16` `many`, `0` hidden, `videos` excluded | **PASS** |
| Login validation | `POST /api/auth/login` (empty, bad email) | `400` field errors | `400` with `errors.email`/`errors.password` | **PASS** |
| Enquiry validation | `POST /api/messages` (empty, invalid block/topic) | `400` validation error | `400` required / valid-block message | **PASS** |
| Unauth Auth APIs | `GET /api/auth/me`, `POST /api/auth/change-password` | `401` | `401` | **PASS** |
| Unauth Admin APIs | `GET /api/admin/permissions/registry`, `GET/POST /api/admin/roles`, `GET/POST /api/admin/users`, `GET/POST /api/admin/org-units`, `GET /api/admin/audit-logs` | `401` | `401` (8/8) | **PASS** |
| Unauth CMS APIs | `GET /api/cms/news`, `PUT /api/cms/hero`, `POST /api/cms/news` | `401` | `401` (3/3) | **PASS** |
| Unauth Enquiry & Upload APIs | `GET /api/messages`, `DELETE /api/messages/...`, `GET /api/uploads/status`, `POST /api/uploads/image` | `401` | `401` (4/4) | **PASS** |

---

## 3. Authenticated Admin Browser APIs (Chrome Pass 2 — Platform Admin)
- **Total authenticated requests observed:** **`22`** across all 8 Admin tabs (`cms/news`, `uploads/status`, `messages`, `admin/users`, `admin/roles`, `admin/permissions/registry`, `admin/org-units`, `admin/audit-logs?limit=100`, `auth/me`).
- **Status codes:** **All `200` / `304`** (`0` `4xx`, `0` `5xx`, `0` CORS/proxy errors, `0` slow/stalled requests).
- **Duplicate observation:** Standard React 19 `StrictMode` double-invocation in dev (`DEF-013`). `admin/org-units` was fetched 6 times across Users, Roles & Org Units tab switches.

---

## 4. Known API Limitations
- `POST /api/uploads/image` returns `503` (missing Cloudinary env vars) and `501` adapter stub (`DEF-005`).
- Error handler returns stack traces on `400`/`403`/`413` when `NODE_ENV` is unset (`DEF-002`).
- `GET /api/cms/public` has no explicit `Cache-Control` header (`DEF-018`).
