# Lab 09 – Ship It: Deploy & Operate (Session 9 / M3 Release Candidate)

## Bàn giao trong folder `Lab09/`
1. **Production Deployment Blueprints:**
   - `server/prisma/schema.postgres.prisma` — Schema PostgreSQL cho Neon / Supabase production.
   - `render.yaml` — Cấu hình Render Web Service (`healthCheckPath: /health`, auto-migrate PostgreSQL).
   - `client/vercel.json` — Cấu hình Vercel SPA build & rewrites.
   - `server/src/lib/env.ts` — Fail-fast environment validator khi thiếu `DATABASE_URL`, `JWT_SECRET` (< 32 ký tự), `CORS_ORIGIN` trên production.
2. **Observability (`/health` & Structured JSON Logging):**
   - `GET /health` kiểm tra kết nối DB thật (`SELECT 1`) trả về `{ "status": "ok", "db": "ok", "version": "1.0.0" }` hoặc `503`.
   - `server/src/middleware/logger-middleware.ts` sinh `X-Request-Id` UUID trên mọi request, ghi log JSON chuẩn (`level`, `time`, `requestId`, `method`, `path`, `status`, `durationMs`), ẩn hoàn toàn thông tin nhạy cảm, và cung cấp `GET /api/ops/logs` (chỉ dành cho `STAFF`).
3. **Tài liệu Vận hành & Diễn tập Sự cố:**
   - [`docs/runbook.md`](./docs/runbook.md) — Hướng dẫn chạy, biến môi trường, deploy, rollback & bảng xử lý cảnh báo nhanh.
   - [`docs/postmortem-drill.md`](./docs/postmortem-drill.md) — Báo cáo Blameless Postmortem diễn tập sự cố `SEV1`.
   - [`docs/demo-day-slides.md`](./docs/demo-day-slides.md) — Bộ slide 8 trang chuẩn bị cho Demo Day.

## Kiểm thử & Chạy (`Lab09`)
```bash
npm install
npm run db:generate
npm run db:push
npm run seed
npm test          # 36 Unit + API + Security + Ops + Component tests
npm run dev
```
