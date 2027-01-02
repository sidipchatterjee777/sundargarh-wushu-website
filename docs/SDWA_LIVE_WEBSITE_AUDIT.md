# SDWA Website & ERP — Complete Live Website Technical & Functional Audit

**Audit Date:** 2 January 2027  
**Project Location:** `D:\wushu\WUSHU_ERP\figma layout code`  
**GitHub Repository:** `https://github.com/sidipchatterjee777/sundargarh-wushu-website`  
**Frontend URL:** `http://localhost:8443/` (Vite 8 dev server, proxying `/api` → `:4000`)  
**Backend URL:** `http://localhost:4000/` (Express 5)  
**Database:** Local isolated MongoDB `127.0.0.1:27017/sdwa_dev_local` (Atlas untouched)  
**Audit Mode:** Strictly read-only (zero source edits, zero `.env*` edits, zero DB mutations, zero Git commits/pushes)

### Companion Audit Reports
- [SDWA_DEFECT_REGISTER.md](SDWA_DEFECT_REGISTER.md) — Complete P0–P3 defect register with root causes, line numbers, repro steps & regression risk
- [SDWA_BROWSER_TEST_RESULTS.md](SDWA_BROWSER_TEST_RESULTS.md) — Full Google Chrome Pass 1 (logged out) + Pass 2 (Platform Admin + `360×800`) results
- [SDWA_SECURITY_RBAC_AUDIT.md](SDWA_SECURITY_RBAC_AUDIT.md) — 5-role RBAC hierarchy, `142` vs `165` permissions analysis, OWASP checks & audit log integrity
- [SDWA_API_HEALTH_AUDIT.md](SDWA_API_HEALTH_AUDIT.md) — Latency, security headers, edge cases, unauthenticated matrix & 22 authenticated Admin reads

---

## 1. Executive Summary

A full-stack, live Google Chrome audit was conducted across the **Sundargarh District Wushu Association (SDWA) Website & ERP** covering architecture, environment health, MongoDB indexes/integrity, all **9 public routes**, `/abc` 404, `/login` ↔ `/admin` flows, **all 8 authenticated Admin Dashboard tabs** (as `SDWA Platform Admin`, Rank `100`), Homepage 3D carousel auto-rotation/hover-pause/modal behavior, **5 responsive viewports** (`1920×1080`, `1366×768`, `768×1024`, `390×844`, `360×800`), console/network inspection, deep API probing, and automated test suites.

### Overall Summary Matrix

| Category | Status | Findings |
|---|---|---|
| **Frontend** | **PARTIAL** | React 19 + TS + Vite 8 + Tailwind v4 clean (`eslint`, `tsc`, `build`, `check:size` all PASS); local `oxfmt` CRLF fail (`DEF-001`) & a11y DOM attributes (`DEF-015`) |
| **Backend** | **PASS** | Express 5 modular architecture (`<= 400` lines), zero 5xx, proper validation/404/413; dev error handler emits stack traces on 4xx (`DEF-002`) |
| **MongoDB** | **PASS** | Isolated `sdwa_dev_local` healthy; `0` orphan user refs, `0` duplicate CMS keys, proper indexes; metadata nulls (`DEF-003`/`004`) & `contactmessages` index note (`DEF-018`) |
| **Authentication** | **PASS** | `HttpOnly` cookie, `HS256` JWT, `tokenVersion` revocation, login rate limiter, `/login` ↔ `/admin` redirects & inline field validation verified live |
| **RBAC** | **PASS** | 5 system roles, `canActOnRole`, org subtree isolation, field ACLs, Platform Admin live verified; lower-role browser matrix `NOT TESTED`; `142` vs `165` UI display mismatch (`DEF-014`) |
| **CMS** | **PARTIAL** | 32 editable sections, `GET /api/cms/public` leaks `0` hidden items (`3` hidden videos excluded); Cloudinary upload returns `503`/`501` stub (`DEF-005`); `partners`/`testimonials` empty (`DEF-006`) |
| **Public Website** | **PASS** | All 9 routes + `/abc` 404 + carousel + ticker + theme persistence + direct refresh PASS in live Chrome; minor framing/copy (`DEF-011`, `DEF-012`) |
| **Admin Dashboard** | **PASS** | All 8 tabs rendered cleanly live as Platform Admin with `22/22` APIs `200`/`304`; write mutations `NOT EXECUTED` (safety rule); search truncation (`DEF-016`) |
| **Responsive UI** | **FAIL** | `1920`, `1366`, `768` PASS; **`360×800` clips mobile hamburger button ~90% off-screen (`DEF-010` P1)**, `390×844` protrudes ~6–8px, native pill scrollbars (`DEF-016`), arrow overlap (`DEF-017`) |
| **Security** | **PASS** | `0` prod vulnerabilities, Helmet/HSTS/CSP/nosniff, spoofed headers & forged JWT rejected, `0` secret leaks in audit logs; dev 4xx stack traces (`DEF-002`) |
| **Automated Tests** | **PASS** | Backend **41/41** (incl. real MongoDB), Frontend **45/45** (`16/16` files), `check:size` **170/170**; local `oxfmt` fails CRLF (`DEF-001`), jsdom `ERR_INVALID_URL` noise (`DEF-007`) |

---

## 2. Current Git Branch & Commit
- **Branch:** `docs/sdwa-production-handover...origin/docs/sdwa-production-handover`
- **HEAD Commit:** `b6e547a` (`docs: add production deployment, admin, RBAC, backup, maintenance, checklist & master completion report`)
- **Prior Stack:** `1d7e47e` (`chore/production-hardening`) ← `dede962` (`chore(ci)`) ← `1062bf3` (`test(server)`) ← `fbecef7` (`refactor(server)`)
- **Working Tree:** Only untracked audit markdown files generated during this session (zero tracked code modifications).

---

## 3. Project Architecture Overview

```mermaid
flowchart LR
  subgraph Client["React 19 + Vite 8 (:8443)"]
    Public["9 Public Routes + /abc 404"]
    AuthUI["/login + ProtectedRoute + AuthContext"]
    AdminUI["/admin (8 Tabs, Lazy Chunk)"]
  end

  subgraph Proxy["Vite Dev Proxy /api"]
    VP["http://localhost:4000"]
  end

  subgraph Server["Express 5 API (:4000)"]
    MW["helmet -> cors -> json(1mb) -> cookieParser"]
    Routes["health | auth | cms | messages | uploads | admin/*"]
    Guards["requireAuth (JWT + tokenVersion) -> requirePermission -> rbacHierarchy"]
    Err["apiNotFoundHandler -> errorHandler"]
  end

  subgraph DB["MongoDB (:27017/sdwa_dev_local)"]
    Users["users (2)"]
    Roles["roles (5)"]
    Orgs["organisationunits (6)"]
    CMS["cmsentries (102)"]
    Msgs["contactmessages (0)"]
    Audit["auditlogs (19)"]
  end

  Public --> VP
  AuthUI --> VP
  AdminUI --> VP
  VP --> MW --> Routes --> Guards
  Routes --> Err
  Guards --> Users & Roles & Orgs & CMS & Msgs & Audit
```

---

## 4. Environment Health
- **Node.js:** `v26.15.0` | **npm:** `12.2.3` | **pnpm:** `12.28.0`
- **Env Isolation (`server/src/config/env.js`):** Non-production loads `.env.local` before `.env` with `override: false`. Confirmed `MONGODB_URI` targets isolated local `127.0.0.1:27017/sdwa_dev_local` (no Atlas references).
- **Running Services (reused without duplicates):**
  - Express backend: `http://localhost:4000` (daemon `task-3616`) — `GET /api/health` → `200` `{"status":"ok","db":"connected"}`
  - Vite frontend: `http://localhost:8443/` (daemon `task-3617`) — `/api/health` via proxy → `200` `{"status":"ok","db":"connected"}`
  - MongoDB: `127.0.0.1:27017` — active, reachable, healthy
  - Google Chrome: `PID 17100` (`127.0.0.1:9222`, `DevToolsActivePort` present) — reused cleanly
- **Branding (`index.html`):** Title `"Sundargarh District Wushu Association"`, official `/favicon.png` (`200`), OG meta tags intact.

---

## 5. Frontend Audit
- **Architecture:** Modular React 19 + TypeScript + Tailwind v4 with custom router (`src/router`), lazy-loaded `LoginPage` (`4.90 kB` / `1.97 kB` gzip) and `AdminPage` (`126.10 kB` / `25.93 kB` gzip), main bundle `376.95 kB` (`100.14 kB` gzip).
- **State & Async UX:** `useAsyncData`, loading/error/retry states (`PageAsyncState`), `useDialogFocus` focus trap + Escape close, `AuthContext` cookie session restoration.
- **Formatting / Tooling:** `eslint src` (`0` errors/warnings), `tsc --noEmit` (`0` errors), `check:size` (`170/170` files `<= 400` lines). Local `oxfmt --check src` fails on Windows CRLF checkout (`DEF-001`).

---

## 6. Backend Audit
- **Architecture:** Express 5 cleanly decomposed under `server/src/` (`config/`, `controllers/`, `middleware/`, `models/`, `routes/`, `services/`, `utils/`), every file `<= 400` lines.
- **Middleware Chain (`server/src/index.js`):** `x-powered-by` disabled, explicit `TRUST_PROXY` (disabled by default in local dev), `helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } })`, CORS allowlist with `credentials: true`, `express.json({ limit: '1mb' })`, `cookieParser()`.
- **Validation & Errors:** Centralized `apiNotFoundHandler` + `errorHandler` (`server/src/middleware/errorHandler.js`). Production suppresses stacks; non-production currently includes stack traces on expected `4xx` errors (`DEF-002`).

---

## 7. Database Connectivity & Integrity (`sdwa_dev_local`)

| Collection | Docs | Indexes | Referential / Integrity Check |
|---|---:|---|---|
| `auditlogs` | `19` | `_id_`, `actor_1`, `action_1`, `targetType_1`, `orgUnit_1`, `status_1`, `createdAt_-1` | `0` secret leaks (verified across initial 18 events) |
| `cmsentries` | `102` | `_id_`, `resourceKey_1`, unique `resourceKey_1_itemId_1` | `13` `one` + `89` `many`, `3` hidden (`videos`), **`0` duplicates** |
| `contactmessages` | `0` | `_id_` only | Clean inbox; recommend `createdAt_-1` index (`DEF-018`) |
| `organisationunits` | `6` | `_id_`, unique `code_1`, `parent_1` | `SDWA-HQ` root + 4 blocks + `SDWA-TECH`, all `isActive: true` |
| `roles` | `5` | `_id_`, unique `name_1`, unique `slug_1` | All `isSystemRole: true`, `authorityRank: null`, `orgScope: null` (`DEF-003`) |
| `users` | `2` | `_id_`, unique `email_1`, `orgUnit_1` | **`0` orphan roles**, **`0` orphan orgs**; `tokenVersion: null`, `orgUnit: null` (`DEF-004`) |

---

## 8. Public Website Results
All **9 public routes** (`/`, `/about`, `/dojos`, `/events`, `/gallery`, `/achievements`, `/news`, `/faqs`, `/contact`) plus `/abc` 404 passed live Chrome verification with direct refresh, working filters, calendar navigation (`January 2027` → `December 2026`), accordion toggles, modals + `Escape` close, ticker pause/resume, theme toggle persistence across reloads, footer `Admin Login` link, `13/13` images loaded cleanly on `/`, and `0` hidden video leaks on `/gallery`. See [SDWA_BROWSER_TEST_RESULTS.md](SDWA_BROWSER_TEST_RESULTS.md).

### Homepage 3D Carousel Verification (`1366×768`)
- Auto-rotation (`4500 ms` interval): **PASS** (advanced automatically during ~6.5s wait).
- Hover pause (`onMouseEnter`/`onMouseLeave`): **PASS** (stayed pinned across ~7s wait).
- Prev / Next arrows: **PASS**.
- Modal open pauses rotation (`modalCard !== null`): **PASS** (remained pinned across ~6.5s wait).
- Modal close on `Escape` & focus return: **PASS**.

---

## 9. Authentication Results
- Logged-out `/admin` redirect → `/login`: **PASS**
- Logged-in `/login` redirect → `/admin`: **PASS**
- Empty field validation, invalid email format validation, `Show`/`Hide` password toggle: **PASS**
- Generic `401` credential feedback anchored under Password (`LoginPage.tsx` lines 63–69) to prevent email enumeration: **PASS** (intentional security design)
- No public `/api/auth/register` endpoint (`404`): **PASS**
- Session revocation (`tokenVersion`), cookie flags, login rate limiter: **PASS** *(automated unit + real-MongoDB integration)*
- Live logout execution: **NOT EXECUTED** (active user session intentionally preserved)

---

## 10. Admin Dashboard Results (Live Chrome as `SDWA Platform Admin`)
All **8 tabs** (`Overview`, `Website Content`, `Enquiries`, `Users & Access`, `Roles & Permissions`, `Organisation Units`, `Audit Logs`, `My Account (165)`) loaded cleanly with **`22/22` API requests returning `200`/`304`**, zero JS errors, self-deactivation/delete guards active on `YOU`, and root `SDWA-HQ` protected from deletion. Write/delete mutations were intentionally **`NOT EXECUTED`** per audit safety rules.

---

## 11. RBAC & Security Results
Full details in [SDWA_SECURITY_RBAC_AUDIT.md](SDWA_SECURITY_RBAC_AUDIT.md). Summary: **0 P0 vulnerabilities**. All 17 unauthenticated protected endpoints returned `401`. Spoofed `X-Role`/`X-Permissions` headers and forged JWT cookies returned `401`. `npm audit --omit=dev` reported **`0` vulnerabilities**. Root cause of `Platform Admin` card (`142`) vs session header (`165`) confirmed (`resolveEffectivePermissions` merges `ALL_REGISTRY_PERMISSION_KEYS`, count = **`165`**).

---

## 12. CMS Results
- 32 CMS resource keys (`13` singletons + `19` lists) enforced by dynamic permission middleware.
- `GET /api/cms/public` returns `13` `one` + `16` `many` keys (`45,817 bytes`, `81–99 ms`, `0` hidden leaks; `videos` excluded; `partners`/`testimonials` empty).
- Cloudinary upload (`server/src/routes/uploads.js`) returns `503` (missing credentials) and `501` stub adapter (`DEF-005`).

---

## 13. Responsive Testing Results
- `1920 × 1080` (`/`): **PASS**
- `1366 × 768` (`/`, `/admin`): **PASS**
- `768 × 1024` (`/`): **PASS**
- `390 × 844` (`/`, `/contact`, `/login`): **FAIL** — hamburger button protrudes ~6–8px past navbar capsule (`DEF-010`)
- `360 × 800` (all 10 routes): **FAIL (P1)** — hamburger button clipped **~90% off-screen** (~10–12px sliver visible), making mobile navigation nearly unusable (`DEF-010`); filter pill native scrollbars (`DEF-016`); carousel arrow edge overlap (`DEF-017`)

---

## 14. Browser Console & 15. Network Findings
- **JS/React runtime errors, CORS errors, proxy errors, broken assets:** **`0` observed** across all public & admin tabs.
- **Expected logged-out `401`:** `GET /api/auth/me` returns `401` while signed out.
- **Dev StrictMode duplicates:** `GET /api/auth/me` and `/api/admin/*` mount fetches fire twice in dev (`DEF-013`). `admin/org-units` fired 6 times across Users/Roles/Org Units tab switches.
- **DOM / a11y issues:** `/contact` (`6` fields) and `/admin` (`10` fields) lack `id`/`name`; `My Account` password form lacks `autocomplete` attributes (`DEF-015`).
- **Third-party noise:** `chrome-extension://efaidnbmnnnibpcajpcglclefindmkaj/...` belongs to Adobe Acrobat Chrome extension (unrelated to SDWA).

---

## 16. Automated Test Results

| Command | Exit Code | Result | Details |
|---|---:|---|---|
| `pnpm run format:check` (`oxfmt --check src`) | `1` | **FAIL** | `81` files flagged due to Windows `core.autocrlf=true` CRLF checkout (`DEF-001`) |
| `pnpm run lint` (`eslint src`) | `0` | **PASS** | `0` errors, `0` warnings |
| `pnpm run typecheck` (`tsc --noEmit`) | `0` | **PASS** | `0` errors |
| `pnpm run test` (`vitest run`) | `0` | **PASS** | **16 / 16 test files**, **45 / 45 tests passed** *(benign jsdom `ERR_INVALID_URL` stderr — `DEF-007`)* |
| `pnpm run check:size` (`node scripts/check-size.mjs`) | `0` | **PASS** | **170 / 170 source files** `<= 400` lines |
| `pnpm run build` (`vite build`) | `0` | **PASS** | Built in `412 ms` (`index.js` `376.95 kB` / `100.14 kB` gzip) |
| `cd server && npm test` | `0` | **PASS** | **41 / 41 passed**, `0` fail, `0` skipped (incl. real MongoDB integration) |
| `cd server && npm audit --omit=dev` | `0` | **PASS** | **`0` vulnerabilities** (`107` prod deps) |

---

## 17. Defect Register Summary & 18. Risk Assessment
See [SDWA_DEFECT_REGISTER.md](SDWA_DEFECT_REGISTER.md) for all **17 active items** (`0` P0, `1` P1, `2` P2, `14` P3). Highest user-facing risk is **`DEF-010` (P1)** on `360px`/`390px` phones. Highest feature gap is **`DEF-005` (P2)** Cloudinary media upload.

---

## 19. Recommended Repair Order
1. **Batch 1 (Mobile Header Hotfix — P1):** Fix `DEF-010` in `src/styles/layout.css` (plus optional `DEF-016`/`DEF-017` mobile polish) and re-verify `360×800` & `390×844` in Chrome.
2. **Batch 2 (CI & Security Hygiene — P2/P3):** Fix `DEF-001` (`.gitattributes` LF rule), `DEF-002` (suppress `stack` on 4xx in `errorHandler.js`), `DEF-015` (`id`/`name` + `autocomplete` a11y fixes), and `DEF-007` (jsdom fetch mocks).
3. **Batch 3 (UX Polish & Clarity — P3):** Fix `DEF-011` (portrait framing), `DEF-012` (conditional Gallery subtitle), `DEF-014` (`142` vs `165` Platform Admin role card display).
4. **Batch 4 (Media & Data Prep — P2/P3):** Complete `DEF-005` Cloudinary signed upload adapter once credentials are provisioned; persist `authorityRank`/`orgScope` (`DEF-003`), backfill user `orgUnit`/`tokenVersion` (`DEF-004`), add `contactmessages.createdAt` index (`DEF-018`), and confirm `partners`/`testimonials` content (`DEF-006`).
5. **Batch 5 (Lower-Role UAT & Release Gate):** Live browser test non-Platform roles (`Association Admin`, `Coordinator`, `Editor`, `Enquiry Desk`), verify production build single-fetch (`DEF-013`), merge PR stack after green Ubuntu CI, and plan Atlas cutover.

---

## 20. Final Project Health Assessment & Required Summary (A–L)

- **A. Total active defects/recommendations discovered:** **17** *(plus resolved `DEF-009` retained in audit trail)*
- **B. Defects by severity:** **P0: `0` | P1: `1` | P2: `2` | P3: `14`**
- **C. Total pages/tabs inspected:** **19** (`9` public routes + `/abc` 404 + `/login` + `8` authenticated `/admin` tabs)
- **D. Total workflows tested:** **25+** (navigation, direct refreshes, theme persistence, ticker, 3D carousel auto-rotate/hover-pause/arrows/modal/Escape, dojo/achievement/news/gallery filters, event calendar prev/next & sub-tabs, FAQ accordion, contact validation, login validation & toggle, `/login`↔`/admin` guards, all 8 admin tab loads, 42+ live API probes, 5 responsive viewports)
- **E. Total automated tests passed / failed:** **86 passed / 0 failed** (`45/45` frontend + `41/41` backend; `oxfmt` formatting check failed separately on Windows CRLF)
- **F. Critical security findings (P0):** **None (`0`).**
- **G. Features working correctly:** All 9 public pages, 3D carousel & modal pause, ticker, theme persistence, `/abc` 404, auth guards & inline login errors, all 8 admin tabs (read-only), 32-key CMS public filtering (`0` hidden leaks), enquiry validation, Helmet/HSTS/CORS/JWT/RBAC enforcement, MongoDB integrity & indexes, automated test suites.
- **H. Features requiring repair:** Shared mobile navbar capsule at `360×800`/`390×844` (`DEF-010`), Cloudinary upload adapter (`DEF-005`), Windows CRLF `.gitattributes` (`DEF-001`), dev 4xx stack trace (`DEF-002`), portrait crop & copy (`DEF-011`/`012`), `142` vs `165` count clarity (`DEF-014`), form a11y attributes (`DEF-015`), mobile filter scrollbars & carousel arrow overlap (`DEF-016`/`017`).
- **I. Features not tested / skipped & why:** Admin create/edit/delete/logout write mutations (`NOT EXECUTED` to protect existing DB records and active user session); live browser sessions as the 4 lower-privilege roles (`NOT TESTED` — only Platform Admin session was active); live Cloudinary upload (`BLOCKED` — credentials missing & `501` stub); production build single-fetch verification (`NOT TESTED`); GitHub PR merges & Atlas cutover (human approval required).
- **J. Recommended order of implementation:** Batch 1 (`DEF-010` P1) → Batch 2 (`DEF-001`/`002`/`015`/`007`) → Batch 3 (`DEF-011`/`012`/`014`) → Batch 4 (`DEF-005`/`003`/`004`/`018`/`006`) → Batch 5 (lower-role UAT & PR merges).
- **K. Estimated repair complexity:** **Low–Medium** (Batch 1–3 are small, isolated CSS/TSX/config edits; only `DEF-005` Cloudinary integration is Medium).
- **L. Overall project health score:** **`87.5 / 100` (`~88%`)** — Transparent weighted rubric:

| Category | Weight | Earned | Basis |
|---|---:|---:|---|
| Frontend | 10 | 9.0 | Build/TS/ESLint/size PASS; CRLF `oxfmt` (`-0.5`), a11y (`-0.5`) |
| Backend | 10 | 9.5 | Modular Express 5, zero 5xx; dev 4xx stack (`-0.5`) |
| MongoDB | 10 | 9.5 | Clean integrity/indexes; minor metadata/index (`-0.5`) |
| Authentication | 10 | 9.5 | Cookie/JWT/revocation/validation strong; logout not live-executed (`-0.5`) |
| RBAC | 10 | 9.0 | Tests + PA live strong; lower roles untested live + `142`/`165` (`-1.0`) |
| CMS | 10 | 7.5 | 32-section editor & filtering work; Cloudinary `503`/`501` (`-2.0`), empty lists (`-0.5`) |
| Public Website | 10 | 9.5 | All 9 routes + carousel PASS; minor crop/copy (`-0.5`) |
| Admin Dashboard | 10 | 9.0 | All 8 tabs live PASS (`22/22` `200`/`304`); writes skipped + polish (`-1.0`) |
| Responsive UI | 10 | 6.0 | Desktop/tablet PASS; **`360×800` P1 header clip (`-3.0`)**, polish (`-1.0`) |
| Security | 5 | 4.5 | `0` vulns, strong headers/guards; dev 4xx stack (`-0.5`) |
| Automated Tests | 5 | 4.5 | `86/86` pass; `oxfmt` CRLF + jsdom noise (`-0.5`) |
| **Total** | **100** | **87.5** | **Ready for fixes; NOT yet approved for production cutover** |

> **STOP CONDITION RESPECTED:** No application fixes, database mutations, commits, or pushes have been made. Waiting for your explicit approval before beginning repairs.
