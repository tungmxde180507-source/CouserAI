# Bằng Chứng Thực Hiện (Evidence Pack) – Lab 05 (Session 5)

- **Sinh viên thực hiện:** Mai Xuân Tùng (`DE180507`) — Tech Lead
- **Mục tiêu Session 5:** Thiết kế Slash Commands, Read-only Subagent, kết nối Playwright MCP + tự xây dựng Custom MCP Server (`campus-facility-weather`), và dùng chính các automation này để triển khai **Feature 4 (`US-05` Smart AI Triage & Duplicate Detection + `Room` Directory CRUD + SLA/AuditLog)**.

## 1. Chuỗi Prompt & Sử Dụng Automation Thực Tế

### Prompt 5A – Khởi tạo endpoint bằng `/new-endpoint`
```text
/new-endpoint triage-and-rooms
Implement US-05 Smart AI Triage (/api/triage/suggest) and Campus Room Directory CRUD (/api/rooms).
Requirements:
1. /api/triage/suggest classifies Vietnamese & English descriptions into category + priority + SLA hours,
   queries active non-resolved tickets in the same room to prevent duplicates, and degrades gracefully
   when GEMINI_API_KEY is unset.
2. /api/rooms enforces STAFF-only creation/modification (403 for STUDENT, 409 for duplicate room code).
```

### Prompt 5B – Chạy Subagent `code-reviewer` kiểm tra trước khi merge
```text
Use the code-reviewer subagent on my Lab05 changes and check against docs/PRD.md and CLAUDE.md.
```
- **Phát hiện của `code-reviewer` Subagent mà sinh viên đã xử lý:**
  - `[HIGH] [security] server/src/services/issue-service.ts` — Khi `STUDENT` gọi `PUT /api/issues/:id` trên bài của chính mình, nếu truyền kèm `assigneeId` thì có thể tự gán kỹ thuật viên trái phép.
  - **Sửa chữa của sinh viên:** Bổ sung chặn `if (input.assigneeId !== undefined && actor.role !== 'STAFF') throw new ServiceError(403, ...)` trong `updateIssue()`.

### Prompt 5C – Rủi ro khi cấp quá nhiều Tool/MCP cho Agent (Exit Ticket Session 5)
- **Rủi ro:** Tool Overload (làm loãng cửa sổ ngữ cảnh khiến LLM chọn sai tool) và Prompt Injection qua dữ liệu ngoài (MCP đọc nội dung web/issue độc hại rồi dùng tool ghi file hoặc lộ biến môi trường).
- **Biện pháp đã áp dụng:** Subagent `code-reviewer` bị cắt quyền `Edit`/`Write` (`tools: Read, Grep, Glob, Bash`); `.mcp.json` chỉ bật đúng 2 server cần thiết; custom MCP server cài `AbortController` timeout 8 giây và không chạm tới `.env`.
