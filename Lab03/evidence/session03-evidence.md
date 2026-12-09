# Bằng Chứng Thực Hiện (Evidence Pack) – Lab 03 (Session 3)

- **Sinh viên thực hiện:** Mai Xuân Tùng (`DE180507`) — Tech Lead
- **Mục tiêu Session 3:** Thực hành quy trình **Plan → Build → Verify**, chia nhỏ mỗi User Story trên 1 nhánh/PR riêng (`US-02` Auth & Ownership, `US-03` Search/Filter/Workflow), đọc kỹ từng dòng `git diff`, review chéo và ghi nhật ký `logs/*.md`.

## 1. Chuỗi Prompt Plan Mode & Kiểm Duyệt Kế Hoạch

### Prompt 3A – Lập kế hoạch `US-02` (Plan Mode trước khi cho sửa code)
```text
Implement US-02 from docs/PRD.md. Follow CLAUDE.md.
Make a step-by-step plan: files to change, new files, data model changes,
and how you will verify each acceptance criterion.
Use Node native crypto.scryptSync and HMAC-SHA256 tokens (zero extra auth dependencies).
Keep the change as small as possible.
```
- **Dòng `git diff` bị sinh viên bác bỏ & yêu cầu sửa ([`docs/notes/us-02.md`](../docs/notes/us-02.md)):**
  - ❌ Bản đầu của Agent so sánh chữ ký token bằng `sig === expectedSig` (dễ lộ timing side-channel) và chỉ kiểm tra `reporterId` ở route `PUT`, bỏ sót route `DELETE`.
  - ✅ Đã sửa thành `crypto.timingSafeEqual(sigBuf, expectedBuf)` (có kiểm tra độ dài Buffer trước để tránh `RangeError`) và tách hàm `assertCanModifyIssue()` dùng chung cho cả `updateIssue` lẫn `deleteIssue`.

### Prompt 3B – Lập kế hoạch `US-03` (Tìm kiếm, Bộ lọc & Trạng thái Workflow)
```text
Plan US-03 from docs/PRD.md. Validate query params q, room, category, status with zod,
return 400 on invalid status/category enum values, and add KPI summary cards + accessible filter controls in App.tsx.
```
- **Dòng `git diff` bị sinh viên bác bỏ & sửa ([`docs/notes/us-03.md`](../docs/notes/us-03.md)):**
  - ❌ Agent dùng Prisma `{ contains: filters.q, mode: 'insensitive' }` trên SQLite (không tương thích đầy đủ Unicode tiếng Việt trên connector SQLite).
  - ✅ Chuyển sang lọc chỉ mục `status`/`category`/`room` bằng Prisma kết hợp `.toLowerCase()` cho từ khóa `q`, đồng thời chuẩn hóa chuỗi rỗng `""` về `undefined` khi người dùng chọn lại *"All Statuses"*.

## 2. Hồ sơ Nhật ký & Review PR
- Mẫu PR: [`.github/pull_request_template.md`](../.github/pull_request_template.md)
- Ghi chú Plan & Review: [`docs/notes/us-02.md`](../docs/notes/us-02.md), [`docs/notes/us-03.md`](../docs/notes/us-03.md)
- Nhật ký kỹ thuật cá nhân: [`logs/mai-xuan-tung.md`](../logs/mai-xuan-tung.md)
