# Final Report – BookSwap

Team SE_18 · Course 4 – *The Modern AI Software Developer*

## 1. Problem & users
First- and second-year university students need printed textbooks for one semester (150–400k VND each), while older students keep the same books unused at home. Today they find each other in large Facebook groups where posts are buried within a day and nobody knows which books are still available. Details: [problem statement](problem-statement.md). _Evidence (survey numbers): TODO (team)._

## 2. Solution
BookSwap lets students list books they can lend, search by title, author or course code, send a borrow request, and lets the owner accept/decline and mark the book returned. All 5 Must stories of the [PRD](PRD.md) are done (US-01 … US-05) plus the Should story US-06 (list of my sent requests).

| Screen | Screenshot |
|--------|-----------|
| Browse (desktop) | `docs/ui/browse-after-desktop.png` |
| Browse (phone, 375 px) | `docs/ui/browse-after-phone.png` |
| My books | `docs/ui/my-books-desktop.png` |
| Requests | `docs/ui/requests-desktop.png` |

## 3. Architecture
```
Browser ──► React 18 + Vite + TS (Vercel)  ──VITE_API_URL──►  Express 5 + TS API (Render)  ──►  PostgreSQL (Neon)
                                                              /health · pino JSON logs        SQLite locally & in tests
```
Key decisions:
- **Knex instead of Prisma** – Prisma's engine download was blocked on our network; Knex runs the same queries on SQLite (local, tests) and PostgreSQL (production). Every API test runs on both in CI.
- **Business rules in services, HTTP in routes** – `services/requests.ts` holds the borrow rules (own book, duplicate, availability, owner-only answers) and runs state changes in one transaction with a conditional `UPDATE … WHERE status = 'available'`.
- **Bearer JWT** (7 days) – simple across Vercel/Render domains; moving to an httpOnly cookie is the top follow-up (see security report).

## 4. AI-native workflow
- **CLAUDE.md** grew from 41 lines (Session 2) to the current version with test, UI and 6 security rules. Each rule came from a real mistake (unused code left behind, test-changing risk, SQLite UTC dates, tokens-only UI, …).
- **Plan → small commits → read the diff.** Every story has its own branch and is merged with a merge commit; US-04 and US-05 were built **test-first** (the red-test commit comes before the implementation in `git log`).
- **Automations** ([automations.md](automations.md)): `/test-and-fix` (fix source, never tests, max 3 rounds), `code-reviewer` subagent with no edit tools, Playwright MCP.
- **What worked:** test-first stopped the agent from shaping tests to its code; the reviewer subagent found a real race condition before merge.
- **What did not:** the agent's code *looked* safe and still had bugs that only tests or careful reading found – dates 7 h off, `%` matching every book, a `"dev-secret"` fallback.

## 5. Quality
- **Tests:** 41 API + 5 component tests (Vitest, Supertest, Testing Library) and 5 Playwright E2E tests (main flow, smoke, axe accessibility at 1280 px and 375 px, keyboard).
- **CI** ([ci.yml](../.github/workflows/ci.yml)): `npm audit --audit-level=high`, type-check, unit/API tests, E2E; a second job runs the API tests on PostgreSQL; Semgrep job (informational).
- **Security** ([security-report.md](security-report.md)): 5 fixes with regression tests – no stack traces to clients, no hard-coded JWT secret, vulnerable dependencies upgraded (6 → 0), CORS allowlist + helmet, sign-in rate limit.
- **Review** ([review-comparison.md](review-comparison.md)): AI review of the US-05 PR gave 7 comments, 6 valid; 4 fixed (e.g. deleting a lent book). Human/cross-team half: TODO (class).
- **Accessibility:** Lighthouse 100 on Browse and Login; WCAG A/AA axe checks in CI.

## 6. Deployment & operations
- Config for Render (`render.yaml`) and Vercel (`client/vercel.json`) is in the repo; steps in the [runbook](runbook.md). _Public URLs: TODO after the first deploy._
- `/health` checks the DB; one JSON log line per request with a request id that is also returned in 500 responses; the server refuses to start with missing production config.
- Incident drill rehearsal ([postmortem](postmortem-drill.md)): DB outage diagnosed from `/health` + logs; our first recovery attempt failed (start script), which taught us to verify the dependency before blaming the app; 3 action items done the same day.

## 7. Team contribution
| Member | Role(s) | Main features / docs | PRs authored / reviewed |
|--------|---------|----------------------|-------------------------|
| Lê Thị Kim Anh | QA/Test lead | test setup, US-04/05 tests, security regression tests, a11y checks, bug hunt | TODO |
| _member 2_ | | | |
| _member 3_ | | | |
| _member 4_ | | | |
| _member 5_ | | | |

## 8. Lessons learned & next steps
- Write the failing test first, and check that it fails **for the right reason** (our 404 test passed before the route existed).
- Read the diff for what is *left behind*, and run tools with different rule sets (axe ≠ Lighthouse; Semgrep found no security issue while a manual read found the worst one).
- Next: httpOnly cookie for the token, due dates + reminders, ratings after return, uptime monitor on `/health`.
- **EXE101 potential:** pilot with one faculty's student union at the start of a semester, when demand peaks.
