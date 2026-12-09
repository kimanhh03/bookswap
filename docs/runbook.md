# Runbook – BookSwap

## Service overview
- **Frontend URL:** _TODO after first deploy_ (Vercel, project root `client/`)
- **Backend URL:** _TODO after first deploy_ (Render web service `bookswap-api`, `render.yaml`)
- **Health check:** `GET <backend>/health` → `200 {"status":"ok","db":"ok"}` or `503 {"status":"error","db":"error"}`
- **Database:** Neon (PostgreSQL, free tier), connection string with `?sslmode=require`
- **Owners (on-call this week):** _TODO_

```
Browser ──► Vercel (static React build, VITE_API_URL) ──► Render (Express API, /health, JSON logs) ──► Neon PostgreSQL
```

## Run locally
```bash
cp .env.example server/.env     # defaults: SQLite file, random JWT secret
npm install
npm run dev                     # http://localhost:5173 (API on :3000)
npm test && npm run test:e2e
```
Test the API against PostgreSQL (throw-away database – it is wiped for every test):
```bash
TEST_DATABASE_URL=postgres://user:pass@localhost:5432/bookswap_test npm test -w server
```

## Environment variables
| Name | Where set | Required | Purpose |
|------|-----------|----------|---------|
| `NODE_ENV` | Render (`render.yaml`) | prod | `production` turns on the checks below |
| `DATABASE_URL` | Render dashboard (secret) | prod | Neon connection string; locally `file:./dev.db` |
| `JWT_SECRET` | Render dashboard (secret) | prod, ≥ 32 chars | signs login tokens; **rotating it signs everyone out** |
| `CORS_ORIGIN` | Render dashboard | prod | Vercel URL(s), comma-separated |
| `TRUST_PROXY` | `render.yaml` = 1 | prod | real client IP for rate limiting |
| `PORT` | Render sets it | – | default 3000 |
| `LOG_LEVEL` | optional | – | default `info` |
| `VITE_API_URL` | Vercel project env | prod build | Render URL, no trailing slash |

The server **refuses to start** if a required production variable is missing – check the first log line (`"level":60`).

## Deploy
1. Open a PR → CI must be green (`test`, `postgres`; `security` is informational).
2. Merge to `main` → Render builds (`npm ci && npm run build -w server`) and starts (`npm run start -w server`); migrations run on boot. Vercel builds `client/`.
3. Check: `curl <backend>/health` = 200, then run the main flow on a phone (sign in → search → request).
4. Render dashboard → *Events* shows "Deploy live"; Vercel → *Deployments* shows "Ready".

## Roll back
- **Backend:** Render → service → *Events* → previous successful deploy → **Rollback**. Then fix forward with a PR.
- **Frontend:** Vercel → *Deployments* → previous deployment → **Promote to Production**.
- **Bad migration:** migrations only add (never edit merged ones). Roll back the code first; if a migration must be undone, write a new migration – do not edit the DB by hand without a backup (Neon → *Branches* → restore point).

## Logs
Render → service → *Logs*. One JSON line per request: `req.id`, `req.method`, `req.path`, `res.status`, `responseTime`.
- errors only: filter `"level":50`; startup failure: `"level":60`
- a user reports an error → ask for the **requestId** shown in the 500 response → search it in the logs.
- `/health` calls are not logged (noise).

## Known issues / common alerts
| Symptom | Likely cause | First action |
|---------|-------------|--------------|
| First request takes 30–60 s | Render free tier sleeps when idle | open the app a few minutes before a demo |
| `/health` 503, logs `ECONNREFUSED` / `Connection terminated` | DB down, Neon suspended, or wrong `DATABASE_URL` | check Neon status/console; check the env var was not changed in the last deploy |
| Service restarts in a loop, `"level":60 could not run migrations` | DB unreachable at boot | same as above – the app comes back by itself once the DB is reachable |
| `"level":60 JWT_SECRET is required…` | env var missing after a dashboard change | set it again (≥ 32 chars) and redeploy |
| Browser console: CORS error, API works with curl | `CORS_ORIGIN` does not match the Vercel URL exactly (https, no trailing slash) | fix `CORS_ORIGIN`, redeploy |
| Many 429 on sign-in from different users | `TRUST_PROXY` missing → everyone shares the proxy IP | set `TRUST_PROXY=1` |
| Everyone signed out at once | `JWT_SECRET` was rotated | expected; announce it |
