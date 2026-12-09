# Ghi chú Lab 06 – UI nhanh với AI + mốc MVP (M2)

Màn hình chính: **Browse / Find a book** (`/`) – mọi người dùng bắt đầu từ đây.

## Phần A – Hai phương án UI
| | Phương án A – danh sách dạng hàng (cũ) | Phương án B – lưới thẻ (đã chọn) |
|---|---|---|
| Ảnh (điện thoại) | `docs/ui/browse-before-phone.png` | `docs/ui/browse-after-phone.png` |
| Ảnh (máy tính) | `docs/ui/browse-before-desktop.png` | `docs/ui/browse-after-desktop.png` |
| Mã môn | ẩn trong dòng thông tin màu xám | nhãn có viền ở đầu thẻ – sinh viên tìm theo mã môn (PRD US-03) |
| Nút yêu cầu mượn | nút nhỏ bên phải | chân thẻ rộng hết chiều ngang, vùng chạm 44 px |
| Khách | không hiện gì | "Sign in to request this book" |

Chọn theo luồng chính của PRD (tìm theo mã môn → gửi yêu cầu), không theo vẻ ngoài.

> Lab yêu cầu dùng công cụ tạo app bằng AI (v0 / Bolt / Lovable, đăng nhập bằng GitHub). Ở đây cả hai phương án được làm bằng coding agent thay thế.
> _TODO: tạo hai phương án bằng v0/Bolt với prompt bên dưới, đặt ảnh vào `docs/ui/`, và ghi trong exit ticket công cụ đó làm tốt/kém hơn ở đâu._
>
> Prompt đã chuẩn bị (giữ tiếng Anh để dán vào công cụ): *Design the "Find a book" screen for BookSwap, a web app for Vietnamese university students who lend used textbooks. Users need to: search by title/author/course code, see if a book is available, send a borrow request. Data shown: course code, title, author, condition, owner name, status (sample: "CSD201 – Data Structures and Algorithms in Java – Robert Lafore – Good – Nguyễn Thị Lan – available"). Style: clean, friendly, mobile-first, lots of white space, one accent colour. Use React + TypeScript + Tailwind. Components only, no backend, mock data in a separate file.*

## Phần B – Tích hợp
- Không thay project bằng project được sinh ra; chỉ đổi markup/CSS của trang Browse. Giữ API thật (`api.searchBooks`), auth context và routing hiện có. Không đổi code server.
- **Không** thêm Tailwind: project đã dùng CSS thuần, nên hệ thống thiết kế là các biến CSS.
- Hệ thống thiết kế: `client/src/styles/tokens.css` – 1 màu chính, 1 màu nhấn, các màu xám, màu trạng thái, 2 cỡ tiêu đề + chữ thường + chữ nhỏ, thang khoảng cách 4–32 px, `--tap: 44px`. Đã thêm quy tắc vào `CLAUDE.md`.
- E2E từ Lab 04 vẫn xanh sau thay đổi (locator theo role/label không phụ thuộc class CSS).

## Phần C – Responsive + khả năng truy cập
| Kiểm tra | Cách làm | Kết quả |
|-------|-----|--------|
| Chạy được ở 375 px | Playwright ở 375×667; kiểm tra không có thanh cuộn ngang | ✅ trên Login, My books, Browse, Requests |
| Tab tới được mọi thứ, thấy rõ focus | test E2E bàn phím + viền `:focus-visible` 3 px màu nhấn; skip link | ✅ |
| Mọi ô nhập đều có label | quy tắc `label` của axe | ✅ |
| Độ tương phản | `color-contrast` của axe (WCAG AA) | ✅ |
| Lighthouse accessibility ≥ 90 | Lighthouse 12, mobile | Browse **98 → 100** sau khi sửa *heading-order* (nhảy từ h1 → h3); Login **100** |
| Ảnh có alt text | v1 không có ảnh | không áp dụng |

Đã tự động hóa trong `e2e/a11y.spec.ts` (axe-core, WCAG 2 A/AA, máy tính + điện thoại) để CI bắt được lỗi tái phát.

Các sửa đổi a11y thêm: `aria-label` cho các nút lặp lại ("Edit Clean Code", "Accept Trần Văn Minh's request for …"), mỗi trang một `<h1>`, đếm số kết quả với `aria-live`.

## Mốc MVP
- [ ] _TODO: demo trực tiếp 3 phút (người dùng & vấn đề → luồng chính → bước tiếp)._
- [ ] _TODO: mỗi góp ý → một GitHub issue có nhãn `mvp-feedback` (làm một mình: lấy góp ý từ giảng viên/bạn bè)._
- [ ] _TODO: đổi vai và ghi vai mới vào README (làm một mình: không áp dụng)._

Kịch bản demo đã chuẩn bị: "Sinh viên trả 150–400 nghìn cho một cuốn giáo trình chỉ dùng một học kỳ. BookSwap: Lan đăng *Data Structures* (CSD201) → Minh tìm `csd201` → gửi yêu cầu → Lan chấp nhận → sách hiện là đang cho mượn. Tiếp theo: deploy + rà soát bảo mật."
