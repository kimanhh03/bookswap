# Lab 03 notes – Plan → Build → Verify

Two Must stories, one branch each, built in small committed steps:

| Story | Branch | Commits (steps) |
|-------|--------|-----------------|
| US-02 Sign up / sign in | `feat/us-02-auth` | 1) users + auth endpoints · 2) `requireAuth` + owner-only edit/delete · 3) client login page + auth context |
| US-03 Browse & search | `feat/us-03-search` | 1) search API · 2) Browse page + remove unused code |

## US-02 – plan (plan mode) and review
Plan proposed by the agent (3 steps, see `docs/notes/us-02.md`) → reviewed against the checklist:
- *Does each acceptance criterion have a verification?* Yes – curl for 409/401, UI for sign-up/sign-in.
- *Anything out of scope?* No – no password reset, no social login.
- *Unrelated changes?* One: `BooksPage` was renamed to `MyBooksPage` because the page now only shows the signed-in user's books. Accepted, because the story changes what the page is.
- Added to the plan: US-01's last criterion (403 when editing someone else's book), because it needs auth and was left open in Session 2.

### PR description – US-02 (acceptance criteria verified by hand)
| Criterion | How checked | Result |
|-----------|-------------|--------|
| Sign up with new email, name, 8+ char password → signed in, name in header | UI (Playwright script) | ✅ header shows "Kim Anh", redirected to /my-books |
| Already registered email → "Email is already registered" (409) | `curl` with `ANH@fpt.edu.vn` (different case) | ✅ 409 – email is normalised to lower case |
| Wrong password → "Invalid email or password" (401) | UI + curl | ✅ same message for unknown email and wrong password |
| Not signed in → `POST /api/books` 401 | curl without token | ✅ 401 `{"error":"Sign in required"}` |
| (US-01) edit/delete someone else's book → 403 | curl with user B's token on A's book | ✅ 403 for PUT and DELETE |

### What I changed in the agent's diff
- The service returned `created_at` straight from SQLite ("2026-12-09 02:01:33", no time zone). `new Date()` read it as **local time**, so the API returned a time 7 hours wrong (we are UTC+7). Added `parseDbDate()` that marks SQLite timestamps as UTC.
- `password` max length set to 72: bcrypt ignores bytes after 72, so a longer password would give a false sense of security.

## US-03 – plan and review
- Search is done in SQL with `lower(column) like ?` and **bound parameters** (no string concatenation).
- Results limited to 100 rows.
- Query string is validated with zod (`q` ≤ 100 chars, `includeLent` is `"true"`/`"false"`).

| Criterion | How checked | Result |
|-----------|-------------|--------|
| Search `swe201` → only the SWE201 book | UI with 4 books | ✅ |
| `lent` book hidden unless "show lent books" | set one book to `lent` in the DB, `GET /api/books` vs `?includeLent=true` | ✅ |
| No match → "No books found" | UI search `zzz` | ✅ |

**Diff-reading catch:** the agent first kept the old `list()` function next to the new `search()`. Nothing called it any more → removed (checklist: "unused files / code").

**Context reset:** after US-02 the agent wrote `docs/notes/us-02.md` with the progress; the conversation was cleared before starting US-03.

## Review
- PR template added: `.github/pull_request_template.md`.
- _TODO (team): each PR needs ≥ 2 review comments from another member on GitHub (one question, one suggestion)._

## Exit ticket
Changed line: `createdAt: new Date(r.created_at).toISOString(),` → `createdAt: parseDbDate(r.created_at),` – the original read SQLite's UTC time as local time and shifted every date by 7 hours.
