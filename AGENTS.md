# Sundargarh District Wushu Association (SDWA) — Project Rules (`AGENTS.md`)

> Authoritative development guide for all contributors and AI coding agents working on `sundargarh-wushu-website`. `CLAUDE.md` points directly to this file (`@AGENTS.md`).

---

## 1. Project Architecture

- **Frontend (`src/`)**: React 19 + TypeScript + Vite 8 + Tailwind CSS v4 single-page application using a custom History API router ([src/router.tsx](src/router.tsx)) with 9 public visitor routes (`/`, `/about`, `/dojos`, `/events`, `/gallery`, `/achievements`, `/news`, `/faqs`, `/contact`), dark/light theme persistence (`sdwa-theme` in `localStorage`), and a lazy-loaded internal RBAC admin portal (`/login`, `/admin`).
- **Backend (`server/`)**: Express 5 + MongoDB/Mongoose ES Module API (`PORT=4000` by default) providing health checks (`/api/health`), `httpOnly` JWT cookie authentication (`/api/auth/*`), RBAC role/user management (`/api/admin/*`), CMS content routes (`/api/cms/*`), and public enquiry persistence (`POST /api/messages`).
- **Frontend ↔ Backend Integration**: During development, Vite proxies `/api` requests from `http://localhost:8443` to `http://localhost:4000` (`VITE_API_PROXY_TARGET`). Production builds read `VITE_API_BASE_URL` cleanly inside [src/lib/api.ts](src/lib/api.ts).
- **Development Server**: Do **not** change the configured dev port (`8443`), Vite proxy, or stop/restart the user's running server unnecessarily.

---

## 2. Folder Structure

```text
.
├── src/
│   ├── assets/          # WebP, PNG, SVG imagery (large binary images tracked with Git LFS)
│   ├── components/      # Reusable UI components & admin panels
│   ├── context/         # AuthContext (authentication state)
│   ├── data/            # Public & editorial data files (structured per section)
│   ├── hooks/           # Reusable hooks (e.g., useAsyncData)
│   ├── lib/             # Low-level API client (apiRequest, ApiError only)
│   ├── pages/           # Route-level page components (9 public pages + Login, Admin, NotFound)
│   ├── services/        # Async service layer (contentService, contactService, adminService)
│   ├── types/           # Shared TypeScript interfaces
│   ├── utils/           # Pure helper functions (medal tallies, stats, formatting)
│   ├── App.tsx          # Route switcher + theme provider
│   ├── main.tsx         # React entrypoint
│   └── router.tsx       # Custom History API router + metadata sync
├── server/              # Express 5 + Mongoose RBAC/CMS API (ES Modules)
├── public/              # Static assets (favicon, etc.)
├── docs/                # CMS & RBAC specifications (planned / project docs)
├── index.html           # Base HTML shell & font/meta configuration
├── package.json         # Frontend scripts & dependencies (pnpm)
└── vite.config.ts       # Vite configuration
```

---

## 3. Non-Negotiable Content & Privacy Rules

1. **Repository-Wide Privacy Scope**: All privacy and safety rules apply across the entire repository—including client code (`src/`), Express backend (`server/`), CMS seed fixtures (`server/scripts/data/defaultCmsSeed.json`), automated tests, and documentation. Never publish personal mobile numbers or personal email addresses on the public site; when an official contact is unavailable, display `"Contact details coming soon"`. Tests must use obviously fake contact details (e.g., `+91-90000-00000`, `@example.com`).
2. **CMS Seed Sync**: Whenever content or privacy rules change under `src/data/`, review and update corresponding entries in `server/scripts/data/defaultCmsSeed.json` so seed data never reintroduces stale or private information (and never run destructive database resets or unprompted seeding).
3. **Protect Minors**: Never publish sub-junior or junior athlete names (or unconfirmed individual portraits) without confirmed written parental consent. Display competition results without child names when consent is absent. IDs, file names and image names must never contain a withheld person's name.
4. **Never Invent Facts or `"Verified"` Claims**: Never fabricate association information, people, titles, dates, testimonials, corporate partners, video URLs, or quotes. Never add `"Verified"` or `"Official"` labels to unconfirmed records—retain `[VERIFY]` badges until confirmed in writing by SDWA / WAO.
5. **Honest Placeholders**: Use the neutral portrait placeholder ([src/assets/sdwa/portrait-placeholder.svg](src/assets/sdwa/portrait-placeholder.svg)) whenever an individual portrait is unavailable or unconfirmed. Never substitute dojo venue photos or unrelated photos as personal portraits.
6. **Sample Notice**: Keep `<SampleContentBanner />` visible across all 9 visitor pages until official association confirmation replaces prototype content.

---

## 4. Export & TypeScript Rules

- **Named Exports Only**: Export all components, pages, hooks, services, data modules, types, and utilities as **named exports** (e.g., `export const AboutPage: React.FC = ...`). The only default export exception is `src/main.tsx` mounting `export default function App()` from `src/App.tsx`.
- **Strict TypeScript**: `tsconfig.json` enforces `"strict": true` and `"noEmit": true`. Do not use `any`, type assertions that bypass safety (`as any`), or `@ts-ignore` / `@ts-expect-error` to silence errors.
- **Explicit Domain Interfaces**: Keep shared interfaces cleanly typed in `src/types/` (or exported data contracts) and run `pnpm run typecheck` (`tsc --noEmit`). *(Remember: `vite build` strips types and does NOT perform type checking.)*

---

## 5. Component, Styling & File Size Rules

- **400-Line Hard Limit**: Keep **every source file under `src/` below 400 lines**. Split large data modules by domain, large CSS into theme/base/component stylesheets, oversized pages into section & popup components, and repeated card builders into reusable helpers.
- **Data-Driven Copy, Headings & Dynamic Dates**: Store all visitor page text, headings, labels, empty/success states, and links in data modules under `src/data/`—never hardcode editorial copy or contact values directly in JSX components. Do not hardcode calendar dates or outdated initial month values (compute the current calendar month dynamically from `new Date()`).
- **Preserve Approved UI & Functionality**: Preserve existing website functionality, accessibility, and approved dark/light visual design during maintenance tasks.
- **Theme CSS Variables (Dark & Light)**: Support both `[data-theme="dark"]` (`:root`) and `[data-theme="light"]`. Never hardcode raw `#xxxxxx` hex color codes or repeated inline `style={{ background: "linear-gradient(...)" }}` inside page or component files; use CSS custom properties (`var(--ink)`, `var(--gold)`, `var(--gold-text)`, `var(--panel)`, `var(--line)`, `var(--text-main)`, `var(--text-soft)`, `var(--muted)`, `var(--red)`) and named CSS utility classes instead.
- **Tailwind CSS v4 Cascade**: Global CSS resets/element styles belong inside `@layer base { ... }` so Tailwind utility classes continue to work predictably.

---

## 6. Services Layer & Async Data Rules

- **Strict Layer Separation**:
  - `src/lib/api.ts` contains **only** the low-level transport helper (`apiRequest`) and `ApiError`.
  - `src/services/` (`contentService.ts`, `contactService.ts`, `adminService.ts`) owns all data fetching and mutation calls.
  - `src/hooks/useAsyncData.ts` manages async state (`{ data, isLoading, error, retry }`).
- **No Direct Data or Network Access in UI**: Page and UI components under `src/pages/` and `src/components/` must **never** import content directly from `src/data/` or call `apiRequest()` directly—they call services via `useAsyncData()` (or service functions for mutations) and must always render:
  1. Loading state
  2. Error state with a functional `"Try again"` (`retry`) button
  3. Normal content state

---

## 7. Routing, Admin Separation & SEO Rules

- **Keep Admin Separate from Visitor Bundle**: Do **not** link `/login`, `Staff Sign-In`, or `Admin Portal` in public navigation or the public footer.
- **Lazy Loading & 404 Handling**: Lazy-load `LoginPage` and `AdminPage` using `React.lazy()` wrapped in `Suspense`, and render a dedicated `NotFoundPage` for any unknown route rather than silently redirecting to `/`.
- **Metadata**: Keep accurate `<title>` and `<meta name="description">` in `index.html`, and update both `document.title` and meta description on route changes in [src/router.tsx](src/router.tsx).

---

## 8. Accessibility & Security Requirements

### Accessibility
- **Popups / Modals**: Move keyboard focus into the modal on open, trap `Tab` / `Shift+Tab` inside the dialog while open, close on `Escape` and outside backdrop click, lock background scroll while open, and return focus to the triggering element on close.
- **Timers & Listeners**: Always clear `setTimeout` / `setInterval` timers and remove `window`/`document` event listeners in `useEffect` cleanup functions.
- **Keyboard, Lists & Media**: Preserve `:focus-visible` outlines, respect `prefers-reduced-motion`, use stable list `key` values (avoid bare array index keys for dynamic text/items), name all `useEffect` dependencies explicitly, and load Google Fonts via `<link rel="preconnect">` + `<link rel="stylesheet">` in `index.html` rather than CSS `@import`.
- **URL Safety & Data-Driven Links**: Always encode dynamic query values placed into URLs with `encodeURIComponent()`. Every link originating from data must pass through `isSafeUrl()` (`src/utils/url.ts`, allowing only `https:`, `tel:`, and `mailto:`) before being rendered.
- **Browser Storage Reliability**: Browser storage must only be accessed through [src/utils/storage.ts](src/utils/storage.ts) (`readSetting` / `saveSetting`). Storage utilities must wrap `localStorage` access in `try/catch` and never throw errors.
- **Visitor-Safe Network Errors**: Visitors must never receive technical internal error messages (such as backend port numbers or local server setup instructions). Log technical transport failures with `console.error` and present friendly visitor copy sourced from `src/data/`.

### Security
- **No Secrets in Code or Git**: Never commit `.env` files, `JWT_SECRET`, `MONGODB_URI`, passwords, or tokens. Client auth relies exclusively on the `httpOnly` `sdwa_auth` cookie (never `localStorage`).
- **Safe Rendering & External Links**: Never use `dangerouslySetInnerHTML`, `innerHTML`, or `eval()`. Every `target="_blank"` external link must include `rel="noopener noreferrer"`.
- **RBAC Boundaries**: Do not weaken `ProtectedRoute`, `requireAuth`, or `requirePermission`, and never relax or bypass backend role checks or `.env` configuration.

---

## 9. Formatting, Linting & Testing Standards

- **Formatter**: `oxfmt` (`pnpm run format` / `pnpm run format:check`).
- **Linter**: ESLint with `typescript-eslint`, `react-hooks`, and `jsx-a11y` rules (`pnpm run lint`). Zero warnings/errors allowed without fixing root causes—never disable checks to pass CI.
- **Tests**: Vitest + React Testing Library (`jsdom`) for pure logic, hooks (`useAsyncData`), and critical error UI flows; Node built-in test runner (`npm test` in `server/`) for backend middleware/RBAC tests.

---

## 10. Git Branch, PR & Verification Workflow

- **Never push or commit directly to `main`**. Always create a dedicated branch (e.g., `fix/repo-review-14-dec`, `feat/<topic>`, `fix/<topic>`) from the latest `main`.
- **Small, Focused Commits**: Make one clear commit per fix or cohesive task with descriptive messages (`fix: ...`, `feat: ...`, `docs: ...`, `chore: ...`).
- **Pull Requests & Protection**: Open a Pull Request on GitHub for review and CI verification before merging into protected `main`. Never force-push (`--force`).
- **Git LFS**: Binary image/media assets are stored with Git LFS (`.gitattributes`). Always ensure `git lfs install` and `git lfs pull` are active when cloning or deploying.
- **Verify Before Reporting**: Never mark any task or check complete unless actually executed cleanly after the final edit.
