# Bug Hunt – Session 8

Một API quản lý task nhỏ (Express, dữ liệu trong bộ nhớ) có **5 lỗi**. Nhiệm vụ là tìm, chứng minh và sửa chúng theo phương pháp của lab:
**tái hiện → khoanh vùng → đặt giả thuyết → sửa → test chống tái phát.**

```bash
npm install
npm test          # các test có sẵn đều qua – chúng không bắt được lỗi
npm start         # API ở http://localhost:3000
```
Giả làm người dùng bằng cách gửi header `X-User-Id: 1` (hoặc 2, hoặc 3).

## Báo lỗi từ người dùng
1. "Ở trang 1 của danh sách task, tôi không bao giờ thấy task đầu tiên, 'Write PRD draft'." (`GET /api/tasks?page=1&limit=3`)
2. "Tìm `write` chỉ ra một task, nhưng có hai task có chữ 'write' trong tên."
3. "Tôi lọc task chưa xong bằng `?done=false` mà không ra gì – hoặc ra sai task."
4. "User 2 xóa được task của user 1!"
5. "Tôi tạo task có tag `urgent`. Sau đó bạn cùng nhóm tạo task không có tag, mà nó cũng hiện là `urgent`."

Với mỗi lỗi: viết **test thất bại trước**, rồi sửa nguyên nhân gốc, rồi đảm bảo mọi test đều qua.
Ghi vào ghi chú: thời gian, giả thuyết của bạn, và lần đoán đầu tiên của agent có đúng không.
