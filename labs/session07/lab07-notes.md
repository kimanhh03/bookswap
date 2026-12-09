# Ghi chú Lab 07 – Code AI an toàn

Mọi thứ nằm trong **[docs/security-report.md](../../docs/security-report.md)** – kết quả quét, bảng phân loại, 5 bản sửa với trước → sau, ghi chú về prompt injection, phòng ngừa.

Tóm tắt:
| | Trước | Sau |
|---|---|---|
| npm audit | 6 gói có lỗ hổng (2 critical, 2 high, 2 moderate) | 0 |
| Stack trace gửi về client | có | không (`"Internal error"`) |
| JWT secret | mặc định dự phòng `"dev-secret"` | bắt buộc ≥ 32 ký tự khi chạy thật, ngẫu nhiên khi dev |
| CORS | mọi origin | danh sách cho phép `CORS_ORIGIN` + header helmet |
| Dò mật khẩu đăng nhập | không giới hạn | 10 lần sai / 15 phút → 429 |
| Test API | 26 | 33 (7 test chống tái phát lỗi bảo mật) |

Lịch sử nhánh sửa lỗi: mỗi bản sửa một commit (`sec(fix 1)` … `sec(fix 5)`), mỗi commit kèm test.

- _TODO (trên GitHub): xem kết quả job `security` ở lần chạy CI đầu; thêm `.semgrepignore`/loại trừ quy tắc `jsx-not-internationalized`, rồi bỏ `continue-on-error`._
