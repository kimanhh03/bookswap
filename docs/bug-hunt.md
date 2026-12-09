# Bug hunt (Session 8)

App: `labs/session08/bug-hunt/` (copy of the instructor's app). Method: reproduce → isolate → hypothesise → fix → regression test.
Commits: `Session 8 bug hunt: … 5 failing regression tests` first, then **one commit per fix** (`bug-hunt #1` … `#5`). Result: **5 / 5 found and fixed**, 8/8 tests green.

| # | Symptom | Reproduce (failing test) | Isolate | Hypothesis (before fixing) | Fix (root cause) |
|---|---------|--------------------------|---------|----------------------------|------------------|
| 1 | Page 1 never shows "Write PRD draft" | `GET ?page=1&limit=3` → first 3 titles | `app.js` pagination | `start = page * limit` treats page 1 as the 2nd page (0-based maths on a 1-based page) | `start = (page - 1) * limit` |
| 2 | `write` finds 1 of 2 tasks | `GET ?q=write` → both "Write PRD draft" and "write test plan" | `app.js` search filter | `includes` is case-sensitive | lower-case both sides |
| 3 | `?done=false` returns nothing / wrong tasks | mark task 2 done; `done=false` → 6 open, `done=true` → [2] | `app.js` done filter | query values are strings; `Boolean("false") === true`, so `done=false` returns *finished* tasks | compare `"true"`/`"false"` strings; 400 for anything else |
| 4 | User 2 deleted user 1's task | `DELETE /api/tasks/1` as user 2 → expect 403 | `app.js` DELETE vs PATCH | DELETE checks sign-in but not ownership (PATCH does) | add `ownerId !== userId → 403` |
| 5 | Teammate's untagged task shows `urgent` | create with `["urgent"]`, then without tags → expect `[]` | `store.js` `createTask` | `Object.assign(DEFAULT_TASK, …)` mutates the shared default, and the `{ ...task }` copy is shallow → every task shares one `tags` array | build a new object with its own `tags` array; remove `DEFAULT_TASK` |

**Was the agent's first guess wrong anywhere?** Not in this run – each hypothesis was confirmed by the failing test before the fix. Bug 5 was the hardest: the first look suggested only "tags are pushed into a shared array"; reading `reset()` showed the shared object was also mutated on every `createTask` (id/title/ownerId overwritten on `DEFAULT_TASK`), so the fix removes the shared object completely, not only the array.
_TODO (pair in class): record time per bug and one case where your agent's first guess was wrong._

Also changed: `vitest` `^3` → `^5.1.2` in the bug-hunt app (vitest 3 pulls in a tinypool version with a critical advisory, see `docs/security-report.md`).
