# MVP Checkpoint Feedback → Actionable GitHub Issues (`mvp-feedback`)

> Captured during Session 6 5-minute MVP Live Demo (Feedback Team + Instructor).

| Issue # | Label | Title | Priority | Acceptance Criteria / Status |
|---------|-------|-------|----------|------------------------------|
| `#101` | `mvp-feedback`, `security` | Block self-registration as `STAFF` without an authorized staff invite code | High | `POST /api/auth/register` with `role: "STAFF"` must verify `staffInviteCode` on the server or return `403`. *(Scheduled for Session 7 Security Fix #1)* |
| `#102` | `mvp-feedback`, `security` | Rate-limit `/api/auth/login` against password brute-forcing | High | Return HTTP `429` after > 8 failed attempts from the same IP within 15 minutes. *(Scheduled for Session 7 Security Fix #2)* |
| `#103` | `mvp-feedback`, `ux` | Sanitize CSV export cells starting with `=`, `+`, `-`, `@` to prevent Excel formula injection | Medium | Prefix dangerous leading characters with `'` during CSV export. *(Implemented in `AnalyticsAndAuditView.tsx` & server export)* |
| `#104` | `mvp-feedback`, `ops` | Expose structured JSON request logs (`requestId`, `durationMs`) and `/health` DB probe for production debugging | Medium | Emit one JSON log line per HTTP request and return `X-Request-Id` header. *(Scheduled for Session 9 Deploy & Operate)* |
