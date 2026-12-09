# Lab 10 – Demo Day & Final Release `v1.0` (Session 10 / M4)

## Bàn giao Tổng kết trong folder `Lab10/`
1. **Sản phẩm Hoàn chỉnh `CampusFix Enterprise v1.0`:**
   - 5 chế độ làm việc trên 1 giao diện đồng bộ: **Ticket Feed**, **Kanban Board**, **Classrooms Inventory**, **Analytics & Audit (SVG Charts + CSV Export)**, và **Proof & Defense Hub (`S1–S10`)**.
   - **Smart AI Triage & Duplicate Prevention** song ngữ Việt/Anh (`POST /api/triage/suggest`), 3 thực thể CRUD quan hệ (`Issue`, `Comment`, `Room`) + `AuditLog` + SLA `4h/24h/72h`.
   - Đầy đủ bảo mật Session 7 (Rate Limiting `429`, `STAFF` Invite Guard `403`, CSP/`nosniff`/`DENY` Headers, SAST `0 findings`) và vận hành Session 9 (`GET /health`, `X-Request-Id` JSON Logging, PostgreSQL/Render/Vercel Blueprints).
2. **Hồ sơ Tổng kết M4 & Phản tư Cá nhân:**
   - [`docs/final-report.md`](./docs/final-report.md) — Báo cáo tổng kết cuối khóa (8 phần chuẩn mẫu).
   - [`docs/demo-day-slides.md`](./docs/demo-day-slides.md) — Bộ slide thuyết trình 8 trang.
   - [`logs/mai-xuan-tung.md`](./logs/mai-xuan-tung.md) — Nhật ký kỹ thuật xuyên suốt các tuần kèm bài **Final Reflection** hoàn chỉnh.
3. **Bằng chứng Kiểm thử & Ảnh chụp Trình duyệt Thật (`evidence/`):**
   - **38 Unit + Supertest API + Security + Ops + Component Tests** (`evidence/test-output.txt`).
   - **2 Playwright Chromium E2E Flows** (`e2e/campusfix.spec.ts`) tự động chụp **6 ảnh `.png` chạy thật** lưu tại [`evidence/screenshots/`](./evidence/screenshots/).

## Lệnh Chạy & Kiểm Chứng Trực Tiếp Trước Giảng Viên (`Lab10`)
```bash
npm install
npm run db:generate
npm run db:push
npm run seed
npm run security:scan   # Quét SAST (0 lỗi)
npm test                # 38 bài kiểm thử tự động (30 Server + 8 Client)
npm run test:e2e        # 2 kịch bản Playwright Chromium + chụp 6 ảnh chạy thật
npm run dev             # Mở http://localhost:5173 (Bấm tab "Proof & Defense (S1–S10)")
```
