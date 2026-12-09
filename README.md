# BookSwap

Students lend and borrow used textbooks. Course 4 – *The Modern AI Software Developer* – team project (SE_18).

| | |
|---|---|
| Frontend (Vercel) | _TODO after deploy_ |
| Backend (Render) | _TODO after deploy_ – health: `/health` |
| CI | GitHub Actions – `.github/workflows/ci.yml` |

## Documents
| Session | Deliverable |
|---------|-------------|
| 1 | [Problem statement](docs/problem-statement.md) · [Lab 01 notes](labs/session01/lab01-notes.md) |
| 2 | [PRD](docs/PRD.md) · [CLAUDE.md](CLAUDE.md) · [Lab 02 notes](labs/session02/lab02-notes.md) |
| 3 | [Lab 03 notes](labs/session03/lab03-notes.md) · [AI Engineering Logs](logs/) |
| 4 | [Lab 04 notes](labs/session04/lab04-notes.md) (tests, CI) |
| 5 | [Automations](docs/automations.md) · [.claude/](.claude/) · [Lab 05 notes](labs/session05/lab05-notes.md) |
| 6 | [Lab 06 notes](labs/session06/lab06-notes.md) (UI options, accessibility) · [screenshots](docs/ui/) |
| 7 | [Security report](docs/security-report.md) · [Lab 07 notes](labs/session07/lab07-notes.md) |
| 8 | [Review comparison](docs/review-comparison.md) · [Bug hunt](docs/bug-hunt.md) |
| 9 | [Runbook](docs/runbook.md) · [Postmortem (drill)](docs/postmortem-drill.md) · [Lab 09 notes](labs/session09/lab09-notes.md) |
| 10 | [Final report](docs/final-report.md) · [Demo Day slides](docs/demo-day.pdf) · [Checklist](labs/session10/lab10-notes.md) |

Items marked **TODO (team)** need real teammates, accounts or class time (reviews by another person, v0/Bolt, deployment, MVP feedback issues).

## Team & roles
| Member | Role (S1–S5) | Role (S6–S10) |
|--------|--------------|---------------|
| Lê Thị Kim Anh | QA/Test lead | _TODO_ |
| _member 2–5_ | | |

## Stack
React 18 + Vite + TypeScript · Express 5 + TypeScript · Knex (SQLite locally, PostgreSQL in production) · zod · bcrypt + JWT · Vitest, Supertest, Testing Library, Playwright, axe-core

## Requirements
- Node.js 22 LTS, npm 10
- Git

## Setup & run (local)
```bash
git clone <repo-url> bookswap
cd bookswap
npm install
cp .env.example server/.env     # optional – defaults work for local dev
npm run dev
```
- Web app: http://localhost:5173
- API: http://localhost:3000/api/books

The SQLite database file is created at `server/dev.db` on first start (migrations run automatically).

## Tests
```bash
npm run lint        # TypeScript type-check
npm test            # 41 API + 5 component tests
npm run test:e2e    # Playwright (first time: npx playwright install chromium)
```

## API
Auth: `Authorization: Bearer <token>` (🔒 = required). Errors: `{ "error": "…" }` (500: plus `requestId`).

| Method | Path | Body / query | Result |
|--------|------|--------------|--------|
| GET | `/health` | – | 200 `{status, db}` or 503 |
| POST | `/api/auth/signup` | `{ email, name, password }` | 201 `{ user, token }`, 400, 409 |
| POST | `/api/auth/login` | `{ email, password }` | 200 `{ user, token }`, 401, 429 |
| GET 🔒 | `/api/auth/me` | – | 200 `{ user }` |
| GET | `/api/books` | `?q=&includeLent=true` | 200, available books (search) |
| GET 🔒 | `/api/books/mine` | – | 200, my books |
| GET | `/api/books/:id` | – | 200 or 404 |
| POST 🔒 | `/api/books` | `{ title, author?, courseCode?, condition }` | 201 or 400 |
| PUT 🔒 | `/api/books/:id` | same as POST | 200, 400, 403, 404 |
| DELETE 🔒 | `/api/books/:id` | – | 204, 403, 404, 409 (lent) |
| POST 🔒 | `/api/books/:id/requests` | `{ message? }` (≤ 300) | 201, 400, 404, 409 |
| GET 🔒 | `/api/requests/incoming` · `/sent` | – | 200 |
| POST 🔒 | `/api/requests/:id/accept` · `/decline` · `/return` | – | 200, 403, 404, 409 |
