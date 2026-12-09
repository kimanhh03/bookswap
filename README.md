# BookSwap

Sinh viên cho mượn và mượn giáo trình cũ. Môn Course 4 – *The Modern AI Software Developer* – dự án (SE_18).

| | |
|---|---|
| Frontend (Vercel) | _TODO sau khi deploy_ |
| Backend (Render) | _TODO sau khi deploy_ – kiểm tra sức khỏe: `/health` |
| CI | GitHub Actions – `.github/workflows/ci.yml` |
| Mã nguồn | https://github.com/kimanhh03/bookswap |

## Xem code theo từng session
Mỗi session có một tag Git đánh dấu trạng thái code lúc kết thúc session đó: `session-01` … `session-10`.
```bash
git checkout session-04          # xem code cuối Session 4
git diff session-03 session-04   # Session 4 đã thêm gì
git checkout main                # quay về bản mới nhất
```
Trên GitHub: nút chọn nhánh `main` → tab **Tags** → chọn `session-0X`.

## Tài liệu
| Session | Sản phẩm nộp |
|---------|-------------|
| 1 | [Problem statement](docs/problem-statement.md) · [Ghi chú Lab 01](labs/session01/lab01-notes.md) |
| 2 | [PRD](docs/PRD.md) · [CLAUDE.md](CLAUDE.md) · [Ghi chú Lab 02](labs/session02/lab02-notes.md) |
| 3 | [Ghi chú Lab 03](labs/session03/lab03-notes.md) · [AI Engineering Log](logs/kim-anh.md) |
| 4 | [Ghi chú Lab 04](labs/session04/lab04-notes.md) (test, CI) |
| 5 | [Tự động hóa](docs/automations.md) · [.claude/](.claude/) · [Ghi chú Lab 05](labs/session05/lab05-notes.md) |
| 6 | [Ghi chú Lab 06](labs/session06/lab06-notes.md) (phương án UI, khả năng truy cập) · [ảnh chụp màn hình](docs/ui/) |
| 7 | [Báo cáo bảo mật](docs/security-report.md) · [Ghi chú Lab 07](labs/session07/lab07-notes.md) |
| 8 | [So sánh review](docs/review-comparison.md) · [Bug hunt](docs/bug-hunt.md) · [Ghi chú Lab 08](labs/session08/lab08-notes.md) |
| 9 | [Runbook](docs/runbook.md) · [Postmortem (diễn tập)](docs/postmortem-drill.md) · [Ghi chú Lab 09](labs/session09/lab09-notes.md) |
| 10 | [Báo cáo cuối kỳ](docs/final-report.md) · [Slide Demo Day](docs/demo-day.pdf) · [Checklist](labs/session10/lab10-notes.md) |

Các mục ghi **TODO (team)** cần thành viên khác, tài khoản hoặc giờ học trên lớp (review bởi người khác, v0/Bolt, deploy, issue góp ý MVP). Dự án này làm **một mình**, nên các mục cần "thành viên khác" được thay bằng tự làm hoặc hỏi giảng viên.

## Thành viên & vai trò
| Thành viên | Vai trò (S1–S5) | Vai trò (S6–S10) |
|--------|--------------|---------------|
| Lê Thị Kim Anh | QA/Test lead | _TODO_ |

## Công nghệ
React 18 + Vite + TypeScript · Express 5 + TypeScript · Knex (SQLite ở máy, PostgreSQL khi chạy thật) · zod · bcrypt + JWT · Vitest, Supertest, Testing Library, Playwright, axe-core

## Yêu cầu
- Node.js 22 LTS, npm 10
- Git

## Cài đặt & chạy (máy cá nhân)
```bash
git clone https://github.com/kimanhh03/bookswap.git bookswap
cd bookswap
npm install
cp .env.example server/.env     # không bắt buộc – giá trị mặc định đủ để chạy dev
npm run dev
```
- Web: http://localhost:5173
- API: http://localhost:3000/api/books

File database SQLite được tạo ở `server/dev.db` khi chạy lần đầu (migration tự chạy).

## Test
```bash
npm run lint        # kiểm tra kiểu TypeScript
npm test            # 41 test API + 5 test component
npm run test:e2e    # Playwright (lần đầu: npx playwright install chromium)
```

## API
Xác thực: `Authorization: Bearer <token>` (🔒 = bắt buộc đăng nhập). Lỗi: `{ "error": "…" }` (lỗi 500: kèm `requestId`).

| Method | Đường dẫn | Body / query | Kết quả |
|--------|------|--------------|--------|
| GET | `/health` | – | 200 `{status, db}` hoặc 503 |
| POST | `/api/auth/signup` | `{ email, name, password }` | 201 `{ user, token }`, 400, 409 |
| POST | `/api/auth/login` | `{ email, password }` | 200 `{ user, token }`, 401, 429 |
| GET 🔒 | `/api/auth/me` | – | 200 `{ user }` |
| GET | `/api/books` | `?q=&includeLent=true` | 200, sách đang có sẵn (tìm kiếm) |
| GET 🔒 | `/api/books/mine` | – | 200, sách của tôi |
| GET | `/api/books/:id` | – | 200 hoặc 404 |
| POST 🔒 | `/api/books` | `{ title, author?, courseCode?, condition }` | 201 hoặc 400 |
| PUT 🔒 | `/api/books/:id` | giống POST | 200, 400, 403, 404 |
| DELETE 🔒 | `/api/books/:id` | – | 204, 403, 404, 409 (đang cho mượn) |
| POST 🔒 | `/api/books/:id/requests` | `{ message? }` (≤ 300) | 201, 400, 404, 409 |
| GET 🔒 | `/api/requests/incoming` · `/sent` | – | 200 |
| POST 🔒 | `/api/requests/:id/accept` · `/decline` · `/return` | – | 200, 403, 404, 409 |
