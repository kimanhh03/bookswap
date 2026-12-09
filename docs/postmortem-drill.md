# Postmortem – Sập database (diễn tập sự cố) – không đổ lỗi

- **Ngày / thời lượng:** 2026-12-09, 02:30:17 – 02:31:04 UTC (≈ 47 giây lỗi; ≈ 13 giây thêm vì lần khôi phục đầu thất bại)
- **Mức độ:** SEV2 (toàn bộ API sập, không mất dữ liệu)
- **Phát hiện qua:** `/health` → 503 và các response 5xx có `requestId`

> Đây là **buổi diễn tập ở máy cá nhân**: bản build production (`NODE_ENV=production`, `node dist/index.js`) chạy với PostgreSQL trên laptop và tự tay tắt database. Buổi diễn tập thật (giảng viên làm hỏng app đã deploy trên Render) là _TODO (class)_ – dùng tài liệu này làm mẫu.

## Tóm tắt
PostgreSQL server bị dừng. Mọi lời gọi API có đụng DB đều trả `500 {"error":"Internal error","requestId":…}` và `/health` trả 503. Lần đầu khởi động lại database thất bại (script khởi động cố khởi tạo lại một thư mục dữ liệu đã có), nên sự cố kéo dài hơn cần thiết. Sau khi khởi động DB đúng cách và khởi động lại API, `/health` về 200 và luồng chính chạy bình thường.

## Diễn biến (UTC)
| Thời điểm | Sự kiện |
|------|-------|
| 02:30:17 | `/health` = 200 `{"status":"ok","db":"ok"}` – trạng thái bình thường |
| 02:30:17 | **Lỗi:** tiến trình PostgreSQL bị dừng |
| 02:30:21 | `GET /api/books` → 500 với requestId `4f869a19…`; `/health` → 503 `{"db":"error"}` |
| 02:30:21 | Lọc log theo `"level":50`: `connect ECONNREFUSED 127.0.0.1:5433` – giả thuyết: DB sập, không phải lỗi app |
| 02:30:26 | Khắc phục lần 1: khởi động DB bằng script cài đặt → **thất bại** (`initdb: directory exists but is not empty`) – lúc đầu không để ý |
| 02:30:38 | `/health` vẫn 503 → giả thuyết: do pool kết nối của app hay DB vẫn sập; kiểm tra log khởi động DB và cổng trước: **không có gì lắng nghe ở 5433** → DB vẫn sập |
| 02:30:51 | Khắc phục lần 2: khởi động DB mà không khởi tạo lại → "postgres restarted on 5433" |
| 02:30:51 | Tiến trình API đã thoát khi bị khởi động lại trong lúc sự cố (migration lúc khởi động thất bại) – stack dạng chữ thường trong log |
| 02:31:04 | Khởi động lại API → `/health` 200, `GET /api/books` 200 – **đã khôi phục** |

## Nguyên nhân gốc
Tiến trình database bị dừng (lỗi giả lập). Yếu tố làm sự cố kéo dài: chưa ghi lại quy trình khôi phục DB, và script đã dùng lại khởi tạo mới thay vì khởi động lại.

## Cách chẩn đoán
- `/health` phân biệt ngay "DB sập" (503, `db: error`) với "app sập" (không phản hồi).
- Dòng log lỗi JSON có cùng `req.id` với response 500 chỉ ra nguyên nhân chính xác (`ECONNREFUSED`, host và cổng).
- **Agent:** đọc các dòng lỗi và nhận ra `ECONNREFUSED` trên cổng DB → "không kết nối được database", là đúng. Khi `/health` vẫn 503 sau lần khôi phục đầu, có hai giả thuyết: (a) pool kết nối của app giữ các kết nối chết, (b) DB vẫn sập. Kiểm tra phía DB trước (log khởi động và cổng) xác nhận (b) – script khởi động đã thất bại. Bài học: xác nhận phần phụ thuộc đã thật sự chạy lại trước khi đổ cho app.
- _TODO (diễn tập thật): dán 50 dòng log cuối (đã bỏ secret) + `/health` + các thay đổi gần đây vào prompt xếp hạng của lab và ghi lại xếp hạng có đúng không._

## Cách sửa
Khởi động PostgreSQL đúng cách (không khởi tạo lại), rồi khởi động lại API.

## Việc cần làm
| Việc | Người phụ trách | Hạn | Trạng thái |
|--------|-------|-----|--------|
| Ghi một dòng log JSON `fatal` và thoát khi migration thất bại lúc khởi động (trước đây là stack dạng chữ thường) | Kim Anh | S9 | ✅ xong (`ops/drill-fixes`) |
| Bỏ dòng lỗi chung bị trùng mà pino-http thêm vào mỗi lỗi 500 | Kim Anh | S9 | ✅ xong |
| Runbook: thêm dòng "DB sập" + "kiểm tra cổng / trạng thái nhà cung cấp trước khi khởi động lại app" | Kim Anh | S9 | ✅ xong (`docs/runbook.md`) |
| Kiểm tra uptime cho `/health` (dịch vụ miễn phí, ví dụ UptimeRobot) để biết sự cố sớm nhất | Kim Anh | S10 | chưa làm |
| Diễn tập thật trên Render và thay bản diễn tập này | Kim Anh | buổi học S9 | chưa làm |
