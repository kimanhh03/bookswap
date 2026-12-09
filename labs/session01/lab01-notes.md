# Ghi chú Lab 01 – Từ prompt đến app chạy được

> Người làm: Lê Thị Kim Anh (SE_18). Coding agent dùng trong lần chạy này: Claude.
> Cả hai app nằm trong thư mục này: `team-board-vague/` và `team-board-structured/`.

## Kiểm tra trước khi làm
| Lệnh | Kết quả |
|---------|--------|
| `git --version` | git 2.x |
| `node -v` | v22.23.5 |
| `npm -v` | 10.9.9 |

## Phần A – Prompt mơ hồ: `make me a team task board app`
- **Công nghệ agent tự chọn (không được yêu cầu):** một file `index.html` với CSS viết thẳng trong file và JavaScript thuần. Không có build tool, không TypeScript, không framework.
- **Số file tạo ra:** 1 (`team-board-vague/index.html`).
- **Cái chạy được:** thêm task; kéo thẻ giữa *To Do*, *In Progress* và *Done* trên trình duyệt máy tính.
- **Cái không chạy được:**
  - Không lưu gì cả: tải lại trang là mất hết task.
  - Thêm được task rỗng (không kiểm tra, không giới hạn độ dài).
  - Không có người được giao việc hay ngày tạo.
  - Tên task được chèn bằng `innerHTML`, nên gõ `<img src=x onerror=alert(1)>` là chạy được script (lỗi XSS).
  - Kéo thả dùng HTML5 drag API, vốn không hoạt động trên đa số trình duyệt cảm ứng điện thoại: không dùng được trên điện thoại.
- **Lệnh bất ngờ:** không có. Agent chỉ tạo file; không cần `npm install`.

## Phần B – Prompt có cấu trúc (Goal · Context · Constraints · Examples · Steps)
Những chỗ mình sửa thêm vào prompt mẫu trước khi gửi:
- Thêm "cắt khoảng trắng hai đầu trước khi kiểm tra tên" và "hiện lỗi kiểm tra trong phần tử có `role="alert"`".
- Thêm "di chuyển task bằng nút bấm, không kéo thả, để dùng được trên điện thoại".
- Thêm "nếu localStorage chứa JSON lỗi thì bắt đầu với bảng trống thay vì bị crash".

**Kế hoạch agent đề xuất (đã duyệt):**
| File | Nhiệm vụ |
|------|----------------|
| `src/main.tsx` | gắn React vào trang |
| `src/App.tsx` | form, các cột, nút di chuyển |
| `src/storage.ts` | kiểu `Task`, đọc/ghi localStorage, `validateTitle` |
| `src/styles.css` | CSS thuần, 1 cột khi màn hình dưới 600 px |

4 file nguồn – nằm trong giới hạn "tối đa 5 file nguồn", nên không cần sửa kế hoạch.

**Lệnh để chạy:**
```bash
cd team-board-structured
npm install
npm run dev        # http://localhost:5173
```

**Các trường hợp biên đã kiểm tra tay (trên Chrome, chạy bằng script Playwright):**
| Trường hợp | Kết quả |
|-----------|--------|
| Tên trống → Add | hiện "Title is required", không thêm gì ✅ |
| Tên 81 ký tự | "Title must be at most 80 characters" ✅ |
| Thêm "Write PRD draft" / Lan, chuyển sang Doing, tải lại trang | task vẫn ở *Doing*, còn người được giao và ngày ✅ |

## Phần C – So sánh
| Câu hỏi | Prompt mơ hồ | Prompt có cấu trúc |
|----------|-------------|-------------------|
| Công nghệ | HTML + JS thuần (agent tự chọn) | React 18 + Vite + TypeScript (đúng yêu cầu) |
| Số file | 1 | 4 file nguồn + cấu hình (`package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`) |
| Đạt yêu cầu (trên 5)* | 1 / 5 | 5 / 5 |
| Lỗi tìm thấy | không lưu dữ liệu, task rỗng, XSS qua `innerHTML`, không dùng được trên điện thoại | `maxLength` của ô nhập đặt 100 (80 + 20) – vô hại vì code đã kiểm tra, nhưng gây khó hiểu; giữ nguyên và ghi chú |
| Lỗi phải yêu cầu sửa | (không sửa – giữ làm ví dụ "trước") | không có |

\*Yêu cầu: 3 cột · tên bắt buộc ≤ 80 ký tự · người được giao + ngày tạo · localStorage · React+Vite+TS.

### Ảo giác / giả định sai
Câu hỏi đặt cho bản có cấu trúc: *"Bạn dùng React phiên bản nào, và API React nào trong code này đã lỗi thời?"*
- Trả lời: React **18.3.1** (đã đối chiếu trong `package.json` và `node_modules/react/package.json`). Code dùng `ReactDOM.createRoot`, là API hiện hành; không dùng API lỗi thời. Câu trả lời này **đúng**.
- **Giả định sai tìm được (có bằng chứng):** ở bản mơ hồ, agent cho rằng kéo thả HTML5 là cách tốt để di chuyển thẻ. Khi giả lập điện thoại 375 px, sự kiện `dragstart`/`drop` không bao giờ kích hoạt với thao tác chạm, nên không di chuyển được thẻ nào. Agent vẫn báo bảng đã "hoàn chỉnh" mà không nhắc đến chuyện này. Bằng chứng: các dòng có `ondragstart`/`ondrop` trong `team-board-vague/index.html`; không có xử lý sự kiện chạm.

## Exit ticket
1. *Một việc agent làm mà mình không yêu cầu:* ở bản mơ hồ, agent tự chọn kéo thả và đổi tên "Doing" thành "In Progress".
2. *Quy tắc prompt tạo khác biệt lớn nhất:* **Constraints** (công nghệ, các trường, giới hạn 80 ký tự, localStorage). Không có chúng thì agent tự quyết hết thay mình.
