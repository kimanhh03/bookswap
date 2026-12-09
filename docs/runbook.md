# Runbook – BookSwap

## Tổng quan dịch vụ
- **URL frontend:** _TODO sau lần deploy đầu_ (Vercel, thư mục gốc của project là `client/`)
- **URL backend:** _TODO sau lần deploy đầu_ (Render web service `bookswap-api`, `render.yaml`)
- **Kiểm tra sức khỏe:** `GET <backend>/health` → `200 {"status":"ok","db":"ok"}` hoặc `503 {"status":"error","db":"error"}`
- **Database:** Neon (PostgreSQL, gói miễn phí), chuỗi kết nối có `?sslmode=require`
- **Người phụ trách (trực tuần này):** Lê Thị Kim Anh

```
Trình duyệt ──► Vercel (bản build React tĩnh, VITE_API_URL) ──► Render (Express API, /health, log JSON) ──► Neon PostgreSQL
```

## Chạy ở máy cá nhân
```bash
cp .env.example server/.env     # mặc định: file SQLite, JWT secret ngẫu nhiên
npm install
npm run dev                     # http://localhost:5173 (API ở :3000)
npm test && npm run test:e2e
```
Test API trên PostgreSQL (database dùng một lần – bị xóa sạch ở mỗi test):
```bash
TEST_DATABASE_URL=postgres://user:pass@localhost:5432/bookswap_test npm test -w server
```

## Biến môi trường
| Tên | Đặt ở đâu | Bắt buộc | Mục đích |
|------|-----------|----------|---------|
| `NODE_ENV` | Render (`render.yaml`) | khi chạy thật | `production` bật các kiểm tra bên dưới |
| `DATABASE_URL` | dashboard Render (secret) | khi chạy thật | chuỗi kết nối Neon; ở máy là `file:./dev.db` |
| `JWT_SECRET` | dashboard Render (secret) | khi chạy thật, ≥ 32 ký tự | ký token đăng nhập; **đổi nó là đăng xuất tất cả mọi người** |
| `CORS_ORIGIN` | dashboard Render | khi chạy thật | URL Vercel, cách nhau bằng dấu phẩy |
| `TRUST_PROXY` | `render.yaml` = 1 | khi chạy thật | lấy IP thật của client để giới hạn tần suất |
| `PORT` | Render tự đặt | – | mặc định 3000 |
| `LOG_LEVEL` | không bắt buộc | – | mặc định `info` |
| `VITE_API_URL` | biến môi trường project trên Vercel | khi build thật | URL Render, không có dấu `/` ở cuối |

Server **từ chối khởi động** nếu thiếu biến bắt buộc khi chạy thật – xem dòng log đầu tiên (`"level":60`).

## Deploy
1. Mở PR → CI phải xanh (`test`, `postgres`; `security` chỉ để tham khảo).
2. Merge vào `main` → Render build (`npm ci && npm run build -w server`) và chạy (`npm run start -w server`); migration chạy lúc khởi động. Vercel build `client/`.
3. Kiểm tra: `curl <backend>/health` = 200, rồi chạy luồng chính trên điện thoại (đăng nhập → tìm → gửi yêu cầu).
4. Dashboard Render → *Events* hiện "Deploy live"; Vercel → *Deployments* hiện "Ready".

## Quay lại bản cũ (rollback)
- **Backend:** Render → service → *Events* → bản deploy thành công trước đó → **Rollback**. Sau đó sửa tiếp bằng một PR.
- **Frontend:** Vercel → *Deployments* → bản deploy trước → **Promote to Production**.
- **Migration lỗi:** migration chỉ thêm (không bao giờ sửa migration đã merge). Rollback code trước; nếu phải hoàn tác migration thì viết migration mới – không sửa DB bằng tay khi chưa có bản sao lưu (Neon → *Branches* → điểm khôi phục).

## Log
Render → service → *Logs*. Mỗi request một dòng JSON: `req.id`, `req.method`, `req.path`, `res.status`, `responseTime`.
- chỉ xem lỗi: lọc `"level":50`; lỗi khởi động: `"level":60`
- người dùng báo lỗi → xin **requestId** hiện trong response 500 → tìm nó trong log.
- các lần gọi `/health` không được ghi log (tránh nhiễu).

## Sự cố đã biết / cảnh báo thường gặp
| Triệu chứng | Nguyên nhân có thể | Việc đầu tiên |
|---------|-------------|--------------|
| Request đầu mất 30–60 giây | Gói miễn phí của Render "ngủ" khi không có truy cập | mở app vài phút trước khi demo |
| `/health` 503, log `ECONNREFUSED` / `Connection terminated` | DB sập, Neon tạm dừng, hoặc `DATABASE_URL` sai | xem trạng thái/console Neon; kiểm tra biến môi trường có bị đổi ở lần deploy gần nhất không |
| Service khởi động lại liên tục, `"level":60 could not run migrations` | Không kết nối được DB lúc khởi động | như trên – app tự hồi phục khi DB kết nối lại được |
| `"level":60 JWT_SECRET is required…` | thiếu biến môi trường sau khi sửa trên dashboard | đặt lại (≥ 32 ký tự) và deploy lại |
| Console trình duyệt báo lỗi CORS, gọi bằng curl thì được | `CORS_ORIGIN` không khớp chính xác URL Vercel (https, không có `/` cuối) | sửa `CORS_ORIGIN`, deploy lại |
| Nhiều người dùng khác nhau bị 429 khi đăng nhập | thiếu `TRUST_PROXY` → mọi người dùng chung IP của proxy | đặt `TRUST_PROXY=1` |
| Mọi người bị đăng xuất cùng lúc | `JWT_SECRET` đã bị đổi | là điều bình thường; thông báo cho người dùng |
