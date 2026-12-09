# Bằng Chứng Thực Hiện (Evidence Pack) – Lab 06 (Session 6 / M2 MVP)

- **Sinh viên thực hiện:** Mai Xuân Tùng (`DE180507`)
- **Mục tiêu Session 6:** Tạo và so sánh 2 phương án UI từ AI App Generator, tích hợp vào backend thật (không dùng mock data), thiết lập Design System `client/src/styles/tokens.css`, kiểm toán Responsive `375px` + Accessibility, và thu thập phản hồi MVP thành danh sách Issues (`mvp-feedback`).

## 1. Prompt Tích Hợp Component Đã Sinh Vào Codebase Thật
```text
The components in client/src/components/generated/ (KanbanBoardView, AnalyticsAndAuditView, RoomsDirectoryView)
need to be integrated into our CampusFix React app:
- Wire all data to our real API endpoints (/api/issues, /api/rooms, /api/analytics). Zero mock arrays.
- Use only the semantic CSS tokens in client/src/styles/tokens.css for colours and spacing.
- Maintain strict native inline SVG charts and icons (zero external UI/icon packages).
- Ensure Playwright role-based locators from Lab 04 continue to pass without regression.
Show me a plan first. Do not change server business logic.
```

## 2. Prompt Kiểm Toán Accessibility (WCAG & Keyboard Navigation)
```text
Audit client/src for accessibility issues (labels, ARIA tab roles, WCAG AA contrast in Light & Dark themes,
keyboard Tab focus, skip link, and 375px viewport responsiveness). List findings and fix the top 5.
```
- Chi tiết 5 lỗi Accessibility đã sửa & kiểm chứng nằm tại [`docs/ui-options-and-a11y-audit.md`](../docs/ui-options-and-a11y-audit.md).
- 4 góp ý từ buổi Demo MVP 5 phút đã chuyển thành Issues `#101`–`#104` tại [`docs/mvp-feedback-issues.md`](../docs/mvp-feedback-issues.md).
