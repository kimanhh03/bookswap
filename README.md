# BookSwap

Students lend and borrow used textbooks. Course 4 – *The Modern AI Software Developer* – team project (SE_18).

- Spec: [docs/PRD.md](docs/PRD.md) · Problem statement: [docs/problem-statement.md](docs/problem-statement.md)
- Agent context: [CLAUDE.md](CLAUDE.md)
- Lab notes per session: [labs/](labs/)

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

## API (v1)
| Method | Path | Body | Result |
|--------|------|------|--------|
| GET | `/api/books` | – | 200, list |
| GET | `/api/books/:id` | – | 200 or 404 |
| POST | `/api/books` | `{ title, author?, courseCode?, condition }` | 201 or 400 `{ error }` |
| PUT | `/api/books/:id` | same as POST | 200, 400 or 404 |
| DELETE | `/api/books/:id` | – | 204 or 404 |
