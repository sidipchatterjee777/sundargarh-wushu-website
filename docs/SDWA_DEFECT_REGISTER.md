# SDWA Website & ERP — Defect Register

**Audit Date:** 2 January 2027  
**Branch / Commit:** `docs/sdwa-production-handover` (`b6e547a`)  
**Summary:** **0 P0 (Critical)** | **1 P1 (High)** | **2 P2 (Medium)** | **14 P3 (Low/Info)** = **17 active items** *(plus resolved `DEF-009` retained for audit trail)*.

---

## Severity Definitions
- **P0 — CRITICAL:** Auth bypass, privilege escalation, unauthorized data access, data loss, serious vulnerability.
- **P1 — HIGH:** Core functionality broken, important API failure, incorrect permission enforcement, unusable primary workflow.
- **P2 — MEDIUM:** Form validation defect, incorrect UI behavior, broken tooling/workflow, responsive issue, incomplete feature.
- **P3 — LOW:** Minor visual inconsistency, typography/spacing, non-critical warning, data/index hygiene, small UX improvement.

---

## Active Defects & Recommendations

### DEF-010 — **P1 (HIGH)** · Confirmed Defect · Mobile Navbar Capsule Clips Hamburger Button
- **Module / Route:** Shared Header (`/` , `/about`, `/dojos`, `/events`, `/gallery`, `/achievements`, `/news`, `/faqs`, `/contact`, `/login`, `/admin`)
- **Description:** At `360×800`, the `Open menu` hamburger button is clipped ~90% off the right edge of the viewport (~10–12px sliver visible), making mobile navigation nearly unusable. At `390×844`, the button protrudes ~6–8px past the right rounded border of the capsule.
- **Expected:** Brand, theme toggle, share icon, and hamburger button fit cleanly inside the rounded `.topbar` capsule at all widths down to `360px`.
- **Actual:** `.topbar` children overflow horizontally beyond the capsule border and viewport edge.
- **Reproduction:** Open any route in Chrome DevTools at `360×800` or `390×844`.
- **Evidence:** Live Chrome screenshots across all 10 routes at `360×800` and `/`, `/contact`, `/login` at `390×844` (`recording.mp4`, `recording_2.mp4`).
- **Root Cause:** `src/styles/layout.css` lines 61–74, 83–88, 176–181, 246–257, 300–310 — `.brand` (`flex-shrink: 0`) + `16px` gap + `.header-actions` (`flex-shrink: 0`, 3× `40px` buttons + `8px` gaps) + capsule horizontal padding exceed `360px`/`390px` width inside `.topbar-wrap` side margins (`12px` each).
- **Recommended Fix:** Below `640px`, allow `.brand` to shrink (`min-width: 0; flex-shrink: 1`), tighten `.topbar` padding/gap (`6px 10px`, `gap: 8px`), shrink icon buttons to `34–36px` below `420px` (or move Share inside the drawer below `420px`), and reduce mobile brand title font size slightly.
- **Regression Risk:** Low (scoped to mobile `@media` rules; re-verify `360`, `390`, `768`, `1366`).

### DEF-005 — **P2 (MEDIUM)** · Confirmed Feature Gap · Cloudinary Upload Unconfigured & Adapter Stub
- **Module / Route:** Media Uploads (`/api/uploads/status`, `/api/uploads/image`, Admin CMS Editor)
- **Description:** Server-side Cloudinary upload returns `503` when credentials are missing and returns a `501` stub even when credentials are supplied.
- **Expected:** Permitted CMS editors upload validated JPG/PNG/WebP images (`<= 5 MB`, required alt text) and receive a hosted URL.
- **Actual:** `503` locally (`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` unset); code returns `501`.
- **Reproduction:** Inspect `server/src/routes/uploads.js` lines 90–106 or call `POST /api/uploads/image` as permitted editor.
- **Evidence:** Live source inspection; unauthenticated call properly returns `401`.
- **Root Cause:** Signed Cloudinary upload SDK call intentionally deferred pending live credentials.
- **Recommended Fix:** Provision Cloudinary env vars and implement signed upload adapter with mime/size/alt-text enforcement.
- **Regression Risk:** Low–Medium (keep existing `400`/`401`/`403` validation intact).

### DEF-001 — **P2 (MEDIUM)** · Confirmed Tooling Defect · `oxfmt --check src` Fails Locally on Windows
- **Module / Route:** Developer Tooling / Local CI (`pnpm run ci`)
- **Description:** `oxfmt --check src` exits `1` flagging `81` files due to CRLF line endings.
- **Expected:** `pnpm run ci` passes identically on Windows and Ubuntu CI.
- **Actual:** Git system config (`core.autocrlf=true`) checks out LF files as CRLF on Windows.
- **Reproduction:** Run `pnpm run ci` on Windows checkout.
- **Evidence:** `git config --show-origin core.autocrlf` → `file:C:/Program Files/Git/etc/gitconfig true`; `.gitattributes` contains only Git LFS binary rules.
- **Root Cause:** Missing `* text=auto eol=lf` rule in `.gitattributes`.
- **Recommended Fix:** Add `* text=auto eol=lf` (preserving binary LFS lines) to `.gitattributes` and re-normalize working tree.
- **Regression Risk:** Low (line-ending config only).

### DEF-002 — **P3 (LOW)** · Confirmed Security Hygiene · Dev Error Handler Emits Stack Traces on 4xx
- **Module / Route:** Backend Error Handler (`server/src/middleware/errorHandler.js`, `server/src/index.js`)
- **Description:** When `NODE_ENV` is unset/dev, expected client errors (`OPTIONS` CORS `403`, malformed JSON `400`, payload `413`) include full local filesystem stack traces in JSON responses.
- **Expected:** Production suppresses all stacks; expected `4xx` responses omit internal stack traces in all environments.
- **Actual:** `hasStack: true` verified live on `400`, `403`, and `413` responses.
- **Reproduction:** Send `Origin: https://evil.example`, `{bad json`, or `1.1 MB` JSON body while `NODE_ENV` is unset.
- **Evidence:** Deep API probe (`probe_api_deep.mjs`) returned `hasStack: true` for all three (`bytes: 1046–1204`).
- **Root Cause:** `server/src/middleware/errorHandler.js` line 45 checks `if (!isProduction && err?.stack)` regardless of `statusCode`.
- **Recommended Fix:** Gate stack traces behind `!isProduction && statusCode >= 500`, and ensure `NODE_ENV=production` is always set on deployment hosts.
- **Regression Risk:** Low.

### DEF-003 — **P3 (LOW)** · Data Hygiene · System Role Docs Store Null `authorityRank` & `orgScope`
- **Module / Route:** MongoDB `sdwa_dev_local.roles`, `server/src/utils/rbacHierarchy.js`
- **Description:** All 5 seeded system roles store `authorityRank: null` and `orgScope: null` in MongoDB, relying on hardcoded runtime fallback maps.
- **Expected:** Database documents explicitly store canonical rank (`100`/`80`/`40`) and scope (`all`/`subtree`/`own`).
- **Actual:** Runtime works accurately via `SYSTEM_ROLE_RANKS` / `SYSTEM_ROLE_ORG_SCOPES`, but raw DB docs don't self-document values.
- **Recommended Fix:** Persist explicit values during `seedRoles.js --sync-system`.
- **Regression Risk:** Low.

### DEF-004 — **P3 (LOW)** · Data Hygiene · Existing User Docs Store Null `tokenVersion` & `orgUnit`
- **Module / Route:** MongoDB `sdwa_dev_local.users`
- **Description:** Both local user docs store `tokenVersion: null` and `orgUnit: null` (handled safely as `tv: 0` / district scope).
- **Recommended Fix:** Backfill `tokenVersion: 0` and assign `SDWA-HQ` via Admin UI or migration during UAT prep.
- **Regression Risk:** Low.

### DEF-006 — **P3 (LOW)** · Content Note · `partners` & `testimonials` Empty in Local DB
- **Module / Route:** `sdwa_dev_local.cmsentries`, `GET /api/cms/public`
- **Description:** Both collections contain `0` entries locally, so `many` returns `16` keys instead of `19` (`videos` has `3` hidden docs, properly excluded).
- **Recommended Fix:** Confirm with SDWA whether to remain hidden/empty until approved content is supplied.
- **Regression Risk:** None.

### DEF-007 — **P3 (LOW)** · Test Noise · Benign jsdom `ERR_INVALID_URL` Stderr in Vitest
- **Module / Route:** `src/App.test.tsx`, `src/pages/NotFoundPage.test.tsx`, `src/context/AuthContext.tsx`
- **Description:** Tests pass (`45/45`) but emit stderr stack logs for unmocked relative `/api/auth/me` and `/api/cms/public` fetches in jsdom.
- **Recommended Fix:** Stub `global.fetch` or service modules cleanly in test setup.
- **Regression Risk:** Low.

### DEF-008 — **P3 (LOW)** · Git Note · Branch Naming Alignment
- **Module / Route:** Git branches (`chore/backend-ci-and-security` vs `chore/production-hardening`)
- **Description:** `chore/backend-ci-and-security` stops at `1062bf3`; commit `dede962` lives in the `chore/production-hardening` (`1d7e47e`) stack.
- **Recommended Fix:** Open PRs clearly noting the stack ending at `docs/sdwa-production-handover` (`b6e547a`).
- **Regression Risk:** None.

### DEF-011 — **P3 (LOW)** · Confirmed Visual Defect · Riya Thakur Photo Headroom Crop
- **Module / Route:** `/gallery` (38th National Games album, photo 2) & `/` at `390×844` (`National Games Bronze` carousel card)
- **Description:** Top of Riya Thakur's face/forehead is slightly cropped in `/gallery` and mobile `/` carousel *(frames cleanly on `/achievements`)*.
- **Root Cause:** `src/pages/GalleryPage.tsx` line 295 uses `object-cover` with default center alignment (no `object-top` support). On `/` (`src/pages/HomePage.tsx` line 117), `imagePosition: "top"` is already set, indicating tight source headroom for `aspect-[16/10]`.
- **Recommended Fix:** Add optional `objectPosition` (`object-top`) support to Gallery photo cards; consider adjusting crop/focal padding on the source portrait asset for mobile carousel ratios.
- **Regression Risk:** Low.

### DEF-012 — **P3 (LOW)** · Confirmed UX Copy Defect · Gallery Subtitle Mentions Hidden Videos
- **Module / Route:** `/gallery` (`src/pages/GalleryPage.tsx` line 100, `src/data/gallery.ts` line 189)
- **Description:** Subtitle displays `"and highlight videos"` even when `visibleVideos.length === 0` and only the `Photo Albums (3)` tab renders.
- **Recommended Fix:** Conditionally swap or trim subtitle copy when `visibleVideos.length === 0`.
- **Regression Risk:** Low.

### DEF-013 — **P3 (LOW)** · Info / Dev Behavior · Duplicate Mount Fetches in React StrictMode
- **Module / Route:** `src/context/AuthContext.tsx` lines 47–62 & `/admin` tabs
- **Description:** `GET /api/auth/me` fires twice on full reload and admin tab endpoints fire twice per mount in dev (`admin/org-units` fired 6× across 3 tabs).
- **Root Cause:** Standard React 19 `StrictMode` double-invocation in dev; `cancelled` flag prevents race conditions.
- **Recommended Fix:** Verify single-fetch behavior in production build (`vite preview` / deployed host); optionally cache org-units in admin parent state if needed.
- **Regression Risk:** Low.

### DEF-014 — **P3 (LOW)** · Confirmed UI Clarity Defect · Platform Admin Card `142` vs Session `165`
- **Module / Route:** `/admin` → `Roles & Permissions` card vs Header / `My Account`
- **Description:** `Platform Admin` role card shows `142 permissions` while session header & `My Account` show `165`.
- **Root Cause:** Confirmed mathematically: DB stores `142` base permissions; `ALL_REGISTRY_PERMISSION_KEYS` has **`165`** keys, and `resolveEffectivePermissions` (`server/src/utils/rbacHierarchy.js` lines 59–61) merges all registry keys for system `platform-admin` at runtime.
- **Recommended Fix:** Display effective count alongside stored count (e.g., `"142 stored · 165 effective"`) or sync role document count explicitly with registry keys.
- **Regression Risk:** Low.

### DEF-015 — **P3 (LOW)** · Confirmed Accessibility / DOM Issues · Missing `id`/`name` & `autocomplete`
- **Module / Route:** `/contact` (`6` fields), `/admin` (`10` fields), `/admin` → `My Account` password change form (`3` inputs)
- **Description:** Chrome DevTools DOM issues report form controls lacking `id`/`name` attributes and missing `autocomplete="current-password"` (×1) / `"new-password"` (×2).
- **Recommended Fix:** Add explicit `id`/`name` attributes on flagged inputs/selects and standard `autocomplete` attributes on password fields.
- **Regression Risk:** Low.

### DEF-016 — **P3 (LOW)** · Confirmed Mobile/Admin Polish · Scrollbars, Wrapping & Truncated Placeholder
- **Module / Route:** `/dojos`, `/gallery`, `/news` (`360×800`); `/admin` → `Website Content` (`News & Circulars`)
- **Description:** Filter pills display a thick grey native horizontal scrollbar on `360×800`; `"3 ALBUMS"` wraps onto 2 lines beside `/gallery` heading; admin search placeholder truncates (`"Search news & circular"`).
- **Recommended Fix:** Use `flex-wrap` or hide native scrollbar cleanly on mobile pill rows; add `shrink-0 whitespace-nowrap` to `"3 ALBUMS"`; shorten or widen admin search input.
- **Regression Risk:** Low.

### DEF-017 — **P3 (LOW)** · Confirmed Mobile Visual Polish · Carousel Arrows Overlap Center Card at `360×800`
- **Module / Route:** `/` (`src/components/HeroFeaturedCarousel.tsx`) at `360×800`
- **Description:** Circular Prev/Next arrows slightly overlap left/right edges of the active card at `360px` width.
- **Recommended Fix:** Slightly reduce mobile arrow size (`w-8 h-8`) or offset arrows outside card edges / rely on swipe + dots on narrow phones.
- **Regression Risk:** Low.

### DEF-018 — **P3 (LOW)** · Performance Recommendation · Missing `createdAt` Index & Explicit `Cache-Control`
- **Module / Route:** `sdwa_dev_local.contactmessages`; `GET /api/cms/public`
- **Description:** `contactmessages` currently has only `_id_` index; `GET /api/cms/public` (`45.8 kB`) relies on default ETag (`304`) with no explicit `Cache-Control` header.
- **Recommended Fix:** Add `createdAt: -1` index on `ContactMessage` schema and optional short `Cache-Control: public, max-age=60, stale-while-revalidate=300` (if compatible with instant admin CMS preview expectations).
- **Regression Risk:** Low.

---

## Resolved / Superseded Items (Audit Trail)
- **DEF-009 (Resolved):** Initial Chrome DevTools connection failed (`DevToolsActivePort` missing). Resolved once user enabled remote debugging on Chrome `PID 17100` (`127.0.0.1:9222`); both live browser passes completed cleanly.
