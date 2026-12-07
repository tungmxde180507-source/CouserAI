# Lab 03 – Working with an Agent: Plan → Build → Verify (Session 3)

## Bàn giao trong folder `Lab03/`
- **Feature 1 (`US-02`):** Đăng ký / Đăng nhập (`POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`) với băm mật khẩu `crypto.scryptSync` + HMAC-SHA256 Bearer token và kiểm tra quyền sở hữu phía server (`401` khi chưa đăng nhập, `403` khi sinh viên sửa/xóa bài của người khác).
- **Feature 2 (`US-03`):** Tìm kiếm không phân biệt hoa thường (`q`), lọc theo `status` / `category` / `room`, thống kê KPI trực quan và chuyển trạng thái `OPEN` → `IN_PROGRESS` → `RESOLVED`.
- `.github/pull_request_template.md` — Mẫu Pull Request chuẩn của nhóm.
- `docs/notes/us-02.md` & `docs/notes/us-03.md` — Kế hoạch Plan Mode, dòng diff đã bác bỏ/sửa và nhận xét PR review.
- `logs/*.md` — AI Engineering Log cá nhân của từng thành viên nhóm.
- `CLAUDE.md` — Đã cập nhật quy tắc phân quyền phía server rút ra từ Session 3.

## Cài đặt & Chạy (`Lab03`)
```bash
npm install
npm run db:generate
npm run db:push
npm run dev
```
- Frontend: http://localhost:5173
- Backend API: http://localhost:3000/api/health
