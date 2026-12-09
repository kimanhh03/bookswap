# Lab 02 notes – Context Is Everything (M1)

## Part A – Agent as interviewer → PRD v1
The agent's interview questions and the **draft** decisions used for PRD v1.
_TODO (team): run the interview prompt together and confirm or change each decision – these drafts were written by Kim Anh with the agent, not yet agreed by the whole team._

| # | Agent's question | Draft decision |
|---|------------------|-----------------|
| 1 | Who is the primary user: the lender or the borrower? | Both are students; the borrower's pain (cost) is the main one, but without lenders there is no supply → design for the lender first (listing must take < 1 min). |
| 2 | Lend only, or also sell/exchange? | Lend only. Selling = payments = out of scope. |
| 3 | How do people meet to hand over the book? | Outside the app in v1 (message field in the request). |
| 4 | Does a lender need to approve each borrower? | Yes – accept/decline (US-05). |
| 5 | Is search by course code important? | Yes – students think in course codes (CSD201, SWE201). |
| 6 | Do you need accounts? | Yes, email + password. No social login. |
| 7 | What if several people request the same book? | Owner accepts one; the others are declined automatically. |
| 8 | Track due dates and reminders? | Won't in v1. |

Scope cuts in the draft: chat, ratings, photos, notifications, deposits.
Result: `docs/PRD.md` – 5 Must stories (US-01…US-05), each with ≥ 2 Given/When/Then criteria, and an explicit *Out of scope* list.

## Part B – CLAUDE.md
`CLAUDE.md` contains: project summary, stack, exact commands, structure, conventions, workflow rules. 43 lines.
Stack deviation recorded: Knex instead of Prisma (Prisma engine binaries could not be downloaded through our network proxy). **Needs instructor approval.**

## Part C – Scaffold + first feature (US-01 CRUD, without auth yet)
Branch `feat/scaffold` → merged with a merge commit.

Manual test of every CRUD action:
| Action | How | Result |
|--------|-----|--------|
| Create with empty title | UI Save | "Title is required", no request ✅ |
| Create | UI form | appears in list ✅ (API 201) |
| Edit + reload | UI | new title shown ✅ |
| Delete | UI + confirm | removed; `GET /api/books/1` → 404 ✅ |
| Validation on API | `curl -X POST … '{"title":""}'` | 400 `{"error":"Title is required"}` ✅ |

**Bug found while testing:** after clicking *Edit* and typing very fast, the author and course code were lost. Cause: the form's `onChange` handlers used `setForm({ ...form, … })` with the `form` value from an older render, while a `useEffect` was filling the form for editing. Fix: functional updates `setForm((f) => ({ ...f, … }))`.

Not done yet (by design – later stories): ownership check (US-01 last criterion needs auth from US-02). The API currently lets anyone edit/delete any book.

## M1 checklist
- [x] `docs/PRD.md` – 5 Must stories, testable criteria, out of scope
- [x] `CLAUDE.md` – commands verified
- [x] `client/` + `server/` scaffold, CRUD for Book
- [x] `README.md` with setup & run
- [x] `.env.example`; `.gitignore` contains `.env`
- [ ] README tested on a teammate's machine – _TODO (team)_
- [ ] PR reviewed and merged by another member – _TODO (team): the merge is in the history; review on GitHub needs a second person_

## Exit ticket
My acceptance criterion (QA lead): *"Given a book owned by someone else, when I send PUT or DELETE for it, then the API returns 403 and the book is unchanged."*
