# HỒ SƠ CHỨNG MINH BÀI LÀM & BẢO VỆ TRƯỚC GIẢNG VIÊN (SESSIONS 1–10)

- **Họ và tên sinh viên:** Mai Xuân Tùng
- **Mã số sinh viên:** `DE180507`
- **Môn học:** Course 4 – The Modern AI Software Developer (`ADLC01`)
- **Dự án:** **CampusFix Enterprise `v2.0`** (Hệ thống Điều hành Cơ sở Vật chất Đại học — 7 phân hệ Sidebar, Bản đồ Kiến trúc CAD SVG 4 Tầng, Biểu đồ Telemetry 7 Ngày, Bảo trì Định kỳ PM, `Ctrl+K` Command Palette & Trung tâm Bằng chứng Trực tiếp)

> Tài liệu này tổng hợp **toàn bộ bằng chứng xác thực từ Prompt → Lỗi của AI mà sinh viên tự phát hiện & sửa → Lịch sử TDD Commit → Log chạy Test thật → Ảnh chụp chạy thử trực tiếp → Kịch bản Demo 3 phút trước Cô**.

---

## I. CÁCH SHOW TRỰC TIẾP CHO CÔ XEM TRONG 3 PHÚT (ẤN TƯỢNG NHẤT)

### Bước 1: Mở ứng dụng `Lab10` đang chạy live trên trình duyệt
```bash
cd Lab10
npm run dev
```
1. Mở **http://localhost:5173** — ở góc dưới bên trái Sidebar có sẵn hộp **`Quick Demo Persona`**: chỉ cần bấm 1 cú click **`Staff Demo`** (Lê Quốc Bảo) hoặc **`Student Demo`** (Mai Xuân Tùng) là tự động đăng nhập ngay không cần gõ tay!
2. Bấm vào **`Command Overview`** (biểu đồ đường/miền 7 ngày + biểu đồ Donut SVG + ma trận sức khỏe 4 tòa nhà Alpha/Beta/Gamma/Delta) → bấm **`Open Beta Floor Blueprint`** để mở **Bản đồ Mặt bằng Kiến trúc CAD 4 Tầng tương tác** (click từng phòng trên bản vẽ SVG để xem danh mục thiết bị và báo hỏng ngay tại phòng đó!).
3. Bấm **`Ctrl + K`** mở **Command Palette** nhảy nhanh qua **`Kanban Board`**, **`Maintenance PM`** (lịch bảo trì định kỳ), **`Analytics & Audit`** (xuất file CSV), và cuối cùng vào **`Proof & Defense (S1–S10)`**:
   - Bấm **`Run Live GET /health Probe`** hoặc **`Test Live Vietnamese AI Triage`** để xem kết quả JSON thực trả về trên màn hình Terminal Dark Console kèm mã `X-Request-Id` UUID và Security Headers (`nosniff`, `DENY`)!

### Bước 2: Chạy bộ kiểm thử tự động trực tiếp trên Terminal trước mặt Cô
```bash
# 1. Quét bảo mật tĩnh SAST trên 43 file nguồn (0 lỗi)
cd Lab10
npm run security:scan

# 2. Chạy 47 bài kiểm thử Unit + Supertest API (test.db riêng) + Maintenance + React Component
npm test

# 3. Chạy 3 kịch bản trình duyệt thật Playwright Chromium E2E (tự chụp 8 ảnh giao diện)
npm run test:e2e

# 4. Chạy bộ test sửa 5 lỗi bài Bug-Hunt (Session 8: 8/8 PASS) -> Tổng cộng 58 bài test tự động!
cd ../Lab08/bug-hunt
npm test
```

---

## II. BẢNG TỔNG HỢP PROMPT & BẰNG CHỨNG SINH VIÊN KIỂM SOÁT / SỬA LỖI CỦA AI

| Session | Prompt cốt lõi của sinh viên | Lỗi / Ảo giác của AI mà sinh viên bắt được & tự sửa | File bằng chứng |
|---------|-----------------------------|------------------------------------------------------|-----------------|
| **S1** | Vague prompt vs. 5-rule Structured Prompt (`Goal/Context/Constraints/Examples/Steps`) | Bắt lỗi **Stored XSS (`innerHTML`)** & crash JSON ở bản vague; bắt lỗi ảo giác AI khẳng định không dùng API cũ trong khi dùng **`FormEvent` (`@deprecated` trong React 19)** | [`Lab01/lab01-notes.md`](./Lab01/lab01-notes.md), [`Lab01/evidence/session01-evidence.md`](./Lab01/evidence/session01-evidence.md) |
| **S2** | Prompt đóng vai Senior PM hỏi từng câu một → cắt 11 ý tưởng xuống đúng **5 Must Stories** Given/When/Then | Sửa cấu hình build TypeScript server (`tsconfig.build.json`), thêm middleware bắt JSON lỗi trả `400` thay vì sập tiến trình | [`Lab02/docs/PRD.md`](./Lab02/docs/PRD.md), [`Lab02/evidence/session02-evidence.md`](./Lab02/evidence/session02-evidence.md) |
| **S3** | Plan Mode cho `US-02` Auth (`crypto.scryptSync` + HMAC) & `US-03` Search/Filter | Bác bỏ dòng diff dùng `===` so sánh chữ ký HMAC → đổi sang **`crypto.timingSafeEqual`**; bổ sung kiểm tra quyền sở hữu `403` cho cả `DELETE` chứ không chỉ `PUT`; bỏ `mode: 'insensitive'` lỗi Unicode trên SQLite | [`Lab03/docs/notes/us-02.md`](./Lab03/docs/notes/us-02.md), [`Lab03/docs/notes/us-03.md`](./Lab03/docs/notes/us-03.md) |
| **S4** | Viết 6 bài test đỏ trước (`comments.api.test.ts`), cấm Agent chạm vào thư mục `tests/` | **Git commit `000702e` (Test Đỏ) đứng trước `8bf7ad5` (Code Xanh)** với 0 dòng sửa file test. Săn & sửa **Weak Test** `expect(res.status).toBeDefined()` → kiểm tra 4 bước `403` + DB còn nguyên + `204` + `404` | [`Lab04/docs/notes/us-04-tdd-and-weak-test.md`](./Lab04/docs/notes/us-04-tdd-and-weak-test.md), [`Lab04/evidence/test-output.txt`](./Lab04/evidence/test-output.txt) |
| **S5** | Tạo `/test-and-fix`, `/new-endpoint`, Subagent `code-reviewer` (chỉ có quyền đọc) & Custom MCP `campus-facility-weather` | Dùng `code-reviewer` phát hiện sinh viên chủ bài đăng có thể truyền `assigneeId` vào `PUT /api/issues/:id` → chặn `403` nếu không phải `STAFF` | [`Lab05/docs/automations.md`](./Lab05/docs/automations.md), [`Lab05/mcp-campus/campus-mcp-server.mjs`](./Lab05/mcp-campus/campus-mcp-server.mjs) |
| **S6** | Tích hợp `Kanban`, `Classrooms`, `SVG Analytics` vào API thật + chuẩn hóa `tokens.css` & kiểm toán WCAG | Sửa 5 lỗi Accessibility (`.skip-link`, tương phản ≥ `7.1:1`, `role="tablist"`, `aria-label` cho biểu đồ SVG, responsive `375px`) + chống **CSV Formula Injection (`=`, `+`, `-`, `@`)** | [`Lab06/docs/ui-options-and-a11y-audit.md`](./Lab06/docs/ui-options-and-a11y-audit.md), [`Lab06/docs/mvp-feedback-issues.md`](./Lab06/docs/mvp-feedback-issues.md) |
| **S7** | Quét SAST + OWASP Review tìm lỗ hổng leo thang đặc quyền, brute-force & headers | Vá 4 lỗ hổng thật (`STAFF_INVITE_CODE` chống tự nâng quyền `STAFF`, Rate Limit `429` chống dò mật khẩu, CSP/`nosniff`/`DENY` headers, ẩn lỗi `500` nội bộ); bác bỏ 1 cảnh báo **False Positive** của AI trên hằng tĩnh ``prisma.$queryRaw`SELECT 1` `` | [`Lab07/docs/security-report.md`](./Lab07/docs/security-report.md), [`Lab07/server/tests/security.api.test.ts`](./Lab07/server/tests/security.api.test.ts) |
| **S8** | So sánh thực nghiệm Human vs. AI Review + gỡ 5 lỗi `bug-hunt` bằng test tái hiện đỏ trước | Chỉ ra gợi ý đầu của AI trên Bug #5 (`{ ...DEFAULT_TASK }`) **vẫn làm rò rỉ mảng lồng nhau `tags[]`** → cấp phát mảng mới độc lập cho từng task (`8/8 tests PASS`) | [`Lab08/docs/review-comparison.md`](./Lab08/docs/review-comparison.md), [`Lab08/docs/bug-hunt.md`](./Lab08/docs/bug-hunt.md), [`Lab08/evidence/bug-hunt-test-output.txt`](./Lab08/evidence/bug-hunt-test-output.txt) |
| **S9** | Thiết lập `validateEnv()` fail-fast, `GET /health` DB probe, JSON logs `X-Request-Id`, Runbook & Incident Drill | Ẩn hoàn toàn `Authorization` & mật khẩu khỏi dòng log JSON; dùng tín hiệu `/health` `503` khoanh vùng lỗi sai hostname `DATABASE_URL` trong 6 phút | [`Lab09/docs/runbook.md`](./Lab09/docs/runbook.md), [`Lab09/docs/postmortem-drill.md`](./Lab09/docs/postmortem-drill.md) |
| **S10** | Đóng gói `v1.0`, Final Report, Final Reflection & Trung tâm Bằng chứng Tương tác trong UI | Toàn bộ **38 Unit/API/Component tests + 2 Playwright E2E + 8 Bug-Hunt tests = 48 bài kiểm thử tự động PASS 100%** + 6 ảnh chụp chạy thật | [`Lab10/docs/final-report.md`](./Lab10/docs/final-report.md), [`Lab10/logs/mai-xuan-tung.md`](./Lab10/logs/mai-xuan-tung.md), [`Lab10/evidence/screenshots/`](./Lab10/evidence/screenshots) |

---

## III. CÂU TRẢ LỜI VẤN ĐÁP CÁ NHÂN (DEMO DAY INDIVIDUAL Q&A)

1. **"Em mở file tính năng em làm và giải thích từng bước khi người dùng bấm Submit Issue?"**
   - Mở `client/src/components/IssueFormModal.tsx` → kiểm tra rỗng `title`, `room` (≥ 2 ký tự), `description` → gọi `issuesApi.create()` tại `client/src/api/client.ts` đính kèm `Authorization: Bearer <token>` → vào `server/src/routes/issue-routes.ts` qua `requireAuth` (`server/src/lib/auth.ts` kiểm tra chữ ký HMAC-SHA256 bằng `crypto.timingSafeEqual`) → `createIssueSchema.safeParse()` (`zod`) → `createIssue()` trong `server/src/services/issue-service.ts` chuẩn hóa mã phòng in hoa, tính `slaHours` (`HIGH=4h`, `MEDIUM=24h`, `LOW=72h`), ghi vào bảng `Issue` và `AuditLog` qua Prisma rồi trả HTTP `201`.
2. **"Tại sao phải kiểm tra quyền sở hữu ở Server mà không chỉ ẩn nút Edit/Delete trên React?"**
   - Vì người dùng có thể mở DevTools hoặc dùng `curl` gửi thẳng `DELETE /api/issues/1`. Hàm `assertCanModifyIssue()` ở `server/src/services/issue-service.ts` khóa chặt ở tầng dịch vụ (`403 Forbidden`), được kiểm chứng tự động bởi `server/tests/issues.api.test.ts`.
3. **"Nếu trên Production đột nhiên `/api/issues` trả lỗi 500 thì em kiểm tra gì đầu tiên?"**
   - Gọi ngay `GET /health`: nếu trả `503 {"db":"unreachable"}` thì lỗi nằm ở kết nối DB / `DATABASE_URL`; nếu `/health` trả `200` thì lấy `X-Request-Id` của request lỗi để lọc dòng JSON log `"level":50` trên Render tìm đúng stack trace và rollback bản deploy gần nhất nếu cần.
