# Bằng Chứng Thực Hiện (Evidence Pack) – Lab 09 (Session 9 / M3 Release Candidate)

- **Sinh viên thực hiện:** Mai Xuân Tùng (`DE180507`) — Security & DevOps Lead
- **Mục tiêu Session 9:** Tách cấu hình môi trường fail-fast, chuẩn bị PostgreSQL + Render/Vercel deploy blueprints, bổ sung `GET /health` + JSON structured logging (`X-Request-Id`), viết `Runbook` và diễn tập `Postmortem`.

## 1. Prompt Chẩn Đoán Sự Cố Production Từ Log Đã Ẩn Secret (Incident Drill)
```text
Here are the last 15 JSON log lines from production (secrets removed):
{"level":50,"time":"2026-12-09T03:17:12Z","requestId":"7f8c9b20-11e2-4c9a-9f01-88a12004bc11","method":"GET","path":"/api/issues","status":500,"durationMs":3012}
Here is our /health output: 503 {"status":"degraded","db":"unreachable"}.
Here is what changed recently: environment variable update 2 minutes ago.
List the 3 most likely root causes, ranked, with the evidence for each, and what I should check next to confirm.
```

## 2. Kiểm Chứng Bằng Bộ Test Tự Động (`server/tests/ops-health-and-logging.api.test.ts`)
- `GET /health` trả về `200 { status: "ok", db: "ok" }` kèm header `X-Request-Id` chuẩn UUID.
- Bộ đệm log JSON ghi nhận chính xác `method`, `path`, `status`, `durationMs`, `requestId` và phân quyền `403`/`200` trên `/api/ops/logs`.
- `validateEnv()` ném lỗi fail-fast ngay lập tức nếu `NODE_ENV=production` thiếu biến môi trường hoặc `JWT_SECRET < 32` ký tự.
