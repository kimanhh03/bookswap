# Lab 04 notes – Testing with AI

## Part A – Test setup (`chore/test-setup`)
| Layer | Tool | Where | Notes |
|-------|------|-------|-------|
| API | Vitest + Supertest | `server/tests/` | `makeTestApp()` builds the app on an **in-memory SQLite** DB → never touches `dev.db` |
| Client | Vitest + Testing Library + jsdom | `client/src/**/*.test.tsx` | |
| E2E | Playwright | `e2e/`, `playwright.config.ts` | `webServer` starts the API on a fresh `e2e.db` and the Vite dev server |

`npm test` ran with 0 tests (`passWithNoTests`) before any test existed; `npm run test:e2e` started both servers.

## Part B – Test-first feature: US-04 (`feat/us-04-borrow-request`)
Commit order (visible in `git log`):
1. `test: US-04 acceptance tests (failing)` – 7 tests, **6 red / 1 green**
2. `US-04: borrow requests – …` – implementation; tests **7/7 green**, test file not modified
3. `US-04: Request button and message form on the Browse page`

**Why was 1 test green before the code existed?** `returns 404 for a book that does not exist` only checked `status === 404`. Express already returns 404 for an unknown route, so the test passed for the wrong reason. → see *weak-test hunt*.

**Test I had to adjust before committing the red tests:** the "lent book" test first used `POST /api/requests/:id/accept`, which is US-05 and does not exist yet. Changed it to set `status = 'lent'` directly in the test DB (comment in the test explains why).

**Diff review after green:** no special-casing of test data (no `if (title === "Clean Code")`); the rules live in `services/requests.ts` and are generic (`owner_id === requesterId`, `status !== 'available'`, pending duplicate query).

## Part C – Grow the suite + E2E
Suite now: **24 unit/API tests + 2 E2E**.

| File | Tests | What they cover |
|------|-------|-----------------|
| `server/tests/borrow-requests.test.ts` | 7 | US-04 criteria, 404, 401 |
| `server/tests/books.test.ts` | 7 | US-01 validation/CRUD/403, US-03 search, LIKE wildcards |
| `server/tests/auth.test.ts` | 5 | US-02: bcrypt hash stored, 409 any case, 8-char rule, same 401 message, tampered token |
| `client/src/components/BookForm.test.tsx` | 2 | blank title not submitted; all fields submitted |
| `client/src/components/RequestForm.test.tsx` | 3 | 300-char limit without API call; confirmation; server error shown |
| `e2e/main-flow.spec.ts` | 1 | owner lists a book → another student searches and requests it (role/label locators only) |
| `e2e/smoke.spec.ts` | 1 | app loads |

**A new test found a real bug:** `treats % and _ in the search text as normal characters` failed – searching `%` returned **every** book, because `%` was passed into `LIKE` unescaped. Fixed in `services/books.ts` (escape `\ % _` + `ESCAPE '\'`), not in the test.

### Weak-test hunt
| Weak test | Why weak | Fix |
|-----------|----------|-----|
| `returns 404 for a book that does not exist` | passed **before** the route existed (Express default 404) – it did not test our code | now also asserts `error === "Book not found"` |

## Part D – CI
`.github/workflows/ci.yml`: `npm ci` → `npm run lint` (TypeScript type-check) → `npm test` → Playwright Chromium → `npm run test:e2e`; uploads `test-results/` on failure.
- _TODO (team, on GitHub): Settings → Branches → require the **CI / test** check before merging into `main`._

## Exit ticket – which test type catches it first?
| Bug | Test type |
|-----|-----------|
| `%` search returns every book | API (Supertest) |
| Request form calls the API with a 301-char message | unit (component) |
| Sign-up works but the header never shows the name | E2E |
| `parseDbDate` treats SQLite time as local time | unit |
