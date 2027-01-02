# SDWA Production Launch Checklist

All items marked `[APPROVAL]` require written approval before execution.

- [x] Official SDWA emblem copied to `public/favicon.png` (replaces placeholder favicon).
- [x] Helmet security headers, `x-powered-by` disabled, `1mb` JSON body limit, explicit `TRUST_PROXY` support.
- [x] `JWT_SECRET` >= 32-character enforcement in production mode.
- [x] Server-side JWT `tokenVersion` invalidation on logout, password change, and admin reset.
- [x] Indirect privilege escalation blocked via `canActOnRole`.
- [x] CMS field-level merge protects `members.role` and `*.verified` badges.
- [x] Login rate limiter skips successful logins, enforces account + IP limits, and ignores spoofed `X-Forwarded-For` unless `TRUST_PROXY` is configured.
- [x] `mongoose` upgraded past moderate advisory `GHSA-5cx5-32j5-vrmm` (`0` prod vulnerabilities).
- [x] GitHub Actions CI includes independent Frontend and Backend + `mongo:7` jobs.
- [ ] `[APPROVAL]` Select & provision production hosting (same-origin reverse proxy preferred).
- [ ] `[APPROVAL]` Configure production DNS and HTTPS certificates.
- [ ] `[APPROVAL]` Configure production env secrets (`MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`, `TRUST_PROXY`, optional `CLOUDINARY_*`).
- [ ] `[APPROVAL]` Enable Atlas daily automated backups and verify restore procedure.
- [ ] `[APPROVAL]` Run `seedRoles.js`, `verifyRoles.js`, `createPlatformAdmin.js`, and `seedCms.js` against production Atlas.
- [ ] `[APPROVAL]` Replace prototype `[VERIFY]` notices and remove `<SampleContentBanner />` once SDWA/WAO confirms all public records in writing.
- [ ] `[APPROVAL]` Complete post-deploy smoke test (9 public routes, login/logout, password change, CMS edit, enquiry submit/delete).
