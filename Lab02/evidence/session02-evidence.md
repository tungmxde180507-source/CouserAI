# Bằng Chứng Thực Hiện (Evidence Pack) – Lab 02 (Session 2 / M1)

- **Sinh viên thực hiện:** Mai Xuân Tùng (`DE180507`) — Tech Lead
- **Mục tiêu Session 2:** Dùng Agent làm *Product Interviewer* để viết `docs/PRD.md`, thiết lập `CLAUDE.md` (< 150 dòng), và dựng Full-Stack Monorepo (`client` + `server` + Prisma SQLite + `zod`) kèm CRUD hoàn chỉnh cho thực thể `Issue`.

## 1. Chuỗi Prompt Thực Tế

### Prompt 2A – Agent đóng vai Senior PM phỏng vấn nhóm
```text
Read docs/problem-statement.md.
Act as a senior product manager. Interview us to write a PRD for CampusFix.
Ask ONE question at a time, max 10 questions, starting with the most important unknowns.
Do not propose features until you understand the users and their pain.
```
- **Quyết định cắt giảm phạm vi (Scope Cut) của nhóm:**
  - Agent đề xuất tới 11 tính năng (gồm bản đồ mặt bằng CAD 2D, thông báo Zalo Bot, upload video sự cố, OAuth SSO).
  - Nhóm chủ động cắt xuống đúng **5 Must User Stories (`US-01` → `US-05`)** và đưa toàn bộ phần còn lại vào mục **7. Out of scope** trong [`docs/PRD.md`](../docs/PRD.md).
  - Viết lại toàn bộ Acceptance Criteria sang chuẩn **Given / When / Then** đo lường được (HTTP status cụ thể `201`, `400`, `401`, `403`, `204`, thời gian phản hồi `< 500ms`).

### Prompt 2B – Dựng Scaffold & CRUD thực thể `Issue`
```text
Read docs/PRD.md and CLAUDE.md.
Scaffold the project exactly as described in CLAUDE.md (npm workspaces client + server, TypeScript,
Express, Prisma with SQLite, zod). Then implement full CRUD for Issue as in US-01:
- REST endpoints: GET /api/issues, GET /api/issues/:id, POST /api/issues, PUT /api/issues/:id, DELETE /api/issues/:id
- A React page that lists, creates, edits and deletes Issue
- Validation errors return 400 with { "error": "..." }
- Strict rule: use native inline SVG icons only; do not install any icon library.
First show me the plan and the list of files. Wait for approval.
```

## 2. Những gì Sinh viên đã Kiểm tra & Chỉnh sửa từ Output của Agent
1. **Sửa cấu hình biên dịch Server (`tsconfig.build.json`):** Bản nháp đầu dùng `moduleResolution: "NodeNext"` khiến `tsc` báo lỗi thiếu đuôi `.js` khi build production. Đã chuyển sang CommonJS build sạch sẽ (`npm run build` pass 100%).
2. **Xử lý lỗi Malformed JSON:** Rút kinh nghiệm từ lỗi crash server ở `Lab01`, bổ sung middleware bắt `entity.parse.failed` trong `server/src/app.ts` trả về `400 { "error": "Malformed JSON request body" }`.
3. **Tự động khởi tạo `DATABASE_URL` mặc định:** Viết `server/scripts/prisma-cli.mjs` để đồng đội clone repo chạy `npm run db:push` hoạt động ngay cả khi chưa tạo `.env`.

## 3. Lệnh Kiểm chứng Trực tiếp
```bash
cd Lab02
npm install
npm run db:generate
npm run db:push
npm run lint
npm run build
npm run dev
```
