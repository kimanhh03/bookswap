# Session 10 – Checklist Demo Day

- [ ] URL chạy thật mở được trên điện thoại; mở trước giờ trình bày 10 phút (gói miễn phí hay "ngủ") – _TODO sau khi deploy_
- [x] Đã chuẩn bị dữ liệu demo (sinh viên giả "Nguyễn Thị Lan", "Trần Văn Minh"; không có dữ liệu cá nhân thật) – dùng script seed để chụp ảnh màn hình
- [ ] Dự phòng: video quay màn hình 2 phút luồng chính – _TODO_
- [x] Đã xuất slide ra PDF: `docs/demo-day.pdf` (8 slide; nguồn `docs/demo-day/slides.html`) – còn điền URL, số liệu khảo sát và slide thành viên
- [x] Báo cáo cuối kỳ: `docs/final-report.md`
- [x] AI Engineering Log có reflection cuối kỳ: `logs/kim-anh.md` (làm một mình nên chỉ có một log)
- [x] README: cài đặt, link tới mọi tài liệu, chỗ trống cho URL, chỗ trống cho vai trò
- [ ] Gắn tag bản phát hành sau khi deploy: `git tag v1.0 && git push --tags` (tag `v1.0-rc1` đánh dấu bản ứng viên)

## Chuẩn bị hỏi đáp cá nhân (code của mình)
| Câu hỏi có thể gặp | Xem ở đâu |
|-----------------|---------------|
| "Trình bày điều gì xảy ra khi chủ sách bấm *Accept*." | `answer()` trong `RequestsPage.tsx` → `POST /api/requests/:id/accept` → transaction `requestService.act()`: cập nhật sách có điều kiện, chấp nhận, từ chối các yêu cầu khác |
| "Tại sao kiểm tra quyền sở hữu ở server?" | ai cũng có thể gọi API mà không qua UI (curl) – các test `returns 403 …` |
| "Agent đã làm sai gì?" | tìm `%`, ngày giờ UTC, `"dev-secret"`, test 404 yếu (do chính mình viết) |
| "Endpoint trả 500 khi chạy thật – làm gì đầu tiên?" | `/health`, rồi lọc log theo `"level":50` và `requestId` trong response (runbook) |
