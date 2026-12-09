# Lab 06 notes – Rapid UI with AI + MVP checkpoint (M2)

Key screen: **Browse / Find a book** (`/`) – every user starts here.

## Part A – Two UI options
| | Option A – list rows (existing) | Option B – card grid (chosen) |
|---|---|---|
| Screenshot (phone) | `docs/ui/browse-before-phone.png` | `docs/ui/browse-after-phone.png` |
| Screenshot (desktop) | `docs/ui/browse-before-desktop.png` | `docs/ui/browse-after-desktop.png` |
| Course code | hidden in the grey meta line | outlined chip at the top – students search by course code (PRD US-03) |
| Request action | small button on the right | full-width card footer, 44 px tap target |
| Guest | nothing shown | "Sign in to request this book" |

Choice made with the PRD's main flow as the criterion (find by course code → request), not looks.

> The lab asks for an AI app generator (v0 / Bolt / Lovable, signed in with GitHub). Both options here were produced with the coding agent instead.
> _TODO (team): generate the two options in v0/Bolt with the prompt below, put the screenshots in `docs/ui/`, and note in the exit ticket what the generator did better/worse._
>
> Prompt prepared: *Design the "Find a book" screen for BookSwap, a web app for Vietnamese university students who lend used textbooks. Users need to: search by title/author/course code, see if a book is available, send a borrow request. Data shown: course code, title, author, condition, owner name, status (sample: "CSD201 – Data Structures and Algorithms in Java – Robert Lafore – Good – Nguyễn Thị Lan – available"). Style: clean, friendly, mobile-first, lots of white space, one accent colour. Use React + TypeScript + Tailwind. Components only, no backend, mock data in a separate file.*

## Part B – Integration
- No generated project replaced ours; only the Browse markup/CSS changed. Real API (`api.searchBooks`), existing auth context and routing kept. No server code changed.
- Tailwind was **not** added: the project already used plain CSS, so the design system is CSS variables.
- Design system: `client/src/styles/tokens.css` – 1 primary, 1 accent, greys, status colours, 2 heading sizes + body + small, spacing scale 4–32 px, `--tap: 44px`. Rule added to `CLAUDE.md`.
- E2E from Lab 04 still green after the change (role/label locators did not depend on CSS classes).

## Part C – Responsive + accessibility
| Check | How | Result |
|-------|-----|--------|
| Works at 375 px | Playwright at 375×667; assert no horizontal scroll | ✅ on Login, My books, Browse, Requests |
| Tab reaches everything, focus visible | keyboard E2E test + `:focus-visible` 3 px accent outline; skip link | ✅ |
| Every input has a label | axe `label` rule | ✅ |
| Contrast | axe `color-contrast` (WCAG AA) | ✅ |
| Lighthouse accessibility ≥ 90 | Lighthouse 12, mobile | Browse **98 → 100** after fixing *heading-order* (h1 → h3 jump); Login **100** |
| Images have alt text | no images in v1 | n/a |

Automated in `e2e/a11y.spec.ts` (axe-core, WCAG 2 A/AA, desktop + phone) so CI catches regressions.

Extra a11y changes made: `aria-label` on repeated buttons ("Edit Clean Code", "Accept Trần Văn Minh's request for …"), one `<h1>` per page, `aria-live` result count.

## MVP checkpoint
- [ ] _TODO (team): 3-minute live demo (user & problem → main flow → next)._
- [ ] _TODO (Product owner): every feedback item → GitHub issue with label `mvp-feedback`._
- [ ] _TODO: rotate roles and record the new roles in README._

Demo script prepared: "Students pay 150–400k VND for a textbook used one semester. BookSwap: Lan lists *Data Structures* (CSD201) → Minh searches `csd201` → sends a request → Lan accepts → the book shows as lent. Next: deploy + security pass."
