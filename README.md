# Sundargarh District Wushu Association (`sundargarh-wushu-website`)

Official web platform and internal RBAC/CMS portal prototype for the **Sundargarh District Wushu Association (SDWA)** — affiliated with the Wushu Association of Odisha (WAO, est. 1992).

> **Note on Prototype Data:** Public pages currently display a sample content banner, with unconfirmed district details clearly marked `[VERIFY]` pending official SDWA / WAO confirmation.

---

## Tech Stack

- **Frontend:** React 19, TypeScript 5.7 (`strict` mode), Vite 8, Tailwind CSS v4, custom History API router
- **Backend (`server/`):** Node.js 22 (ES Modules), Express 5, MongoDB + Mongoose, `bcryptjs`, `jsonwebtoken` (`httpOnly` cookie auth), `express-rate-limit`, CORS
- **Package Management & Formatting:** `pnpm` (10.34.3), `oxfmt`
- **Asset Storage:** Git LFS for binary media (`*.webp`, `*.png`, `*.jpg`, `*.mp4`, etc.)

---

## Project Structure

```text
.
├── src/                        # React + TypeScript frontend
│   ├── assets/                 # WebP, PNG, SVG imagery & neutral portrait placeholder
│   ├── components/             # Layout, PageHeader, SampleContentBanner, Carousel, Tree, Admin panels
│   ├── context/                # AuthContext
│   ├── data/                   # Typed editorial content modules
│   ├── lib/                    # Low-level HTTP fetch wrapper (apiRequest, ApiError)
│   ├── pages/                  # 9 visitor pages + LoginPage + AdminPage
│   ├── App.tsx                 # Root shell, theme toggle & routing switch
│   ├── index.css               # Global theme tokens & styles
│   ├── main.tsx                # React DOM mount
│   └── router.tsx              # History API router & document title manager
├── server/                     # Express 5 + Mongoose backend
│   ├── scripts/                # Role seeding/verification, Platform Admin bootstrap, CMS seed
│   ├── src/
│   │   ├── config/             # Auth secret validation & MongoDB connection
│   │   ├── middleware/         # Error handler, cookie JWT auth, RBAC permissions
│   │   ├── models/             # User, Role, CmsEntry, ContactMessage
│   │   └── routes/             # /api/health, /api/auth, /api/admin, /api/cms, /api/messages
│   ├── tests/                  # Backend automated tests (node --test)
│   └── .env.example            # Backend environment template (never commit real .env)
├── public/                     # Static public files (favicon)
├── .figma/                     # Figma Make metadata (reviewed in repository cleanup)
├── .gitattributes              # Git LFS tracking rules
├── .mise.toml                  # Expected Node.js (22) and pnpm (10.34.3) versions
├── index.html                  # HTML entrypoint
├── package.json                # Frontend dependencies & scripts
├── tsconfig.json               # Strict TypeScript config
└── vite.config.ts              # Vite config + /api proxy to localhost:4000
```

---

## Prerequisites & Git LFS Setup

1. **Node.js & pnpm:** Node.js `22` and `pnpm` `10.34.3` (see `.mise.toml`).
2. **Git LFS (Required for Images):** This repository stores `.webp` and `.png` images in Git LFS. Before building or deploying, ensure Git LFS is installed and media files are pulled:

```bash
git lfs install
git lfs pull
```

Without Git LFS, cloned environments will receive tiny LFS pointer text files instead of actual `.webp`/`.png` images.

---

## Installation

### 1. Frontend Dependencies

```bash
pnpm install
```

### 2. Backend Dependencies & Environment

```bash
cd server
npm install
cp .env.example .env
```

Fill in `server/.env` locally (never commit `server/.env` to Git):

| Variable | Description | Example / Default |
|---|---|---|
| `PORT` | Express API port | `4000` |
| `MONGODB_URI` | MongoDB connection string | Local or Atlas URI (keep secret) |
| `CLIENT_URL` | Allowed CORS frontend origin(s), comma-separated | `http://localhost:8443` |
| `JWT_SECRET` | Secret key for signing JWT auth cookies | Strong random 32+ char secret (keep secret) |
| `JWT_EXPIRES_IN` | JWT cookie/token lifetime | `7d` |

### 3. Frontend Environment Variables (Optional locally)

During local development, Vite proxies `/api/*` directly to `http://localhost:4000`. Customize only when needed:

| Variable | Where Used | Purpose | Default |
|---|---|---|---|
| `PORT` | `vite.config.ts` | Vite dev & preview server port | `8443` |
| `VITE_API_PROXY_TARGET` | `vite.config.ts` | Target URL for `/api` dev proxy | `http://localhost:4000` |
| `VITE_API_BASE_URL` | `src/lib/api.ts` | Backend base URL when frontend & backend are hosted on separate origins | `""` (same origin / Vite proxy) |

---

## Running Locally

### Start Backend (`http://localhost:4000`)

```bash
cd server
npm run seed:roles      # Idempotent seed of the 5 SDWA system RBAC roles
npm run verify:roles    # Verify role definitions and permissions in MongoDB
npm run create-admin    # Interactive prompt to create initial Platform Admin user
npm run dev             # Starts Express API with nodemon on port 4000
```

Optional CMS content seed (populates CMS collections when setting up CMS records):

```bash
cd server
npm run seed:cms
```

Check backend health: `GET http://localhost:4000/api/health`

### Start Frontend (`http://localhost:8443`)

From the project root:

```bash
pnpm dev
```

Visit `http://localhost:8443/`.

---

## Available Scripts

### Frontend (Project Root)

| Script | Command | Purpose |
|---|---|---|
| `pnpm dev` | `vite` | Start Vite dev server on port `8443` with `/api` proxy |
| `pnpm build` | `vite build` | Build production static bundle to `dist/` |
| `pnpm preview` | `vite preview` | Preview built `dist/` bundle locally on port `8443` |
| `pnpm format` | `oxfmt src` | Format frontend files in `src/` with `oxfmt` |
| `pnpm format:check` | `oxfmt --check src` | Verify `src/` formatting without writing changes |
| `pnpm lint` | `eslint src` | Run ESLint (TypeScript, React Hooks, JSX a11y rules) |
| `pnpm typecheck` | `tsc --noEmit` | Run strict TypeScript type checks |
| `pnpm test` | `vitest run` | Run frontend unit & React Testing Library tests |
| `pnpm check:size` | `node scripts/check-size.mjs` | Fail if any code file under `src/` exceeds 400 lines |
| `pnpm run ci` | `format:check` -> `lint` -> `typecheck` -> `test` -> `check:size` -> `build` | Full automated quality & build pipeline |

### Backend (`server/`)

| Script | Command | Purpose |
|---|---|---|
| `npm run dev` | `nodemon src/index.js` | Start backend with hot reload |
| `npm start` | `node src/index.js` | Start backend in production mode |
| `npm test` | `node --test tests/*.test.js` | Run backend Node.js test suite |
| `npm run seed:roles` | `node scripts/seedRoles.js` | Seed the 5 RBAC system roles |
| `npm run verify:roles` | `node scripts/verifyRoles.js` | Audit seeded roles against RBAC rules |
| `npm run seed:cms` | `node scripts/seedCms.js` | Seed CMS content collections |
| `npm run create-admin` | `node scripts/createPlatformAdmin.js` | Secure interactive CLI bootstrap for first Platform Admin |

---

## API & Database Overview

- **Auth & Sessions:** `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `POST /api/auth/change-password`. Uses signed JWT inside an `httpOnly` `sdwa_auth` cookie (`SameSite` protection; `Secure` when `NODE_ENV=production`) and rate limiting on login.
- **Public Enquiries:** `POST /api/messages` saves contact form submissions into MongoDB (`ContactMessage`).
- **Admin & CMS Routes:** Protected by `requireAuth` + `requirePermission(...)` for users, roles, CMS sections, and visitor enquiries.
- **Database Models:** `User`, `Role`, `CmsEntry`, and `ContactMessage` in `server/src/models/`.

---

## Testing & Building

### Frontend Unit & Component Tests

```bash
pnpm run test
```

### TypeScript Check, Lint, Format & Production Build

```bash
pnpm run format:check
pnpm run lint
pnpm run typecheck
pnpm run check:size
pnpm run build
```

### Backend Tests

```bash
cd server
npm test
```

---

## Git Workflow

1. **Never push directly to `main`.** Protect `main` on GitHub (`Require a pull request before merging`).
2. Create a new branch from `main` for every fix or feature (e.g., `git checkout -b fix/my-fix`).
3. Make small, clear commits (`fix: ...`, `docs: ...`, `feat: ...`).
4. Run checks locally (`tsc --noEmit`, `pnpm run build`, server tests), push your branch, and open a Pull Request on GitHub for review before merging.

---

## Deployment Notes

- **Frontend (Static Hosting — Vercel / Netlify / Cloudflare Pages / Render Static):**
  - Ensure the build host supports **Git LFS** so images are checked out cleanly.
  - Set `VITE_API_BASE_URL` to your deployed backend URL if frontend and API live on different domains.
  - Build command: `pnpm install && pnpm run build` -> output directory `dist`.
- **Backend (Render / Node Host):**
  - Root directory: `server`, start command: `npm start`.
  - Configure environment variables: `NODE_ENV=production`, `PORT`, `MONGODB_URI`, `CLIENT_URL` (exact deployed frontend origin), `JWT_SECRET`, `JWT_EXPIRES_IN`.
  - For reverse-proxied hosts (like Render), configure `app.set('trust proxy', 1)` and request payload limits before public launch.
