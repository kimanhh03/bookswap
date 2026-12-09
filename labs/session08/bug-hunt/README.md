# Bug Hunt – Session 8

A tiny task API (Express, in-memory data) with **5 bugs**. Your job is to find, prove and fix them using the method from the lab:
**reproduce → isolate → hypothesise → fix → regression test.**

```bash
npm install
npm test          # the existing tests pass – they don't catch the bugs
npm start         # API on http://localhost:3000
```
Pretend to be a user by sending the header `X-User-Id: 1` (or 2, or 3).

## Bug reports from users
1. "On page 1 of the task list, I never see the first task, 'Write PRD draft'." (`GET /api/tasks?page=1&limit=3`)
2. "Searching for `write` finds only one task, but there are two tasks with 'write' in the title."
3. "I asked for unfinished tasks with `?done=false`, and I got nothing – or the wrong tasks."
4. "User 2 managed to delete one of user 1's tasks!"
5. "I created a task with the tag `urgent`. Then my teammate created a task with no tags, and it showed up as `urgent` too."

For each bug: write a **failing test first**, then fix the root cause, then make sure all the tests pass.
Record in your notes: time spent, your hypothesis, and whether the agent's first guess was right.
