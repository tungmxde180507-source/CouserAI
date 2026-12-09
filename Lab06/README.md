# Lab 06 – Rapid UI with AI + MVP Checkpoint (Session 6 / M2)

## Bàn giao trong folder `Lab06/`
1. **Multi-View Enterprise UI (`client/src/components/generated/`):**
   - `KanbanBoardView.tsx` — Bảng điều phối Kanban 3 cột (`Open` | `In Progress` | `Resolved`) thao tác chuyển trạng thái trực tiếp trên API thật.
   - `AnalyticsAndAuditView.tsx` — Dashboard biểu đồ SVG thuần phân bố sự cố theo hạng mục, tỷ lệ đúng hạn SLA, Xuất báo cáo CSV an toàn (`Export CSV`) và dòng thời gian `AuditLog`.
   - `RoomsDirectoryView.tsx` — Danh bạ phòng học & thiết bị theo tòa nhà (`Alpha`, `Beta`, `Gamma`, `Delta`) kèm chức năng đăng ký phòng mới cho `STAFF`.
2. **Design System & Accessibility (`375px` Mobile + WCAG AA):**
   - `client/src/styles/tokens.css` (chuẩn hóa thang chữ, spacing tokens, tương phản Light/Dark ≥ 7:1).
   - [`docs/ui-options-and-a11y-audit.md`](./docs/ui-options-and-a11y-audit.md) & [`docs/mvp-feedback-issues.md`](./docs/mvp-feedback-issues.md).

## Xoay Vòng Vai Trò Nhóm (Role Rotation – Từ sau Session 6 đến Session 10)
| Thành viên | MSSV | Vai trò S1–S5 | Vai trò mới S6–S10 (Rotated) |
|------------|------|---------------|------------------------------|
| Mai Xuân Tùng | `DE180507` | Tech Lead | **Security & DevOps Lead** (kiêm Architecture Owner) |
| Lê Quốc Bảo | `DE180621` | Security & DevOps Lead | **Tech Lead** |
| Trần Thảo Lan | `DE180589` | QA/Test Lead | **Product/Spec Owner** |
| Phạm Gia Huy | `DE180645` | Reviewer | **QA/Test Lead** |
| Nguyễn Minh Khoa | `DE180412` | Product/Spec Owner | **Reviewer** |

## Cài đặt & Chạy (`Lab06`)
```bash
npm install
npm run db:generate
npm run db:push
npm run seed
npm test
npm run dev
```
