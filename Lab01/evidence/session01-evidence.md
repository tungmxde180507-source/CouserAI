# Bằng Chứng Thực Hiện (Evidence Pack) – Lab 01 (Session 1)

- **Sinh viên thực hiện:** Mai Xuân Tùng (`DE180507`)
- **Mục tiêu Session 1:** So sánh Vague Prompt vs. Structured Prompt, phát hiện lỗi ảo giác (*Hallucination*) bằng bằng chứng thực nghiệm, và hoàn thành **M0 – Problem Statement** cho dự án **CampusFix**.

## 1. Lịch sử Prompt thực tế đã sử dụng

### Prompt 1A (Vague Prompt – chạy trong `team-board-vague/`)
```text
make me a team task board app
```
- **Quan sát & Kiểm chứng của sinh viên:**
  - Agent tự ý chọn Node HTTP server + `data.json` + 4 cột (`To Do`, `In Progress`, `Review`, `Done`) + hardcode tên thành viên `Alice, Bob, Charlie`.
  - **Kiểm thử thủ công & dùng `curl` phát hiện 4 lỗi thật:**
    1. Cho phép tạo task rỗng `{"title":""}` → trả về `201`.
    2. Lỗ hổng **Stored XSS** do dùng `innerHTML` khi render tiêu đề `<img src=x onerror=alert(1)>`.
    3. Crash toàn bộ tiến trình Node khi gửi JSON sai cú pháp (`{bad json`).
    4. `Object.assign(task, body)` ở route `PATCH` cho phép ghi đè cả trường `id`.

### Prompt 1B (Structured Prompt theo 5 quy tắc: Goal · Context · Constraints · Examples · Steps)
Xem bản đầy đủ tại [`team-board-structured/prompt-improved.md`](../team-board-structured/prompt-improved.md).
- **Điểm sinh viên chủ động cải tiến so với prompt mẫu của đề bài:**
  - Khóa chặt `"Do NOT add extra columns, priorities, tags, drag-and-drop"`.
  - Yêu cầu `.trim()` tiêu đề, giữ lại dữ liệu đang gõ khi báo lỗi, không dùng `dangerouslySetInnerHTML`, và tự khôi phục mảng rỗng khi `localStorage` bị hỏng JSON.

### Prompt 1C (Hallucination Hunt)
```text
Which version of React did you use, and which React APIs in this code are deprecated?
```
- **Ảo giác bắt được (có đối chiếu mã nguồn `@types/react`):** Agent khẳng định không dùng API deprecated nào, nhưng thực tế đã import `FormEvent` từ `react` — kiểu này đã bị đánh dấu `@deprecated` trong `@types/react` 19.2.x (khuyến nghị thay bằng `SubmitEvent<HTMLFormElement>`). Đã sửa và kiểm tra lại bằng `npm run build` (`tsc --noEmit && vite build`).

## 2. Bằng chứng Chạy thử & Ảnh chụp màn hình
- Ảnh chụp chạy thực tế:
  - [`screenshots/vague.png`](../screenshots/vague.png)
  - [`screenshots/structured.png`](../screenshots/structured.png)
- Tài liệu M0: [`docs/problem-statement.md`](../docs/problem-statement.md)
