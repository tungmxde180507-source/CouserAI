# Bằng Chứng Thực Hiện (Evidence Pack) – Lab 07 (Session 7)

- **Sinh viên thực hiện:** Mai Xuân Tùng (`DE180507`) — Security & DevOps Lead
- **Mục tiêu Session 7:** Quét SAST + `npm audit` + AI Security Review, phân loại kết quả (loại bỏ False Positive có giải thích), sửa tận gốc 4 lỗ hổng bảo mật thật kèm bài test hồi quy, phân tích Prompt Injection và tích hợp quét bảo mật vào CI.

## 1. Prompt Kiểm Toán Bảo Mật Thực Tế
```text
Do a security review of this repository. Focus on: injection (SQL/NoSQL/command),
broken access control (can user A change user B's data or escalate to STAFF?),
authentication and brute-force protection, XSS, secrets in code or git history,
CORS, security headers, and verbose error messages.
For each finding give: file:line, severity, how an attacker would exploit it, and a fix.
Do not change any code yet.
```

## 2. Kết Quả Quét SAST & Regression Tests
- `npm run security:scan` → `[security-scan] Audited 22 source files across client & server. PASSED — 0 SAST findings detected.`
- `server/tests/security.api.test.ts` → Kiểm chứng tự động 3 kịch bản tấn công (leo thang đặc quyền `STAFF` → `403`, brute-force 9 lần liên tiếp → `429 Retry-After`, kiểm tra CSP/nosniff/DENY headers → `200`).
- Báo cáo đầy đủ: [`docs/security-report.md`](../docs/security-report.md) & [`docs/prompt-injection-analysis.md`](../docs/prompt-injection-analysis.md).
