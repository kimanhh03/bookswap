# Review Comparison Report – BookSwap (Session 8)

> Mini research question: **How does AI code review compare with human code review on our real code?**

## 1. Setup
- **PR reviewed:** our own `feat/us-05-answer-requests` (US-05, 10 files, +320 / −4 lines) – used as the sample because the cross-team pairing happens in class.
  _TODO (class): repeat on the PR the other team gives us, and give them ours._
- **Human reviewers:** _TODO (names)_ ; time spent: _TODO_
- **AI reviewer:** the lab's AI review prompt with the US-05 story + acceptance criteria, run after the merge on `git diff <merge>^1 <merge>`; time: about 5 minutes including reading the output.

## 2. Results
| # | Comment summary | Category | Found by | Valid? | Severity |
|---|-----------------|----------|----------|--------|----------|
| 1 | `DELETE /api/books/:id` lets the owner delete a book that is **lent**; the cascade deletes the accepted request, so the borrower loses the record | correctness | AI | Y | M |
| 2 | Accept / Decline buttons stay enabled while the request is in flight → a double click sends a second request that fails with 409 "Request is not pending" and shows an error | ux | AI | Y | L |
| 3 | `client/tsconfig.tsbuildinfo` (build output of `tsc -b`) is committed | docs/hygiene | AI | Y | L |
| 4 | `GET /api/requests/incoming` and `/sent` have no limit/pagination | performance / api-design | AI | Y (not urgent for a class project) | L |
| 5 | No component test for `RequestsPage`; only covered by E2E | tests | AI | Y | L |
| 6 | Accepting silently declines the other pending requests – owner sees no message about it | ux | AI | Partly – it is the PRD rule; a message would help | L |
| 7 | (earlier, before the merge – `code-reviewer` subagent) read-then-write race on accept | correctness | AI (subagent) | Y | M |
| h1… | _TODO: human comments, each tagged [category]_ | | Human | | |

## 3. Summary numbers
- Human comments: _TODO_ (valid: _TODO_)  AI comments: 7 (valid: 6 fully, 1 partly)  Overlap: _TODO_
- Acted on: #1, #2, #3, #7 fixed (`fix/review-findings`, US-05 branch); #4–#6 logged as follow-ups.

## 4. Examples
- **AI found, (expected) humans miss:** #1 – nobody on the team thought about deleting a lent book; the AI connected `onDelete("CASCADE")` in the migration with the delete route.
- **Humans found, AI missed:** _TODO_
- **AI comment that was wrong / weak:** #6 is partly a false positive – the behaviour is exactly what the PRD asks for; the AI did not know it was a product decision.

## 5. Heuristics for trusting AI review (from our data so far – update after the human round)
1. AI is good at **cross-file consequences** (migration cascade + route) that a reviewer reading one file misses → always run it on schema changes.
2. AI does not know **why** a product rule exists (#6) → check every UX/business comment against the PRD before acting.
3. AI review after the fact still finds things; run the `code-reviewer` subagent **before** opening the PR (it found the race in #7 before merge).
4. Hygiene comments (#3) are cheap wins – accept them without discussion.
