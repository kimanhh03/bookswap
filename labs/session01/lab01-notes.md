# Lab 01 notes – From Prompt to Running App

> Author: Lê Thị Kim Anh (SE_18). The coding agent used for this run was Claude.
> Both apps are in this folder: `team-board-vague/` and `team-board-structured/`.

## Pre-flight check
| Command | Output |
|---------|--------|
| `git --version` | git 2.x |
| `node -v` | v22.23.5 |
| `npm -v` | 10.9.9 |

## Part A – Vague prompt: `make me a team task board app`
- **Stack it chose (not asked for):** one `index.html` with inline CSS and plain JavaScript. No build tool, no TypeScript, no framework.
- **Files created:** 1 (`team-board-vague/index.html`).
- **What works:** add a task; drag a card between *To Do*, *In Progress* and *Done* on a desktop browser.
- **What doesn't work:**
  - Nothing is saved: a page reload loses every task.
  - Empty tasks can be added (no validation, no length limit).
  - No assignee or created date.
  - The title is inserted with `innerHTML`, so typing `<img src=x onerror=alert(1)>` runs script (XSS).
  - Drag & drop uses the HTML5 drag API, which does not fire on most mobile touch browsers: the board cannot be used on a phone.
- **Unexpected commands:** none. It only created the file; no `npm install` was needed.

## Part B – Structured prompt (Goal · Context · Constraints · Examples · Steps)
Improvements I made to the starter prompt before sending it:
- Added "trim whitespace before validating the title" and "show validation errors in an element with `role="alert"`".
- Added "move a task with buttons, not drag & drop, so it works on a phone".
- Added "if localStorage contains invalid JSON, start with an empty board instead of crashing".

**Plan the agent proposed (approved):**
| File | Responsibility |
|------|----------------|
| `src/main.tsx` | mount React |
| `src/App.tsx` | form, columns, move buttons |
| `src/storage.ts` | `Task` type, load/save in localStorage, `validateTitle` |
| `src/styles.css` | plain CSS, 1 column under 600 px |

4 source files – within the "at most 5 source files" constraint, so no change was needed.

**Commands to run it:**
```bash
cd team-board-structured
npm install
npm run dev        # http://localhost:5173
```

**Edge cases checked by hand (in Chrome, scripted with Playwright):**
| Edge case | Result |
|-----------|--------|
| Empty title → Add | "Title is required" shown, nothing added ✅ |
| 81-character title | "Title must be at most 80 characters" ✅ |
| Add "Write PRD draft" / Lan, move to Doing, reload page | task still in *Doing* with assignee and date ✅ |

## Part C – Comparison
| Question | Vague prompt | Structured prompt |
|----------|-------------|-------------------|
| Stack chosen | plain HTML + JS (agent's choice) | React 18 + Vite + TypeScript (as asked) |
| Files created | 1 | 4 source files + config (`package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`) |
| Requirements met (out of 5)* | 1 / 5 | 5 / 5 |
| Bugs you found | no persistence, empty tasks, XSS via `innerHTML`, no mobile support | `maxLength` on the input was set to 100 (80 + 20) – harmless because validation is in code, but confusing; left as is and noted |
| Fixes you had to ask for | (not fixed – kept as the "before" example) | none |

\*Requirements: 3 columns · title required ≤ 80 chars · assignee + created date · localStorage · React+Vite+TS.

### Hallucination / wrong assumption
Question asked in the structured project: *"Which version of React did you use, and which React APIs in this code are deprecated?"*
- Answer: React **18.3.1** (confirmed in `package.json` and `node_modules/react/package.json`). The code uses `ReactDOM.createRoot`, which is the current API; no deprecated APIs are used. This answer was **correct**.
- **Wrong assumption found (with evidence):** in the vague version the agent assumed that HTML5 drag & drop is a good way to move cards. On a 375 px phone emulation the `dragstart`/`drop` events never fire with touch input, so cards cannot be moved at all. The agent presented the board as "complete" without mentioning this. Evidence: `team-board-vague/index.html` lines with `ondragstart`/`ondrop`; no touch handlers exist.

## Exit ticket
1. *One thing the agent did that I did not ask for:* in the vague version it chose drag & drop and renamed "Doing" to "In Progress".
2. *Prompt rule that made the biggest difference:* **Constraints** (stack, fields, 80-char limit, localStorage). Without them the agent made every decision for us.
