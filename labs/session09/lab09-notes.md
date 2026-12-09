# Lab 09 notes – Ship it: deploy & operate (M3)

## Part A – Production readiness (done, merged: `ops/deploy`, `ops/drill-fixes`)
| Lab item | Where | Verified |
|----------|-------|----------|
| PostgreSQL via `DATABASE_URL` (SQLite stays for local/tests) | `server/src/db/knex.ts` | all 41 API tests pass on **PostgreSQL 18** (embedded, locally) and on SQLite; CI job `postgres` runs them on Postgres 17 |
| `.env.example` lists every variable; server fails fast | `.env.example`, `server/src/config.ts` | `NODE_ENV=production node dist/index.js` without secrets → exits 1 with a clear message |
| `GET /health` → `{status, db}` / 503 | `server/src/app.ts` | tests + drill |
| Structured logging: one JSON line per request (method, path, status, ms, request id) | `server/src/logger.ts` (pino) | see drill log lines |
| Errors: stack trace only on the server; client gets `{ error, requestId }` | `server/src/app.ts` | test `request ids` |
| CORS only for the frontend URL | `CORS_ORIGIN` (Session 7) | tests |
| Real client IP behind Render's proxy | `TRUST_PROXY=1` | – |

## Part B – Deploy
Prepared, **not deployed** – deploying needs the team's own Render / Vercel / Neon accounts.
- Backend: `render.yaml` (Blueprint) – build, start, `/health` check, env vars (secrets `sync: false`).
- Frontend: `client/vercel.json` (Vite, SPA rewrites) + `VITE_API_URL`.
- Steps: `docs/runbook.md` → *Deploy*.
- [ ] _TODO (DevOps lead): create Neon DB → Render Blueprint from repo → set `DATABASE_URL`, `JWT_SECRET`, `CORS_ORIGIN` → Vercel import `client/` with `VITE_API_URL` → put both URLs in README → test on a phone → screenshot of Render logs._

## Part C – Incident drill
Rehearsed locally with a real fault (database stopped) – `docs/postmortem-drill.md`. 3 action items done the same day. Real drill on Render: _TODO (class)_.

## Part D – Docs
- `docs/runbook.md` ✅
- `docs/postmortem-drill.md` ✅ (rehearsal)
- Demo Day slides: `docs/demo-day.pdf` ✅ (8 slides; URLs and team slide to fill in)

## Exit ticket – Demo Day run-sheet (draft)
| Part | Who | Backup |
|------|-----|--------|
| Problem & user | Product owner | – |
| Live demo (public URL, phone) | Tech lead drives, QA lead narrates | 2-min screen recording |
| How we worked with agents | Kim Anh (QA) | – |
| Quality (tests, security, ops) | Security & DevOps lead | – |
| Next steps | Reviewer | – |
