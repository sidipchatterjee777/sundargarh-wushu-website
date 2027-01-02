# SDWA Website & ERP — Security & RBAC Audit

**Audit Date:** 2 January 2027  
**Branch / Commit:** `docs/sdwa-production-handover` (`b6e547a`)  
**Scope:** Authentication, JWT/cookies, 5-role RBAC hierarchy, permission registry, org-unit isolation, CMS field security, audit logging, HTTP headers & dependency audit.

---

## 1. Five System Roles & Authority Hierarchy (`sdwa_dev_local`)

| Role Name | Slug | Runtime Rank | Runtime Org Scope | Stored DB Perms | Effective Session Perms | DB `authorityRank` / `orgScope` |
|---|---|---:|---|---:|---:|---|
| Platform Admin | `platform-admin` | `100` | `all` | `142` | **`165`** | `null` / `null` (`DEF-003`) |
| Association Admin | `association-admin` | `80` | `all` | `139` | `139` *(+ `dashboard.view` if omitted)* | `null` / `null` (`DEF-003`) |
| Media, News & Gallery Editor | `media-news-gallery-editor` | `40` | `subtree` | `26` | `26` | `null` / `null` (`DEF-003`) |
| Technical & Trials Coordinator | `technical-trials-coordinator` | `40` | `subtree` | `21` | `21` | `null` / `null` (`DEF-003`) |
| Secretariat & Visitor Enquiry Desk | `secretariat-enquiry-desk` | `40` | `own` | `15` | `15` | `null` / `null` (`DEF-003`) |

### Explanation of `142` vs `165` Platform Admin Permissions (`DEF-014`)
- Directly verified from `server/src/config/permissionRegistry.js`: **`ALL_REGISTRY_PERMISSION_KEYS.length === 165`**.
- `server/src/utils/rbacHierarchy.js` (`resolveEffectivePermissions`) returns `[...new Set([...base, ...ALL_REGISTRY_PERMISSION_KEYS])]` for system `platform-admin`, giving **`165`** effective session permissions in `GET /api/auth/me` and `My Account`, while the `Roles & Permissions` directory card displays the `142` raw permission strings stored in MongoDB. Not a privilege leak — strictly a display clarity mismatch.

---

## 2. RBAC & Privilege-Escalation Controls

| Security Control | Verification Basis | Status |
|---|---|---|
| Separate `requireAuth` (identity) & `requirePermission` (authorization) | Source (`requireAuth.js`, `requirePermission.js`) + `12` unit tests | **PASS** |
| JWT pinned to `HS256`, `JWT_SECRET >= 32` chars in production | Source (`config/auth.js`, `requireAuth.js`) | **PASS** |
| Server-side session revocation via `User.tokenVersion` | `sessionInvalidation.test.js` + `mongoIntegration.test.js` | **PASS** |
| `canActOnRole` blocks rank-only indirect privilege escalation | `rbacDelegation.test.js` + real MongoDB integration | **PASS** |
| Association Admin scoped staff management (blocked from Platform Admin) | `associationAdmin.test.js` | **PASS** |
| Org subtree isolation (`DELETE /api/admin/users/:id`, org units, audit logs) | `rbacGovernance.test.js` + `routes/audit.js` | **PASS** |
| Inactive `OrganisationUnit` policy (no new assignments/parents; preserves login & subtree) | `rbacGovernance.test.js` | **PASS** |
| Self-protection guards (`Deactivate` & `Delete` disabled on `YOU`) | Live Chrome `/admin` → `Users & Access` | **PASS** |
| Root `SDWA-HQ` protected from Delete/Deactivate | Live Chrome `/admin` → `Organisation Units` | **PASS** |
| CMS field-level merge (`members.role`, `*.verified`, rejects `[Restricted]`, guards hidden POST) | `cmsFieldSecurity.test.js` + real MongoDB integration | **PASS** |
| No public `/api/auth/register`; no enquiry `PATCH` status route | Live `404` probes + `stage6Routes.test.js` | **PASS** |
| Spoofed `X-Role: platform-admin` / `X-Permissions: *` headers ignored | Live probe → `401` `"Authentication required"` | **PASS** |
| Forged cookie JWT (`sdwa_auth=invalid.forged.token`) rejected | Live probe → `401` `"Invalid or expired authentication session"` | **PASS** |
| Lower-role live browser matrix (`Association Admin`, `Coordinator`, `Editor`, `Desk`) | Only Platform Admin session active in Chrome | **NOT TESTED** *(live)* |

---

## 3. OWASP & Application Security Posture

| Check | Observed Evidence | Status |
|---|---|---|
| **Broken Access Control** | All `17` unauthenticated protected endpoints returned `401`; backend checks permissions server-side | **PASS** |
| **User Enumeration on Login** | `401` returns generic message under Password field (`LoginPage.tsx` lines 63–69) | **PASS** |
| **Brute-Force Protection** | `loginRateLimiter` limits failed attempts per IP & account, ignores spoofed `X-Forwarded-For` unless `TRUST_PROXY` set; enquiry limiter `15 / 15 min` | **PASS** |
| **ReDoS / Regex Injection** | `routes/audit.js` escapes regex metacharacters on `action` filter | **PASS** |
| **Security Headers (Helmet)** | `x-powered-by: null`, `x-content-type-options: nosniff`, `x-frame-options: SAMEORIGIN`, `strict-transport-security: max-age=31536000; includeSubDomains`, `referrer-policy: no-referrer`, `csp: true` | **PASS** |
| **CORS Allowlist** | `http://localhost:8443` → `200`/`204` (`acao` + `acac: true`); `https://evil.example` → `403` | **PASS** |
| **Payload Size Cap** | `1.1 MB` JSON rejected with `413` `"request entity too large"` | **PASS** |
| **Audit Log Privacy** | `19` records in `sdwa_dev_local.auditlogs`, `0` secret leaks; `message.deleted` omits PII | **PASS** |
| **Stack Trace Exposure** | Suppressed in `NODE_ENV=production`, **but emitted on `400`/`403`/`413` when `NODE_ENV` is unset** (`DEF-002`) | **PARTIAL** |
| **Dependency Vulnerabilities** | `server` `npm audit --omit=dev`: **`0` vulnerabilities** (`107` prod deps) | **PASS** |

**P0 Critical Security Findings:** **None (`0`).**
