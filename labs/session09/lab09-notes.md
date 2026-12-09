# Ghi chú Lab 09 – Ship it: deploy & vận hành (M3)

## Phần A – Sẵn sàng chạy thật (đã xong, đã merge: `ops/deploy`, `ops/drill-fixes`)
| Mục trong lab | Vị trí | Đã kiểm chứng |
|----------|-------|----------|
| PostgreSQL qua `DATABASE_URL` (SQLite vẫn dùng cho máy cá nhân/test) | `server/src/db/knex.ts` | cả 41 test API qua trên **PostgreSQL 18** (nhúng, chạy ở máy) và trên SQLite; job CI `postgres` chạy chúng trên Postgres 17 |
| `.env.example` liệt kê mọi biến; server dừng ngay nếu thiếu | `.env.example`, `server/src/config.ts` | `NODE_ENV=production node dist/index.js` khi thiếu secret → thoát mã 1 với thông báo rõ ràng |
| `GET /health` → `{status, db}` / 503 | `server/src/app.ts` | test + diễn tập |
| Log có cấu trúc: mỗi request một dòng JSON (method, path, status, ms, request id) | `server/src/logger.ts` (pino) | xem các dòng log trong buổi diễn tập |
| Lỗi: stack trace chỉ ở server; client nhận `{ error, requestId }` | `server/src/app.ts` | test `request ids` |
| CORS chỉ cho URL frontend | `CORS_ORIGIN` (Session 7) | test |
| Lấy IP thật của client sau proxy của Render | `TRUST_PROXY=1` | – |

## Phần B – Deploy
Đã chuẩn bị, **chưa deploy** – cần tài khoản Render / Vercel / Neon.
- Backend: `render.yaml` (Blueprint) – build, start, kiểm tra `/health`, biến môi trường (secret đặt `sync: false`).
- Frontend: `client/vercel.json` (Vite, rewrite cho SPA) + `VITE_API_URL`.
- Các bước: `docs/runbook.md` → mục *Deploy*.
- [ ] _TODO: tạo DB trên Neon → tạo Render Blueprint từ repo → đặt `DATABASE_URL`, `JWT_SECRET`, `CORS_ORIGIN` → import `client/` vào Vercel với `VITE_API_URL` → ghi cả hai URL vào README → thử trên điện thoại → chụp màn hình log của Render._

## Phần C – Diễn tập sự cố
Đã diễn tập ở máy với một lỗi thật (tắt database) – `docs/postmortem-drill.md`. 3 việc cần làm đã xong ngay trong ngày. Diễn tập thật trên Render: _TODO (class)_.

## Phần D – Tài liệu
- `docs/runbook.md` ✅
- `docs/postmortem-drill.md` ✅ (diễn tập)
- Slide Demo Day: `docs/demo-day.pdf` ✅ (8 slide; còn điền URL và slide thành viên)

## Exit ticket – kịch bản Demo Day (nháp)
Làm một mình: Kim Anh trình bày tất cả các phần.

| Phần | Người | Dự phòng |
|------|-----|--------|
| Vấn đề & người dùng | Kim Anh | – |
| Demo trực tiếp (URL công khai, điện thoại) | Kim Anh | video quay màn hình 2 phút |
| Cách làm việc với agent | Kim Anh | – |
| Chất lượng (test, bảo mật, vận hành) | Kim Anh | – |
| Bước tiếp theo | Kim Anh | – |
