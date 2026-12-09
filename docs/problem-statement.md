# Problem Statement – BookSwap (SE_18)

## Thành viên
| Họ tên | MSSV | Vai trò ban đầu |
|------|-----------|---------------|
| Lê Thị Kim Anh | _(điền MSSV)_ | QA/Test lead (làm một mình – giữ tất cả các vai) |

## 1. Người dùng là ai?
Sinh viên năm nhất, năm hai cần giáo trình in và tài liệu môn học chỉ cho một học kỳ, và sinh viên khóa trên vẫn còn giữ những cuốn sách đó ở nhà.

## 2. Họ gặp khó khăn gì?
- Một cuốn giáo trình mới giá 150.000 – 400.000 VND và chỉ dùng một học kỳ. Nhiều bạn đi photo hoặc học không có sách.
- Sinh viên khóa trên để sách năm ngoái trên kệ. Họ sẵn lòng cho mượn, nhưng chỉ tìm được người mượn bằng cách đăng bài trong các group Facebook lớn – bài bị trôi trong một ngày và không ai biết ai đang có cuốn nào.
- Bằng chứng: _TODO – hỏi ít nhất 5 bạn trong lớp và ghi số liệu thật vào đây, ví dụ "x trên y bạn có giáo trình không còn dùng"._

## 3. Giải pháp đề xuất
**BookSwap** là web app nơi sinh viên đăng sách có thể cho mượn, tìm theo tên sách hoặc mã môn, và gửi yêu cầu mượn. Chủ sách chấp nhận hoặc từ chối, rồi đánh dấu sách đã trả, nên ai cũng thấy cuốn nào đang có sẵn.

## 4. Tại sao là bây giờ / tại sao là chúng tôi?
Mỗi học kỳ mới lại phát sinh đúng nhu cầu này. Luồng chính (đăng sách → tìm → yêu cầu mượn → chấp nhận → trả) vừa sức trong 9 tuần. Có thể phát triển tiếp ở môn EXE101 với đối tác trong trường (hội sinh viên, thư viện).

## 5. Phác thảo luồng người dùng chính
1. Đăng ký bằng email sinh viên.
2. Đăng một cuốn sách (tên, tác giả, mã môn, tình trạng).
3. Một sinh viên khác tìm và mở cuốn sách.
4. Họ gửi yêu cầu mượn kèm lời nhắn ngắn.
5. Chủ sách chấp nhận → sách chuyển sang "đang cho mượn"; sau đó chủ sách đánh dấu "đã trả".

## 6. Rủi ro và câu hỏi còn mở
- Niềm tin: chủ sách có lấy lại được sách không? (Có thể: đánh giá người mượn – ngoài phạm vi v1.)
- Sinh viên thích trao đổi hay chỉ cho mượn? Bắt đầu với chỉ cho mượn.
- Địa điểm / thời gian gặp nhau do hai bên tự hẹn ngoài app ở v1.
