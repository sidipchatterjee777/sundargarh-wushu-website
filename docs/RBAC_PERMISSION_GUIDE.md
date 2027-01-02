# SDWA RBAC & Permission Governance Guide

## Five System Roles
| Role | Slug | Authority Rank | Default Org Scope | Summary |
|---|---|---:|---|---|
| Platform Admin | `platform-admin` | 100 | `all` | Full district + platform configuration (`look.*`, `navbar.edit`). |
| Association Admin | `association-admin` | 80 | `all` | All operational/editorial permissions, `navbar.view` only, plus subordinate staff management (`users.*`, `roles.assign`, `users.field.role.assign`, `users.reset_password`, `users.field.email.*`). |
| Technical & Trials Coordinator | `technical-trials-coordinator` | 40 | `subtree` | Trials, events, sub-events, dojos, localities (read), achievements, FAQs. |
| Media, News & Gallery Editor | `media-news-gallery-editor` | 40 | `subtree` | News, ticker, photos, videos, testimonials, spotlight, Home display counts. |
| Secretariat & Visitor Enquiry Desk | `secretariat-enquiry-desk` | 40 | `own` | Inbound enquiries (`messages.view`, `messages.delete`), contact, map, topics, read-only reference views. |

## Core Security Guarantees
1. **Server-Side Session Invalidation (`tokenVersion`):** Logout, self-service password change, and admin password reset increment `User.tokenVersion` so old JWT cookies return HTTP `401`.
2. **No Indirect Privilege Escalation (`canActOnRole`):** Non-platform administrators can manage a role or user **only** when the target role rank is strictly lower **and** the caller holds **every effective permission** granted by that target role.
3. **Organisation Subtree Isolation:** Non-platform callers with `own`, `subtree`, or `specific` scope cannot view, edit, or delete users/units outside their permitted boundary.
4. **Inactive Organisation Unit Policy:** Inactive units cannot receive newly created users, transferred users, newly added role scopes, or new child units; existing accounts retain login access so administrators can inspect and reassign them.
5. **CMS Field-Level Protection:** Member designation uses `members.field.role.edit`; verification badges use `*.field.verification.approve`. `PUT` and `PATCH` merge over stored records and never overwrite values with `"[Restricted]"`. Creating hidden items requires `${resource}.hide`.
6. **Non-PII Audit Logging:** Enquiry deletion logs only `Enquiry <id>` with empty `details` — never visitor names, phones, emails, or message bodies.
