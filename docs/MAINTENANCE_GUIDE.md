# SDWA Website & ERP — Maintenance Guide

## Local Development Checks
- **Frontend:** `pnpm run ci` (`oxfmt --check src`, `eslint src`, `tsc --noEmit`, `vitest run`, `check:size`, `vite build`).
  - *Windows CRLF note:* If `oxfmt --check src` flags line endings after checkout, check `git config core.autocrlf`. GitHub Actions runs on Ubuntu with LF endings.
- **Backend:** `cd server && npm test` (runs unit tests, HTTP tests, and real MongoDB end-to-end integration tests using an isolated ephemeral database when local MongoDB is running).
- **Source Size Guard:** `node scripts/check-size.mjs` enforces `<= 400` lines across `src/`, `server/src/`, and `server/scripts/`.

## Dependency & Security Hygiene
- Run `npm audit --omit=dev` inside `server/` and `pnpm audit --prod` at root monthly.
- Current baseline (`2027-01-02`): **0 production vulnerabilities** in `server/` (`mongoose` upgraded past `GHSA-5cx5-32j5-vrmm`).
- Rotate `JWT_SECRET` immediately if compromise is suspected (rotating invalidates all active cookies immediately).

## Adding a New CMS Field or Section
1. Register the field/permission in `server/src/config/permissionDefsContent.js`.
2. Add the field schema to `src/data/cmsSchemasCore.ts` or `src/data/cmsSchemasDistrict.ts`.
3. Update `server/scripts/data/defaultCmsSeed.json` and `src/services/cmsMapper.ts` / `contentService.ts`.
4. Add unit + real MongoDB integration test cases before opening a PR.
