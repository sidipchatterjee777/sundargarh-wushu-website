# SDWA Website & ERP — Live Google Chrome Browser Test Results

**Target URL:** `http://localhost:8443/`  
**Browser:** User's running Google Chrome (`PID 17100`, `127.0.0.1:9222`, `DevToolsActivePort` reused cleanly — no duplicate instances, no profile resets).  
**Safety Mode:** Strictly read-only (zero DB writes, zero Contact submissions, zero Admin creates/edits/deletes/resets, active user session preserved untouched).  
**Recordings:** [recording.mp4](file:///C:/Users/KIIT/.gemini/antigravity/brain/79cdd56b-daf0-43e3-9ef7-8a18af136551/recording.mp4) (Pass 1 — Logged Out) · [recording_2.mp4](file:///C:/Users/KIIT/.gemini/antigravity/brain/79cdd56b-daf0-43e3-9ef7-8a18af136551/recording_2.mp4) (Pass 2 — Platform Admin, Carousel & `360×800`)

---

## 1. Public Website Routes (9/9 + 404)

| Route | Title Verified | Interactive Checks Executed | Images / Console / Network | Result | Defect |
|---|---|---|---|---|---|
| `/` (Home) | `Sundargarh District Wushu Association (SDWA)` | Hero, CTAs (`Join a Dojo` → `/dojos`), ticker `Pause`↔`Play`, 3D carousel auto-rotate (~6.5s), hover pause (~7s), Prev/Next, modal open pauses rotation (~6.5s), `Escape` closes & restores focus, footer `Admin Login` → `/login` | `13/13` images loaded (`broken: []`); `scrollWidth: 1265 <= 1280`; `0` JS errors | **PASS** | — |
| `/about` | `About Us · Sundargarh District Wushu Association` | Nav link + direct browser refresh, story/vision/values/committee tree | `0` new JS/network errors | **PASS** | — |
| `/dojos` | `Explore Dojos · Sundargarh District Wushu Association` | 7 dojos initially; `Rourkela (4)` filter → `Showing 4 training centres` | Intact cards & images | **PASS** | — |
| `/events` | `Events & Trials · Sundargarh District Wushu Association` | Calendar `January 2027` → `Previous month` (`December 2026`, 2 events); `Sanda` tab; direct refresh | `GET /api/cms/public` `304`; `5` images `304`; `0` app errors | **PASS** | — |
| `/gallery` | `Gallery · Sundargarh District Wushu Association` | `Photo Albums (3)` only (`0` hidden videos leaked); `National Games` filter; album drill-down (`4` photos) | Intact images; subtitle copy mismatch; crop issue | **PASS** *(minor)* | `DEF-011`, `DEF-012` |
| `/achievements` | `Achievements · Sundargarh District Wushu Association` | `7` honours, National `5` / State `2` tallies, `State & District (2)` filter | Intact images (Riya photo frames cleanly here) | **PASS** | — |
| `/news` | `News & Circulars · Sundargarh District Wushu Association` | `5` items, `Official Circulars (1)` filter, `Read Full` modal open & `Escape` close | `0` JS/network errors | **PASS** | — |
| `/faqs` | `FAQs · Sundargarh District Wushu Association` | `6` topics (`2` initially open); `Expand All` ↔ `Collapse All` | `0` JS/network errors | **PASS** | — |
| `/contact` | `Contact Us · Sundargarh District Wushu Association` | Block (`5` options) & Topic (`6` options) CMS dropdowns; empty submit inline alerts (`0` POSTs); direct refresh | `0` JS errors; DevTools DOM issue: `6` fields missing `id`/`name` | **PASS** *(a11y)* | `DEF-015` |
| `/abc` (404) | `Page Not Found · Sundargarh District Wushu Association` | Dedicated 404 fallback; `Back to Homepage` → `/` | `0` JS errors | **PASS** | — |

---

## 2. Theme Switching & Session Redirects

| Workflow | Observed Behaviour | Result |
|---|---|---|
| Dark ↔ Light Theme Toggle | Switched dark → light, reloaded `/`, toggle stayed `"Switch to dark mode"`, restored dark mode | **PASS** |
| `/admin` while logged out (Pass 1) | Immediately redirected to `http://localhost:8443/login` | **PASS** |
| `/login` empty & invalid email (Pass 1) | Inline `role="alert"` errors (`"Email address is required."`, `"Password is required."`, `"Enter a valid email address."`); `Show`↔`Hide` toggle; `0` real login attempts | **PASS** |
| `/login` while logged in (Pass 2) | Cleanly redirected to `http://localhost:8443/admin` | **PASS** |
| Logout / Session Expiration | Skipped in Pass 2 to preserve user's active session; verified via automated tests | **NOT TESTED** *(live)* |

---

## 3. Authenticated Admin Portal (`SDWA Platform Admin`, Rank `100`, `1366×768`)

| Tab / Area | Observed Behaviour | API Status | Result | Defect |
|---|---|---|---|---|
| **Session Header** | Shows `SDWA Platform Admin`, `Platform Admin · Rank 100`, `platform-admin`, `Granted Permissions: 165`, `Public Website`, `Sign Out`, all 8 tabs | `200`/`304` | **PASS** | `DEF-014` |
| **Overview** | Lists all `8 AVAILABLE MODULES` with action links | `200`/`304` | **PASS** | — |
| **Website Content** | `32 editable sections` across 7 groups; `News & Circulars` showed `5` `SHOWN` items; search placeholder truncates (`"Search news & circular"`) | `200`/`304` | **PASS** *(minor)* | `DEF-016` |
| **Enquiries** | `Secretariat Enquiry Desk` empty state (`"No enquiries found"`) | `200`/`304` | **PASS** | — |
| **Users & Access** | `2` active users (`sudip` / Association Admin Rank `80`, `SDWA Platform Admin` `YOU` Rank `100`); `Deactivate` & `Delete` disabled on `YOU` | `200`/`304` | **PASS** | — |
| **Roles & Permissions** | `5` system roles: Platform Admin (`142` DB perms / Rank `100`), Association Admin (`139` / `80`), Editor (`26` / `40`), Coordinator (`21` / `40`), Desk (`15` / `40`) | `200`/`304` | **PASS** *(note)* | `DEF-014` |
| **Organisation Units** | `6` active units (`SDWA-HQ` root protected without Delete/Deactivate + 4 blocks + `SDWA-TECH`) | `200`/`304` | **PASS** | — |
| **Audit Logs** | Action/status filters (`All`, `Success`, `Denied`, `Failure`), `Apply`, `Export JSON`, timestamped audit rows | `200`/`304` | **PASS** | — |
| **My Account (`165`)** | Password change form + searchable `Effective Session Permissions (165)` list; missing `autocomplete` attrs | `200`/`304` | **PASS** *(a11y)* | `DEF-015` |
| **Admin Write Mutations** | Create/Edit/Delete/Reset NOT executed to preserve real `sdwa_dev_local` records | — | **NOT EXECUTED** | — |

*All **22** authenticated Admin API requests returned `200` or `304` (0 `4xx`/`5xx`).*

---

## 4. Responsive Viewport Matrix

| Viewport | Routes Tested | Observed Layout Behaviour | Result | Defect |
|---|---|---|---|---|
| `1920 × 1080` | `/` | Hero, full 3-card carousel, pagination dots, and `SampleContentBanner` fit cleanly above the fold | **PASS** | — |
| `1366 × 768` | `/`, `/admin` | Crisp full horizontal nav, centered carousel, clean 8-tab admin dashboard | **PASS** | — |
| `768 × 1024` | `/` | Switches cleanly to compact header + hamburger menu, zero wrap/clipping | **PASS** | — |
| `390 × 844` | `/`, `/contact`, `/login` | Drawer clean (`9` links + CTAs + `Escape`), **but hamburger `Open menu` protrudes ~6–8px past navbar capsule border**; mobile carousel photo slight crop | **FAIL** | `DEF-010`, `DEF-011` |
| `360 × 800` | All 10 routes (`/`–`/contact`, `/admin`) | **Hamburger `Open menu` clipped ~90% off right screen edge (~10–12px sliver visible)** across all routes; thick native scrollbars on filter pills (`/dojos`, `/gallery`, `/news`); `"3 ALBUMS"` wraps; carousel arrows slightly overlap card edges; body content itself stacks cleanly | **FAIL (P1)** | `DEF-010`, `DEF-016`, `DEF-017` |

*(Viewport restored to `1366×768` at `http://localhost:8443/`.)*

---

## 5. Browser Console & Network Summary
- **JS/React runtime exceptions:** **`0`**
- **CORS / Proxy / 404 static asset errors:** **`0`**
- **Expected logged-out `401`:** `GET /api/auth/me` (fired twice on load in React StrictMode dev — `DEF-013`)
- **DevTools DOM / a11y issues:** `/contact` (`6` fields) & `/admin` (`10` fields) missing `id`/`name`; `My Account` missing `autocomplete` (`DEF-015`)
- **Duplicate admin dev calls:** Mount fetches fired twice per tab (`admin/org-units` fired 6× across 3 tabs) — standard dev StrictMode (`DEF-013`)
- **External extension noise (non-SDWA):** Adobe Acrobat (`chrome-extension://efaidnbmnnnibpcajpcglclefindmkaj/...`)
