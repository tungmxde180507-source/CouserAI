# Bằng Chứng Thực Hiện (Evidence Pack) – Lab 10 (Session 10 / Release v1.0)

- **Sinh viên thực hiện & Bảo vệ:** Mai Xuân Tùng (`DE180507`)
- **Phiên bản phát hành:** `v1.0`

## Danh mục Bằng chứng Đầy đủ trong `Lab10/evidence/`
1. **`test-output.txt`**: Log kết quả chạy thực tế **38/38 bài kiểm thử Vitest + Supertest + Testing Library** (`30 server + 8 client`).
2. **`e2e-output.txt`**: Log kết quả chạy thực tế **2/2 kịch bản Playwright Chromium E2E**.
3. **`sast-scan-output.txt`**: Log quét bảo mật tĩnh SAST trên toàn bộ mã nguồn (`0 findings`).
4. **`screenshots/`** (6 ảnh chụp trực tiếp từ trình duyệt Chromium khi chạy E2E):
   - `01-dashboard-light.png` — Giao diện chính Ticket Feed & KPI Metrics.
   - `02-smart-ai-triage-modal.png` — Cửa sổ báo hỏng chạy **Smart AI Triage** tiếng Việt (`SLA 4h`).
   - `03-kanban-board.png` — Bảng điều phối Kanban 3 cột.
   - `04-analytics-svg-charts.png` — Biểu đồ phân tích SVG & Nhật ký Audit Trail.
   - `05-teacher-proof-hub-live-probe.png` — Tab **Proof & Defense (S1–S10)** gọi live `GET /health` kèm `X-Request-Id`.
   - `06-mobile-375px-dark-mode.png` — Giao diện điện thoại `375px` ở chế độ Dark Mode.
