# Lab 07 – Secure AI Code (Session 7)

## Bàn giao trong folder `Lab07/`
1. **Báo cáo Kiểm toán Bảo mật (`docs/security-report.md`):**
   - Bảng phân loại Triage (Semgrep / SAST + `npm audit` + OWASP Review), giải thích rõ False Positive (`$queryRaw\`SELECT 1\``).
   - **4 bản vá tận gốc (Root-Cause Fixes)** kèm `diff` trước → sau và kiểm thử hồi quy `server/tests/security.api.test.ts`:
     1. Chặn tự đăng ký nâng quyền `STAFF` trái phép (`403` nếu thiếu `STAFF_INVITE_CODE`, so sánh bằng `crypto.timingSafeEqual`).
     2. Chống vét cạn mật khẩu bằng Sliding-Window Login Rate Limiter (`429 Too Many Requests` + `Retry-After`).
     3. Bổ sung HTTP Security Headers (`Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, tắt `X-Powered-By`).
     4. Ẩn thông báo lỗi nội bộ `500` / đường dẫn DB khỏi phản hồi trả về client.
2. **Phân tích Prompt Injection:** [`docs/prompt-injection-analysis.md`](./docs/prompt-injection-analysis.md).
3. **SAST & CI Security Gate:** `.semgrep.yml`, `scripts/security-scan.mjs` (`npm run security:scan`), cập nhật `.github/workflows/ci.yml` và mục `Security rules` trong `CLAUDE.md`.

## Kiểm thử & Quét bảo mật (`Lab07`)
```bash
npm install
npm run db:generate
npm run security:scan   # SAST scan (0 findings)
npm test                # 32 Unit + API + Security + Component tests
```
