# SDWA Database Backup & Recovery Procedure

## Routine Backups
- **MongoDB Atlas (Production):** Enable automated daily continuous/snapshot backups in Atlas with point-in-time recovery retained for at least 30 days.
- **Manual Logical Backup (Before Any Approved Migration):**
  ```bash
  mongodump --uri="$MONGODB_URI" --out="./backups/sdwa-$(date +%Y%m%d-%H%M)"
  ```
  Store backups outside the Git repository and restrict access to authorised officers. Never commit backup JSON/BSON files containing user accounts or visitor enquiries.

## Pre-Migration Safety Checklist
1. Verify target database name (`sdwa_dev_local` for local dev vs approved Atlas DB for production).
2. Capture a fresh timestamped backup and verify readability (`ls -lh` + sample collection counts).
3. Test any schema/seed update on a local disposable database first.
4. Obtain explicit approval before executing writes against production.

## Recovery Procedure
1. Place the API into maintenance mode or pause writes.
2. Restore into a **staging database name first** using `mongorestore` and verify document counts (`users`, `roles`, `organisationunits`, `cmsentries`, `auditlogs`, `contactmessages`).
3. Run `node scripts/verifyRoles.js` against the restored database.
4. Promote/swap `MONGODB_URI` only after verification, restart the API, and confirm `GET /api/health` returns `{"status":"ok","db":"connected"}`.
