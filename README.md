# CouserAI — Toàn Bộ Khóa Học Course 4: The Modern AI Software Developer (`Lab01` → `Lab10`)

- **Sinh viên thực hiện:** **Mai Xuân Tùng (`DE180507`)**
- **Sản phẩm xuyên suốt khóa học:** **CampusFix Enterprise `v2.0`** — Hệ thống Điều hành, Bản đồ Mặt bằng CAD 4 Tầng, Phân loại AI & Bảo trì Cơ sở Vật chất Đại học (16 phòng học / 4 tòa nhà, 5 thực thể quan hệ, 7 phân hệ giao diện chuẩn Linear/Vercel, `Ctrl+K` Command Palette, **58 bài kiểm thử tự động**).
- **Hồ sơ Chứng minh Bài làm cho Giảng viên (Prompts · Diffs đã sửa · Test Logs · Ảnh chạy thật · Hỏi đáp Vấn đáp):** Xem ngay tại **[`CHUNG_MINH_BAI_LAM.md`](./CHUNG_MINH_BAI_LAM.md)** hoặc mở tab **`Proof & Defense (S1–S10)`** ngay bên trong ứng dụng `Lab10`!

---

## Bản Đồ 10 Folder Lab Độc Lập (`Session 1` → `Session 10`)

| Session | Folder | Mốc & Bàn giao Kỹ thuật Trọng tâm | Bằng chứng (`Prompts / Tests / Screenshots`) |
|---------|--------|-----------------------------------|----------------------------------------------|
| **Session 1** | [`Lab01/`](./Lab01) | **From Prompt to Running App & M0**: `team-board-vague` vs. `team-board-structured`, Hallucination Hunt (`FormEvent`), `docs/problem-statement.md` | [`Lab01/evidence/session01-evidence.md`](./Lab01/evidence/session01-evidence.md) · [`Lab01/screenshots/`](./Lab01/screenshots) |
| **Session 2** | [`Lab02/`](./Lab02) | **Specs & Agent Context (M1)**: `docs/PRD.md`, `CLAUDE.md`, Monorepo `client` + `server` (Prisma SQLite + `zod`) + Full CRUD `Issue` | [`Lab02/evidence/session02-evidence.md`](./Lab02/evidence/session02-evidence.md) |
| **Session 3** | [`Lab03/`](./Lab03) | **Plan → Build → Verify**: `US-02` Auth (`scrypt` + `timingSafeEqual` HMAC + Ownership `401`/`403`), `US-03` Filter/Workflow, PR Template & `logs/*.md` | [`Lab03/evidence/session03-evidence.md`](./Lab03/evidence/session03-evidence.md) · [`Lab03/docs/notes/`](./Lab03/docs/notes) |
| **Session 4** | [`Lab04/`](./Lab04) | **Testing with AI**: Test-First TDD `US-04` Comments (`000702e` Red → `8bf7ad5` Green), 23 Vitest/Supertest/Component Tests + Playwright E2E + Weak-Test Fix + CI | [`Lab04/evidence/session04-evidence.md`](./Lab04/evidence/session04-evidence.md) · [`Lab04/evidence/test-output.txt`](./Lab04/evidence/test-output.txt) |
| **Session 5** | [`Lab05/`](./Lab05) | **Extending Your Agent**: `.claude/commands/`, Read-only Subagent `code-reviewer`, Playwright MCP + Custom `campus-facility-weather` MCP, `US-05` Smart AI Triage + `Room` CRUD + `AuditLog` (27 tests) | [`Lab05/evidence/session05-evidence.md`](./Lab05/evidence/session05-evidence.md) · [`Lab05/docs/automations.md`](./Lab05/docs/automations.md) |
| **Session 6** | [`Lab06/`](./Lab06) | **Rapid UI & MVP Checkpoint (M2)**: Đa màn hình (`Ticket Feed`, `Kanban Board`, `Classrooms`, `Analytics & Audit` SVG Charts + CSV Export), `tokens.css`, Responsive `375px` & WCAG AA Audit, Role Rotation (29 tests) | [`Lab06/evidence/session06-evidence.md`](./Lab06/evidence/session06-evidence.md) · [`Lab06/docs/ui-options-and-a11y-audit.md`](./Lab06/docs/ui-options-and-a11y-audit.md) |
| **Session 7** | [`Lab07/`](./Lab07) | **Secure AI Code**: SAST (`scripts/security-scan.mjs` + `.semgrep.yml`), 4 bản vá bảo mật tận gốc (`STAFF` Invite Guard, `429` Login Rate Limiter, CSP/`nosniff`/`DENY`, `500` Redaction), Prompt-Injection Analysis (32 tests) | [`Lab07/evidence/session07-evidence.md`](./Lab07/evidence/session07-evidence.md) · [`Lab07/docs/security-report.md`](./Lab07/docs/security-report.md) |
| **Session 8** | [`Lab08/`](./Lab08) | **Code Review & Debugging**: Nghiên cứu thực nghiệm Human vs. AI Review + App [`Lab08/bug-hunt/`](./Lab08/bug-hunt) đã sửa tận gốc cả **5 lỗi** kèm 8/8 regression tests | [`Lab08/evidence/session08-evidence.md`](./Lab08/evidence/session08-evidence.md) · [`Lab08/docs/review-comparison.md`](./Lab08/docs/review-comparison.md) · [`Lab08/docs/bug-hunt.md`](./Lab08/docs/bug-hunt.md) |
| **Session 9** | [`Lab09/`](./Lab09) | **Ship It: Deploy & Operate (M3)**: PostgreSQL schema, `render.yaml`, `vercel.json`, `validateEnv()` fail-fast, `GET /health` DB probe, `X-Request-Id` JSON Logs, `runbook.md` & `postmortem-drill.md` (36 tests) | [`Lab09/evidence/session09-evidence.md`](./Lab09/evidence/session09-evidence.md) · [`Lab09/docs/runbook.md`](./Lab09/docs/runbook.md) · [`Lab09/docs/postmortem-drill.md`](./Lab09/docs/postmortem-drill.md) |
| **Session 10** | [`Lab10/`](./Lab10) | **Demo Day & Enterprise Release `v2.0` (M4)**: Giao diện Sidebar 7 phân hệ (`Command Overview` SVG Charts, `Ticket Feed`, `Kanban`, `4-Floor CAD Blueprint`, `Maintenance PM`, `Analytics & Audit`, `Proof & Defense Console`), `Ctrl+K` Command Palette, 16 phòng học & 14 sự cố song ngữ, **47 Unit/API/Component Tests + 3 Playwright E2E + 8 ảnh chụp chạy thật** | [`Lab10/evidence/session10-evidence.md`](./Lab10/evidence/session10-evidence.md) · [`Lab10/evidence/screenshots/`](./Lab10/evidence/screenshots) · [`Lab10/docs/final-report.md`](./Lab10/docs/final-report.md) |

---

## Chạy Nhanh Bản Enterprise Đầy Đủ Nhất (`Lab10` – Release `v2.0`)
```bash
cd Lab10
npm install
npm run db:generate
npm run db:push
npm run seed
npm test          # Chạy 47 bài kiểm thử Unit + Supertest API + Security + Ops + Maintenance + React
npm run test:e2e  # Chạy 3 kịch bản Playwright Chromium + chụp 8 ảnh bằng chứng
npm run dev       # Mở http://localhost:5173 (Bấm Ctrl+K hoặc chọn Quick Demo Persona ở góc trái dưới)
```
- **Tài khoản mẫu:** Sinh viên `tungmx@fpt.edu.vn` / `123456` · Kỹ thuật viên (`STAFF`): `staff@fpt.edu.vn` / `123456`
