# Postmortem – Database outage (incident drill rehearsal) – blameless

- **Date / duration:** 2026-12-09, 02:30:17 – 02:31:04 UTC (≈ 47 s of errors; ≈ 13 s extra because the first recovery attempt failed)
- **Severity:** SEV2 (whole API down, no data loss)
- **Detected by:** `/health` → 503 and 5xx responses with `requestId`

> This is a **local rehearsal**: the production build (`NODE_ENV=production`, `node dist/index.js`) ran against PostgreSQL on the laptop and we stopped the database ourselves. The real drill (instructor breaks the deployed app on Render) is _TODO (class)_ – use this document as the template.

## Summary
The PostgreSQL server stopped. Every API call that touched the DB returned `500 {"error":"Internal error","requestId":…}` and `/health` returned 503. The first attempt to start the database failed (our start script tried to re-initialise an existing data directory), so the outage lasted longer than needed. After starting the DB correctly and restarting the API, `/health` was 200 and the main flow worked.

## Timeline (UTC)
| Time | Event |
|------|-------|
| 02:30:17 | `/health` = 200 `{"status":"ok","db":"ok"}` – baseline |
| 02:30:17 | **Fault:** PostgreSQL process stopped |
| 02:30:21 | `GET /api/books` → 500 with requestId `4f869a19…`; `/health` → 503 `{"db":"error"}` |
| 02:30:21 | Logs filtered on `"level":50`: `connect ECONNREFUSED 127.0.0.1:5433` – hypothesis: DB down, not an app bug |
| 02:30:26 | Mitigation 1: started the DB with the setup script → **failed** (`initdb: directory exists but is not empty`) – not noticed at first |
| 02:30:38 | `/health` still 503 → hypotheses: app pool vs. DB still down; checked the DB start log and port first: **nothing listening on 5433** → the DB was still down |
| 02:30:51 | Mitigation 2: started the DB without re-initialising → "postgres restarted on 5433" |
| 02:30:51 | API process had exited when we restarted it during the outage (migrations at boot failed) – plain-text stack in the log |
| 02:31:04 | API restarted → `/health` 200, `GET /api/books` 200 – **recovered** |

## Root cause
The database process stopped (simulated fault). Contributing factor to the longer outage: the recovery procedure for the DB was not written down, and the script we used re-initialised instead of restarting.

## How we diagnosed it
- `/health` separated "DB down" (503, `db: error`) from "app down" (no response) immediately.
- The JSON error line with the same `req.id` as the 500 response gave the exact cause (`ECONNREFUSED`, host and port).
- **Agent:** read the error lines and identified `ECONNREFUSED` on the DB port → "database unreachable", which was right. When `/health` stayed 503 after the first recovery attempt, two hypotheses were on the table: (a) the app's connection pool kept dead connections, (b) the DB was still down. Checking the DB side first (its start log and the port) confirmed (b) – the start script had failed. Lesson: confirm the dependency is really back before blaming the app.
- _TODO (real drill): paste the last 50 log lines (secrets removed) + `/health` + recent changes into the lab's ranking prompt and record whether the ranking was right._

## Fix
Start PostgreSQL correctly (no re-init), then restart the API.

## Action items
| Action | Owner | Due | Status |
|--------|-------|-----|--------|
| Log a JSON `fatal` line and exit when migrations fail at boot (was a plain-text stack) | DevOps lead | S9 | ✅ done (`ops/drill-fixes`) |
| Remove the duplicate generic error line pino-http added to every 500 | DevOps lead | S9 | ✅ done |
| Runbook: "DB down" row + "check the port / provider status before restarting the app" | DevOps lead | S9 | ✅ done (`docs/runbook.md`) |
| Uptime check on `/health` (free monitor, e.g. UptimeRobot) so we hear about outages first | _TODO_ | S10 | open |
| Run the real drill on Render and replace this rehearsal | team | S9 class | open |
