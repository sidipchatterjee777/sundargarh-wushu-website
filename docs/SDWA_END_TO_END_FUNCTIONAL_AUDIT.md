# SDWA Website & ERP — End-to-End Functional Audit Report

**Audit Date:** 2 January 2027  
**Auditor Role:** QA, Full-Stack & Application Security Audit (Read-Only)  
**Repository:** `https://github.com/sidipchatterjee777/sundargarh-wushu-website`  
**Project Root:** `D:\wushu\WUSHU_ERP\figma layout code`  
**Audited Branch / Commit:** `docs/sdwa-production-handover` (`b6e547ade0e3af1c101c23b5ef862fc56abc1dcc`)  
**Audit Mode:** Strictly read-only (no source files, `.env*`, Git state, or database records were modified; Atlas was never contacted).

---

## A. Executive Summary

This report records the verified end-to-end functional status of the **Sundargarh District Wushu Association (SDWA) Website & ERP** across environment health, public APIs, security controls, automated tests, and live browser QA availability.

| Audit Area | Overall Status | Evidence Basis |
|---|---|---|
| **Environment, Local DB Isolation & Dev Servers** | **PASS** | Live `:4000`, `:8443`, `:27017/sdwa_dev_local` verified |
| **Live Public HTTP & Security API Matrix** | **PASS** | 27 non-destructive HTTP probes across `:4000` & `:8443` proxy |
| **Backend Automated & Real-MongoDB Integration Suite** | **PASS** | `node --test`: **41 / 41 passed** (`0` fail, `0` skipped) |
| **Frontend Lint, Typecheck, Tests, Size Guard & Build** | **PASS** | `eslint`, `tsc`, `vitest` (**45 / 45**), `check:size` (170/170), `vite build` |
| **Frontend Formatting Check (`oxfmt --check src`)** | **FAIL** | Local Windows `core.autocrlf=true` converts LF to CRLF (81 files) |
| **Public Website Interactive Live Browser QA** | **PASS** *(minor defects)* | Live Chrome QA verified all 9 routes, theme persistence, modals, filters, `/abc` 404, & `/login` validation; see Section M |
| **Responsive Design (4 Viewports Live Browser)** | **PARTIAL** | `1920×1080`, `1366×768`, `768×1024` **PASS**; `390×844` **FAIL** (hamburger button clips navbar capsule — `DEF-010`) |
| **Authenticated Admin Portal Live Browser QA** | **BLOCKED** | User not signed in (`/api/auth/me` -> `401`) & no UAT test credentials supplied |
| **Cloudinary Live Image Upload** | **BLOCKED** | Server env credentials unset (`503`); upload adapter stub returns `501` |
| **Production Readiness** | **PARTIAL** | Core code/security/tests strong; live UAT, Cloudinary, CRLF hygiene, & PR merges remain |

### Key Headline Verdict
- **Automated & API Integrity:** **Strong (`PASS`).** Backend (41/41 including real-MongoDB integration), frontend (45/45), TypeScript, ESLint, file-size governance (170/170 `<= 400` lines), production build (`412 ms`), and `npm audit --omit=dev` (`0` vulnerabilities) all pass. Every tested protected route returned `401` when unauthenticated, public CMS stripped all 3 hidden videos, CORS blocked untrusted origins, and Helmet headers were present.
- **Interactive Browser UAT:** **Public & Responsive Executed (`PASS` with defects on mobile header `DEF-010`); Authenticated Admin `BLOCKED`.** Live Chrome DevTools QA ran against `http://localhost:8443/` (see **Section M — Live Chrome Browser QA Addendum**). All 9 public routes, theme toggle persistence, carousel, ticker, calendar, filters, modals, `/abc` 404, `/admin` redirect guard, and `/login` inline validation passed with zero JS/React runtime exceptions or broken images. Mobile `390×844` failed due to the shared header hamburger button protruding past the navbar capsule (`DEF-010`). Authenticated `/admin` testing remains **`BLOCKED`** pending an authorized UAT account.

---

## B. Environment Report

| Check | Status | Verified Output / Details |
|---|---|---|
| Git branch & working tree | **PASS** | `docs/sdwa-production-handover...origin/docs/sdwa-production-handover` (`b6e547a`), clean tree |
| Previous stack commits intact | **PASS** | `1d7e47e` (`chore/production-hardening`), `dede962` (`chore(ci)`), `b6e547a` (`docs`) |
| Runtime versions | **PASS** | Node.js `v26.15.0`, npm `12.2.3`, pnpm `12.28.0` |
| Env file isolation (`server/src/config/env.js`) | **PASS** | Non-production loads `.env.local` before `.env` with `override: false`; verified `ENV_LOCAL_IS_SDWA_DEV_LOCAL=true`, `ENV_LOCAL_HAS_ATLAS=false` |
| MongoDB local service (`127.0.0.1:27017`) | **PASS** | Reachable; active DB `sdwa_dev_local` |
| Express backend (`http://localhost:4000`) | **PASS** | Started as daemon (`task-3616`), injected `.env.local` (1) + `.env` (4), `Database connected: sdwa_dev_local`, kept running |
| Vite frontend (`http://localhost:8443/`) | **PASS** | Started as daemon (`task-3617`), `VITE v8.1.7 ready in 5860 ms`, `/api` proxied to `http://localhost:4000`, kept running |
| `index.html` branding & favicon | **PASS** | Title `"Sundargarh District Wushu Association"`, `<link rel="icon" type="image/png" href="/favicon.png" />`, OG tags present |
| `oxfmt --check src` (Windows checkout) | **FAIL** | Exit `1` — `81` files flagged due to `file:C:/Program Files/Git/etc/gitconfig` `core.autocrlf=true` and missing `* text=auto eol=lf` in `.gitattributes` |
| Git LFS rules (`.gitattributes`) | **PASS** | Binary rules present (images, video, audio, archives, fonts, docs) |

### Local MongoDB Snapshot (`sdwa_dev_local` — Read-Only)

| Collection | Count | Verified Summary |
|---|---|---|
| `roles` | `5` | `platform-admin` (142 perms), `association-admin` (139), `media-news-gallery-editor` (26), `technical-trials-coordinator` (21), `secretariat-enquiry-desk` (15); all 5 have `isSystemRole: true, isActive: true, authorityRank: null, orgScope: null` |
| `users` | `2` | Both `isActive: true`, `tokenVersion: null`, `orgUnit: null` (handled safely as `tv: 0` / district scope at runtime; no PII inspected or logged) |
| `organisationunits` | `6` | `SDWA-HQ` (`district`, root), `SDWA-RKL`, `SDWA-SNG`, `SDWA-RGP`, `SDWA-BON` (`block`), `SDWA-TECH` (`committee`); all `isActive: true` |
| `cmsentries` | `102` | `30` distinct keys; `videos` has `3` docs all `isHidden: true`; `partners` and `testimonials` have `0` docs |
| `contactmessages` | `0` | Clean empty inbox locally |
| `auditlogs` | `18` | `auth.login: 7`, `auth.login_failed: 5`, `auth.logout: 2`, `user.created: 1`, `user.toggled: 2`, `user.updated: 1`; **0 secret leaks** |

---

## C. Public Website Report

Live Chrome automation failed to connect (`DevToolsActivePort` not found at `C:\Users\KIIT\AppData\Local\Google\Chrome\User Data\DevToolsActivePort`). Every live browser check is honestly marked **`BLOCKED`**, with supporting source/automated-test notes kept strictly separate.

| Route / Feature | Live Browser Status | Automated / Code Verification Note |
|---|---|---|
| `/` (`HomePage`: hero, carousel, ticker, CTAs, footer Admin Login) | **BLOCKED** | Route wired in `src/App.tsx`; covered by `src/App.test.tsx` (`PASS`) |
| `/about` (`AboutPage`: story, vision, committee) | **BLOCKED** | Route wired in `src/App.tsx`; covered by `src/App.test.tsx` (`PASS`) |
| `/dojos` (`DojosPage`: listings, locality filter) | **BLOCKED** | Route wired in `src/App.tsx`; covered by `src/App.test.tsx` (`PASS`) |
| `/events` (`EventsPage`: calendar month navigation) | **BLOCKED** | Route wired in `src/App.tsx`; `EventsCalendarSection.test.tsx` (`PASS`) |
| `/gallery` (`GalleryPage`: photos, hidden videos excluded) | **BLOCKED** | Live API verified `videos` omitted (`0` visible); `App.test.tsx` (`PASS`) |
| `/achievements` (`AchievementsPage`) | **BLOCKED** | Route wired; `src/utils/achievements.test.ts` (5/5 `PASS`) |
| `/news` (`NewsPage`) | **BLOCKED** | Route wired in `src/App.tsx`; covered by `src/App.test.tsx` (`PASS`) |
| `/faqs` (`FaqsPage`: loading/retry states) | **BLOCKED** | Route wired; `src/pages/FaqsPage.test.tsx` (`PASS`) |
| `/contact` (`ContactPage`: enquiry form & inline errors) | **BLOCKED** | Route wired; `src/pages/ContactPage.test.tsx` (2/2 `PASS`); live API rejects invalid block/topic (`400`) |
| `/abc` (`NotFoundPage`: 404 fallback) | **BLOCKED** | Route fallback wired in `src/App.tsx`; `NotFoundPage.test.tsx` (2/2 `PASS`) |
| Dark / Light theme toggle persistence | **BLOCKED** | `sdwa-theme` persisted via `src/utils/storage.ts`; `storage.test.ts` (4/4 `PASS`) |
| Dialog focus trap / Escape close | **BLOCKED** | `src/hooks/useDialogFocus.test.tsx` (`PASS`) |
| Public CMS hydration (`GET /api/cms/public` via proxy) | **PASS** *(API)* | Live HTTP `200`: `oneCount: 13`, `manyCount: 16`, `hiddenLeakCount: 0`, `videosVisibleCount: 0` |
| Static build bundle (`vite build`) | **PASS** | Built in `412 ms`; `index.js` `376.95 kB` (`100.14 kB` gzip), `LoginPage` & `AdminPage` lazy-split |

---

## D. Authentication Report

| Scenario | Status | Evidence |
|---|---|---|
| Unauthenticated `/admin` client route guard | **PASS** *(Automated)* / **BLOCKED** *(Live Browser)* | `src/components/ProtectedRoute.tsx` redirects to `/login`; `src/App.test.tsx` verifies redirect |
| `POST /api/auth/login` empty payload validation | **PASS** | Live HTTP `400`: `errors: { email: "Email address is required.", password: "Password is required." }` |
| `POST /api/auth/login` invalid email format | **PASS** | Live HTTP `400`: `errors: { email: "Enter a valid email address." }` |
| `GET /api/auth/me` unauthenticated | **PASS** | Live HTTP `401`: `"Authentication required"` |
| `POST /api/auth/change-password` unauthenticated | **PASS** | Live HTTP `401`: `"Authentication required"` |
| Cookie configuration (`sdwa_auth`) | **PASS** *(Code)* | `HttpOnly`, `SameSite=lax` (or configured `COOKIE_SAME_SITE`), `secure: true` in production (`server/src/config/auth.js`) |
| JWT secret production floor (`>= 32` chars) | **PASS** *(Code)* | Enforced in `getJwtSecret()` when `NODE_ENV=production`; `HS256` pinned in `requireAuth.js` |
| `tokenVersion` revocation (logout, password change, reset) | **PASS** *(Automated)* | Verified in `sessionInvalidation.test.js` & `mongoIntegration.test.js` (41/41 suite) |
| Rate limiter (skips valid logins; ignores spoofed XFF by default) | **PASS** *(Automated)* | Verified in `loginRateLimiter.test.js` (3/3); `TRUST_PROXY` disabled by default |
| Live interactive sign-in, reload persistence & logout in browser | **BLOCKED** | Chrome DevTools unavailable + no test credentials provided (no passwords guessed/reset) |
| No public `/api/auth/register` endpoint | **PASS** | Confirmed in `stage6Routes.test.js` |

---

## E. Admin Dashboard Report

Live authenticated browser testing of `/admin` was **`BLOCKED`** (Chrome DevTools unavailable and no UAT credentials provided). Below is the verified automated/API status — **not** claimed as live browser `PASS`.

| Admin Module | Live Browser Status | Automated / Backend Evidence |
|---|---|---|
| `/admin` shell & lazy chunk loading | **BLOCKED** | Lazy-loaded `AdminPage-CcheW8if.js` (`126.10 kB`, `25.93 kB` gzip) |
| Users & Access Management | **BLOCKED** | Unauth API `401`; `associationAdmin.test.js`, `rbacGovernance.test.js`, `mongoIntegration.test.js` `PASS` |
| Roles & Permissions Matrix Editor | **BLOCKED** | Unauth API `401`; `RbacUi.test.tsx` (3/3 `PASS`), `rbacDelegation.test.js` `PASS` |
| Organisation Units Hierarchy Panel | **BLOCKED** | Unauth API `401`; `RbacUi.test.tsx` (`PASS`), inactive org policy tests `PASS` |
| Audit Logs Viewer | **BLOCKED** | Unauth API `401`; non-PII deletion & `req.ip` audit verified in backend tests (`PASS`) |
| Enquiry Desk Inbox (`EnquiryInboxPanel`) | **BLOCKED** | Unauth API `401`; `EnquiryInboxPanel` & `stage6Routes.test.js` (`PASS`) |
| 32-Section CMS Editor (`CmsWorkspacePanel`) | **BLOCKED** | Unauth API `401`; `CmsEditor.test.tsx` (3/3 `PASS`), `cmsFieldSecurity.test.js` (`PASS`) |
| Image Upload Panel (Cloudinary) | **BLOCKED** | Unauth API `401`; returns `503` without credentials / `501` stub when configured |

---

## F. RBAC & Security Report

| Control | Status | Evidence |
|---|---|---|
| `requireAuth` & `requirePermission` separation | **PASS** | `requirePermission.test.js` (8/8), `requireRole.test.js` (4/4) |
| `canActOnRole` anti-escalation guard | **PASS** *(Automated)* | `rbacDelegation.test.js` (2/2) + `mongoIntegration.test.js` |
| Association Admin scoped staff management | **PASS** *(Automated)* | `associationAdmin.test.js` (`PASS`); blocks Platform Admin escalation |
| Org subtree isolation (`DELETE /api/admin/users/:id`, org units, audit logs) | **PASS** *(Automated)* | `rbacGovernance.test.js` (`PASS`) |
| Inactive `OrganisationUnit` assignment/parent policy | **PASS** *(Automated)* | `rbacGovernance.test.js` (`PASS`); login/subtree preserved |
| CMS field-level merge (`members.role`, `*.verified`, `[Restricted]` rejection, hidden POST guard) | **PASS** *(Automated)* | `cmsFieldSecurity.test.js` (2/2) + `mongoIntegration.test.js` |
| Non-PII audit logs (`message.deleted`, `0` secret leaks in local DB) | **PASS** | Verified in `sdwa_dev_local.auditlogs` (18 docs, 0 secret leaks) + `rbacGovernance.test.js` |
| Security headers (`helmet`, `x-powered-by` disabled) | **PASS** | Live headers: `x-powered-by: null`, `x-content-type-options: nosniff`, `x-frame-options: SAMEORIGIN` |
| CORS allowlist (`http://localhost:8443` allowed; `https://evil.example` denied) | **PASS** | Allowed `200` (`acao: http://localhost:8443`, `acac: true`); untrusted `403` |
| Stack trace suppression on 4xx in non-production | **PARTIAL** | `errorHandler.js` suppresses stack in `NODE_ENV=production`, but **includes full stack on CORS `403` when `NODE_ENV` is unset/dev** (`DEF-002`) |
| Backend production dependency audit (`npm audit --omit=dev`) | **PASS** | **0 vulnerabilities** (`prod: 107`, `critical/high/moderate/low: 0`) |
| System role metadata populated in `sdwa_dev_local` | **PARTIAL** | `authorityRank` and `orgScope` are `null` on all 5 DB role docs; relies on runtime fallback maps in `rbacHierarchy.js` (`DEF-003`) |
| User metadata hygiene in `sdwa_dev_local` | **PARTIAL** | Both user docs have `tokenVersion: null` and `orgUnit: null`; handled safely at runtime (`DEF-004`) |
| `Enquiry` rate limiting & CMS block/topic validation | **PASS** | `POST /api/messages` limited (`15 / 15 min`), validates email, block & topic against CMS (`400` live verified) |

---

## G. CMS & Enquiry Report

| Area | Status | Evidence |
|---|---|---|
| Resource registry completeness (`ONE_CMS_RESOURCES` + `MANY_CMS_RESOURCES`) | **PASS** | `13` singletons + `19` lists = **32 CMS keys** (`cmsResourceUtils.js` + `stage6Routes.test.js`) |
| Live `GET /api/cms/public` filtering | **PASS** | Returned `13` `one` keys and `16` `many` keys; `hiddenLeakCount: 0`; `videos` (`3` hidden docs) completely excluded |
| `partners` & `testimonials` collection records | **PARTIAL** | `0` docs in `sdwa_dev_local` (omitted from public `many` map until populated by admin or seed) (`DEF-006`) |
| Dynamic CMS permission routing (`PUT`/`POST`/`PATCH`/`DELETE`) | **PASS** *(Automated)* | Verified in `server/src/routes/cms.js` & `cmsFieldSecurity.test.js` (`401` when unauth live) |
| Public Enquiry submission (`POST /api/messages`) | **PASS** | Empty payload → `400`; forged block/topic → `400` `"Please select a valid district block from the list"` |
| Enquiry immutability (no `PATCH` status edit route) | **PASS** | `stage6Routes.test.js` confirms `POST`, `GET`, `DELETE` only |
| Cloudinary image upload (`GET /api/uploads/status`, `POST /api/uploads/image`) | **BLOCKED** | Unauth returns `401`; source returns `503` when credentials absent and **`501` adapter stub** even when configured (`DEF-005`) |

---

## H. API Report

All **27** live non-destructive probes against `http://localhost:4000` (direct) and `http://localhost:8443/api` (Vite proxy) executed cleanly (`exit 0`).

| Method & Endpoint | Scenario | Expected | Actual | Status |
|---|---|---|---|---|
| `GET /api/health` (direct `:4000`) | Health check | `200` `db: connected` | `200` `{"status":"ok","db":"connected"}` | **PASS** |
| `GET /api/health` (proxy `:8443`) | Vite proxy check | `200` `db: connected` | `200` `{"status":"ok","db":"connected"}` | **PASS** |
| `GET /api/health` | `Origin: http://localhost:8443` | `200` with ACAO | `200`, `acao: http://localhost:8443`, `acac: true` | **PASS** |
| `GET /api/health` | `Origin: https://evil.example` | `403` blocked | `403` `Origin not allowed by CORS` *(stack included in dev)* | **PASS** *(see DEF-002)* |
| `GET /api/does-not-exist` | Unknown API route | `404` JSON | `404` `{"status":"error","message":"API endpoint not found: GET /api/does-not-exist"}` | **PASS** |
| `GET /api/cms/public` (proxy) | Public CMS read | `200`, no hidden leaks | `200`, `one: 13`, `many: 16`, `hiddenLeakCount: 0`, `videos: false` | **PASS** |
| `POST /api/auth/login` | Empty JSON | `400` field errors | `400`, `errors: { email, password }` | **PASS** |
| `POST /api/auth/login` | Malformed email | `400` email error | `400`, `errors: { email }` | **PASS** |
| `POST /api/messages` | Empty JSON | `400` required fields | `400`, `"Name, block, topic, and message are required"` | **PASS** |
| `POST /api/messages` | Invalid block/topic | `400` validation error | `400`, `"Please select a valid district block from the list"` | **PASS** |
| `GET /api/auth/me` | Unauthenticated | `401` | `401` `"Authentication required"` | **PASS** |
| `POST /api/auth/change-password` | Unauthenticated | `401` | `401` `"Authentication required"` | **PASS** |
| `GET /api/admin/permissions/registry` | Unauthenticated | `401` | `401` `"Authentication required"` | **PASS** |
| `GET /api/admin/roles` | Unauthenticated | `401` | `401` `"Authentication required"` | **PASS** |
| `POST /api/admin/roles` | Unauthenticated | `401` | `401` `"Authentication required"` | **PASS** |
| `GET /api/admin/users` | Unauthenticated | `401` | `401` `"Authentication required"` | **PASS** |
| `POST /api/admin/users` | Unauthenticated | `401` | `401` `"Authentication required"` | **PASS** |
| `GET /api/admin/org-units` | Unauthenticated | `401` | `401` `"Authentication required"` | **PASS** |
| `POST /api/admin/org-units` | Unauthenticated | `401` | `401` `"Authentication required"` | **PASS** |
| `GET /api/admin/audit-logs` | Unauthenticated | `401` | `401` `"Authentication required"` | **PASS** |
| `GET /api/cms/news` | Unauthenticated | `401` | `401` `"Authentication required"` | **PASS** |
| `PUT /api/cms/hero` | Unauthenticated | `401` | `401` `"Authentication required"` | **PASS** |
| `POST /api/cms/news` | Unauthenticated | `401` | `401` `"Authentication required"` | **PASS** |
| `GET /api/messages` | Unauthenticated | `401` | `401` `"Authentication required"` | **PASS** |
| `DELETE /api/messages/000000000000000000000001` | Unauthenticated | `401` | `401` `"Authentication required"` | **PASS** |
| `GET /api/uploads/status` | Unauthenticated | `401` | `401` `"Authentication required"` | **PASS** |
| `POST /api/uploads/image` | Unauthenticated | `401` | `401` `"Authentication required"` | **PASS** |

---

## I. Responsive Design Report

| Viewport | Device Class | Status | Reason |
|---|---|---|---|
| `1920 × 1080` | Wide Desktop | **BLOCKED** | Chrome DevTools remote debugging unavailable (`DevToolsActivePort` missing) |
| `1366 × 768` | Standard Laptop | **BLOCKED** | Chrome DevTools remote debugging unavailable |
| `768 × 1024` | Tablet Portrait | **BLOCKED** | Chrome DevTools remote debugging unavailable |
| `390 × 844` | Mobile | **BLOCKED** | Chrome DevTools remote debugging unavailable |

*Note:* Tailwind v4 responsive utility classes and mobile breakpoints are present in the codebase and compile cleanly (`dist/assets/index-Bgto39VP.css` `77.10 kB`, `13.96 kB` gzip), but visual overflow, tap targets, sticky nav, and table scroll checks require a live browser run.

---

## J. Defect Register

| Defect ID | Severity | Area / File or Endpoint | Reproduction Steps | Expected | Actual | Recommended Fix |
|---|---|---|---|---|---|---|
| **DEF-001** | **Low** *(Env/CI)* | `.gitattributes`, `pnpm run ci` (`oxfmt --check src`) | On Windows (`core.autocrlf=true`), run `pnpm run ci` | `oxfmt --check src` passes locally | Exits `1` flagging `81` files due to CRLF line endings | Add `* text=auto eol=lf` (and explicit binary exclusions) to `.gitattributes` and re-normalize working tree after approval |
| **DEF-002** | **Low** *(Security Hygiene)* | `server/src/middleware/errorHandler.js` (line 45), `server/src/index.js` (line 56) | Send request with `Origin: https://evil.example` while `NODE_ENV` is unset | Clean JSON error without internal filesystem paths | Returns `403` JSON containing full local stack trace (`NODE_ENV` unset) | Always set `NODE_ENV=production` in prod; optionally omit `stack` for expected `4xx` errors (`statusCode < 500`) even in dev |
| **DEF-003** | **Low** *(Data Hygiene)* | `sdwa_dev_local.roles`, `server/src/utils/rbacHierarchy.js` | Inspect `roles` documents in `sdwa_dev_local` | System roles explicitly store `authorityRank` and `orgScope` | All 5 system role docs store `authorityRank: null`, `orgScope: null` (runtime falls back to hardcoded maps) | Persist `authorityRank` and `orgScope` explicitly inside `seedRoles.js --sync-system` when updating system roles |
| **DEF-004** | **Low** *(Data Hygiene)* | `sdwa_dev_local.users` | Inspect `users` docs metadata | Explicit `tokenVersion: 0` and `orgUnit` assignment | Both docs store `tokenVersion: null`, `orgUnit: null` (handled safely as `tv: 0`) | Backfill `tokenVersion: 0` and assign `SDWA-HQ` via Admin UI or migration script during UAT prep |
| **DEF-005** | **Medium** *(Feature Gap)* | `server/src/routes/uploads.js` (lines 90–106) | Call `POST /api/uploads/image` as permitted editor | Uploads image to Cloudinary and returns secure URL | Returns `503` without credentials; returns **`501` stub** even if credentials are configured | Provision Cloudinary credentials in prod/staging env and implement signed server-side Cloudinary upload adapter |
| **DEF-006** | **Info** *(Content)* | `sdwa_dev_local.cmsentries` (`partners`, `testimonials`) | Call `GET /api/cms/public` | All expected CMS collections populated | `partners` (`0` docs) & `testimonials` (`0` docs) are absent from `many`; `videos` has `3` hidden docs | Confirm whether `partners`/`testimonials` should remain empty until association supplies approved content/logos |
| **DEF-007** | **Info** *(Test Noise)* | `src/App.test.tsx`, `src/pages/NotFoundPage.test.tsx`, `src/context/AuthContext.tsx` | Run `pnpm run test` | Clean test output without unhandled relative-URL stderr noise | Tests pass (`45/45`) but log `ERR_INVALID_URL` stderr for unmocked `/api/auth/me` & `/api/cms/public` in jsdom | Stub global `fetch` (or `authService` / `cmsService`) cleanly in affected test setup files |
| **DEF-008** | **Info** *(Branch Sync)* | Git branch `chore/backend-ci-and-security` | Compare `chore/backend-ci-and-security` vs `chore/production-hardening` | Branch names match completed work | `chore/backend-ci-and-security` points to `1062bf3`; commit `dede962` lives on `chore/production-hardening` stack | Document clearly when opening PRs; merge stack from `docs/sdwa-production-handover` (or cherry-pick PR order) |
| **DEF-009** | **Resolved** *(Superseded)* | Live Chrome DevTools QA | Initial connection failed (`DevToolsActivePort` missing) | Connect to Chrome remote debugging port | Chrome PID `17100` exposed `127.0.0.1:9222`; live public/responsive QA executed in Section M | Retained for audit trail; authenticated `/admin` remains `BLOCKED` pending UAT credentials |
| **DEF-010** | **Medium** *(Responsive Layout)* | Shared mobile navbar capsule (`/`, `/contact`, `/login`) | Open `http://localhost:8443/`, `/contact`, or `/login` at `390×844` | Hamburger button fits cleanly inside rounded navbar capsule | `Open menu` button protrudes ~6–8px past the right rounded border of the header capsule | Tighten mobile spacing/gaps, adjust mobile brand font size, shrink icon padding, or move Share into the mobile drawer below `sm:`/`420px` |
| **DEF-011** | **Low** *(Visual Framing)* | `/gallery` (38th National Games album, photo 2) & `/` at `390×844` carousel card | View Riya Thakur's medal photo in Gallery album & mobile Home carousel | Full face/forehead visible across aspect ratios | Top of face/forehead slightly cropped *(frames cleanly on `/achievements`)* | Apply portrait-safe `object-top` / `object-[50%_15%]` on athlete/medal images |
| **DEF-012** | **Low** *(UX Copy)* | `/gallery` page subtitle | Visit `/gallery` when `0` visible videos exist | Copy reflects currently visible tabs only | Subtitle mentions `"and highlight videos"` although only `Photo Albums (3)` tab renders | Conditionally omit `"and highlight videos"` when visible video count is `0` |
| **DEF-013** | **Info** *(Dev Noise)* | `GET /api/auth/me` on full page load (logged out) | Reload any public route while logged out | Single auth check per load in production | Fired twice in dev (likely React StrictMode double-effect), logging expected `401` twice | Verify single invocation in production build (`vite preview` / deployed host) |

---

## K. Production Readiness

| Criterion | Status | Notes |
|---|---|---|
| TypeScript, ESLint & Vitest (frontend) | **PASS** | `tsc`: 0 errors; `eslint`: 0 errors/warnings; `vitest`: 16 files / 45 tests passed |
| Backend unit + real MongoDB integration tests | **PASS** | `node --test`: **41 / 41 passed** (`0` skipped) |
| Source modularity (`check:size`) | **PASS** | **170 / 170** source files `<= 400` lines |
| Dependency vulnerabilities (`server`) | **PASS** | `npm audit --omit=dev`: **0 vulnerabilities** |
| Local formatting check (`oxfmt`) | **FAIL** | Windows CRLF checkout issue (`DEF-001`); Linux CI expected clean |
| Security hardening (`helmet`, `TRUST_PROXY`, `1mb`, JWT `>= 32`, `HttpOnly`, `tokenVersion`) | **PASS** | Verified in code & live headers; ensure `NODE_ENV=production` on host (`DEF-002`) |
| Cloudinary image upload backend | **BLOCKED** | Credentials absent + signed upload adapter is `501` stub (`DEF-005`) |
| Live interactive browser QA (public, responsive, admin) | **BLOCKED** | Chrome remote debugging disconnected + no UAT admin credentials (`DEF-009`) |
| GitHub PR merges into `main` (`918430c`) | **NOT TESTED** | Branches pushed; PR creation/CI verification/merge require human action |
| Production Atlas seed, env & cutover | **NOT TESTED** | Untouched by audit; requires explicit association approval |

**Overall Production Readiness:** **`PARTIAL` — Ready for Supervised Human UAT, NOT yet approved for Production Cutover.**

---

## L. Recommended Next Actions

1. **Unblock Live Browser QA (Immediate):** Open Google Chrome, enable remote debugging at `chrome://inspect/#remote-debugging` (click **Allow** when prompted), and provide a dedicated local UAT test account (or run a guided manual walkthrough) covering all 9 public pages, theme/carousel/modals, the 4 responsive viewports, and authenticated `/admin` screens.
2. **Fix Low-Risk Hygiene Defects (Separate PR after approval):**
   - `DEF-001`: Add `* text=auto eol=lf` to `.gitattributes` so `pnpm run ci` passes identically on Windows and Ubuntu CI.
   - `DEF-002`: Omit `stack` traces on `4xx` responses in `server/src/middleware/errorHandler.js` (and verify `NODE_ENV=production` on Render/hosting).
   - `DEF-007`: Cleanly mock `fetch` in jsdom tests to eliminate `ERR_INVALID_URL` stderr noise.
3. **Complete Media Upload Feature (`DEF-005`):** Provision Cloudinary credentials and implement the signed server-side upload adapter in `server/src/routes/uploads.js`, then test end-to-end with JPG/PNG/WebP, alt-text enforcement, and `> 5 MB` rejection.
4. **Data Hygiene (`DEF-003`, `DEF-004`, `DEF-006`):** Persist explicit `authorityRank` and `orgScope` on system role records during the next approved seed sync, assign `SDWA-HQ` / `tokenVersion: 0` cleanly on user records, and confirm content for `partners` / `testimonials`.
5. **Merge PR Stack & Verify GitHub Actions CI:** Review and merge the pushed branch stack ending at `docs/sdwa-production-handover` (`b6e547a`) via GitHub PRs only after Ubuntu CI (including `mongo:7` backend integration) turns green.
6. **Pre-Production Cutover Gate:** Complete Atlas backup + dry-run seed, configure production `NODE_ENV=production`, `JWT_SECRET` (`>= 32` chars), `TRUST_PROXY`, `CLIENT_URL`, and `COOKIE_SAME_SITE`, remove sample content banners after SDWA approves real copy, and execute final smoke testing on the live HTTPS domain.

---

### UAT Readiness Summary
The SDWA Website & ERP codebase is **mechanically healthy, security-hardened, and verified across all 9 public routes in live Chrome**, with **41/41** backend tests (including real MongoDB), **45/45** frontend tests, `tsc`, `eslint`, `check:size` (170/170 files), `vite build` (`412 ms`), `0` prod vulnerabilities, and **27/27** live HTTP API probes all passing. Both dev servers (`http://localhost:4000` and `http://localhost:8443/`) remain running against isolated `sdwa_dev_local`. **See Section M below for the complete Live Chrome Browser QA Addendum** — resolve mobile header clipping (`DEF-010`) and execute authenticated `/admin` UAT with a dedicated account before signing off UAT; production cutover additionally waits on Cloudinary upload completion, CRLF `.gitattributes` fix, PR CI merges, and Atlas deployment approvals.

---

## M. Live Chrome Browser QA & Functional Acceptance Addendum

**Executed:** 2 January 2027 (post-unblock)  
**Browser Session:** Running Google Chrome (`PID 17100`), remote debugging active on `127.0.0.1:9222` (`DevToolsActivePort` present). No existing Chrome session was terminated and no new profile was launched.  
**Target URL:** `http://localhost:8443/` (strictly read-only: zero DB mutations, zero Contact submissions, zero password guesses or admin login attempts).  
**Tooling Note:** Chrome tab reconnected once mid-run (`pageId: 2` → `pageId: 4`). `evaluate_script` permission was denied mid-run after initial `/` checks, so exact numeric `scrollWidth <= innerWidth` was captured programmatically on `/` (`1280×665`: `1265 <= 1280`, `overflow: false`); all four target viewports (`1920×1080`, `1366×768`, `768×1024`, `390×844`) were verified visually via live screenshots and accessibility snapshots. Viewport was restored to `1366×768` at `http://localhost:8443/`.

### M.1 Baseline Browser Console & Network Check
- **Application API & Static Assets:** `GET /api/cms/public` → `304`, `GET /favicon.png` → `200`, SPA routes (`/contact`, etc.) → `200`, Vite assets → `200`/`304`.
- **Expected Auth Check (Logged Out):** `GET /api/auth/me` → `401 (Unauthorized)` (fired twice on full page load in dev — `DEF-013`).
- **JS/React Runtime Exceptions, 404 Assets, Proxy/CORS Errors:** **`0` observed.**
- **Third-Party Extension Noise:** Requests under `chrome-extension://efaidnbmnnnibpcajpcglclefindmkaj/...` belong to the user's Adobe Acrobat extension (unrelated to SDWA).

### M.2 Live Chrome QA Matrix

| Feature | Expected Behaviour | Actual Behaviour | Result | Evidence | Defect Ref |
|---|---|---|---|---|---|
| **Home (`/`)** | Clean render, title, hero + CTAs, carousel, ticker, spotlight, affiliations, `SampleContentBanner`, footer `Admin Login` → `/login`, 0 broken images | All sections rendered cleanly; `13/13` images loaded after scroll; ticker Pause/Resume toggled (`Pause` → `Play`/`Resume news ticker`); carousel Next/Prev switched active tab; lightbox opened & closed; `Admin Login` links to `/login` | **PASS** | Title: `Sundargarh District Wushu Association (SDWA)`; `imgCount: 13`, `broken: []`, `incomplete: []`; `scrollWidth: 1265 <= 1280`; `adminLoginHref: "/login"` | — |
| **Theme Toggle (Dark ↔ Light)** | Switches theme, persists on reload, restores original | Dark → light persisted across full page reload (`"Switch to dark mode"` button label remained); restored dark mode cleanly | **PASS** | Visual light navbar/ticker + dark hero screenshot verified after reload | — |
| **About (`/about`)** | Nav & direct refresh load story, vision, values, governance pathway, committee tree | Rendered cleanly via navigation link and after direct browser refresh | **PASS** | Title: `About Us · Sundargarh District Wushu Association`; `0` JS/network errors | — |
| **Dojos (`/dojos`)** | 7 dojos load, locality filters work, intact images | All 7 centres loaded; `Rourkela (4)` updated grid to `Showing 4 training centres` | **PASS** | Title: `Explore Dojos · Sundargarh District Wushu Association` | — |
| **Events (`/events`)** | Events, calendar prev/next, sub-event tabs, direct refresh | Opened `January 2027`; `Previous month` switched to `December 2026` (`2026-12-18`, `2026-12-27`); `Sanda (Combat & Weights)` tab interactive; direct refresh worked | **PASS** | Title: `Events & Trials · Sundargarh District Wushu Association` | — |
| **Gallery (`/gallery`)** | Albums & filters load, lightbox opens, `0` hidden videos leaked | Only `Photo Albums (3)` tab rendered (no Videos tab / `0` videos leaked); `National Games` filter worked; album opened with `4` intact photos | **PASS** *(minor defects)* | Title: `Gallery · Sundargarh District Wushu Association` | `DEF-011`, `DEF-012` |
| **Achievements (`/achievements`)** | Roll of honour, tallies, tier filters, intact images | `7` honours rendered; National (`5`) & State (`2`) tallies shown; `State & District (2)` filter displayed `2` cards cleanly | **PASS** | Title: `Achievements · Sundargarh District Wushu Association` | — |
| **News (`/news`)** | Articles, category filters, modal open & Escape close | `5` items shown; `Official Circulars (1)` filtered cleanly; `Read Full` opened modal; `Escape` closed modal | **PASS** | Title: `News & Circulars · Sundargarh District Wushu Association` | — |
| **FAQs (`/faqs`)** | Accordion expand/collapse works | `6` topics (`2` initially expanded); `Expand All` opened all `6` and toggled to `Collapse All` | **PASS** | Title: `FAQs · Sundargarh District Wushu Association` | — |
| **Contact (`/contact`)** | Form & CMS dropdowns render, empty validation fires with 0 DB POSTs, direct refresh works | Block (`5` options) & Topic (`6` options) populated; empty submit showed inline alerts (`aria-invalid="true"`) with `0` POST requests; direct refresh worked | **PASS** | Title: `Contact Us · Sundargarh District Wushu Association`; `"Full name is required."`, `"Enquiry message is required."` | — |
| **Unknown Route (`/abc`)** | Dedicated 404 page with link back to `/` | Rendered 404 page; `Back to Homepage` navigated to `http://localhost:8443/` | **PASS** | Title: `Page Not Found · Sundargarh District Wushu Association` | — |
| **Auth Guard (`/admin` logged out)** | Redirects cleanly to `/login` | Immediately redirected to `http://localhost:8443/login` | **PASS** | Title: `Staff Sign-In · Sundargarh District Wushu Association` | — |
| **Login Validation (`/login`)** | Empty inline errors, invalid email format error, Show/Hide toggle | Empty submit showed `"Email address is required."` & `"Password is required."`; `notanemail` showed `"Enter a valid email address."`; `Show` toggled to `Hide`; `0` real login attempts | **PASS** | All errors rendered with `role="alert"` | — |
| **Authenticated Admin Modules** | Dashboard, role nav, Users, Roles, Org Units, CMS Editor, Enquiry Desk, Audit Log, Logout | Not signed in (`/api/auth/me` → `401`) | **BLOCKED** | No authorized UAT test account provided; no passwords guessed/reset | — |
| **Responsive `1920 × 1080` (`/`)** | No clipping/overflow, clean layout | Hero, 3-card carousel, pagination dots, and `SampleContentBanner` fit cleanly above the fold | **PASS** | Visual screenshot verified *(exact JS `scrollWidth` skipped — `evaluate_script` denied)* | — |
| **Responsive `1366 × 768` (`/`)** | No clipping/overflow, clean laptop layout | Full horizontal nav, crisp hero, balanced carousel | **PASS** | Visual screenshot verified | — |
| **Responsive `768 × 1024` (`/`)** | Clean tablet header & hero | Compact header with hamburger button, zero wrap/clipping, balanced layout | **PASS** | Visual screenshot verified | — |
| **Responsive `390 × 844` (`/`, `/contact`, `/login`)** | No clipping/overflow, usable drawer menu | Drawer itself clean (`9` links + CTAs + Escape close), **but hamburger `Open menu` button protrudes ~6–8px past the right rounded navbar border on all 3 routes** | **FAIL** | Live screenshots across `/`, `/contact`, `/login` at `390×844` | `DEF-010`, `DEF-011` |

### M.3 Updated UAT Readiness Verdict
- **Public Desktop & Tablet (`1920×1080`, `1366×768`, `768×1024`):** **`PASS`** (minor polish defects `DEF-011`, `DEF-012`).
- **Public Mobile (`390×844`):** **`FAIL`** — fix shared mobile navbar capsule overflow (`DEF-010`) before mobile UAT sign-off.
- **Authenticated Admin Portal (`/admin`):** **`BLOCKED`** — requires an authorized dedicated UAT account for live browser sign-off.
- **Overall Updated Verdict:** **`PARTIAL` — Public site functionally verified (desktop/tablet `PASS`, mobile header `FAIL` on `DEF-010`); Authenticated Admin UAT `BLOCKED`; NOT yet approved for production cutover.**
