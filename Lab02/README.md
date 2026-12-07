# Lab 02 – Context Is Everything: Specs & Agent Context (Session 2 / M1)

## Bàn giao trong folder `Lab02/`
- `docs/problem-statement.md` — M0 Problem Statement
- `docs/PRD.md` — PRD v1 (5 Must user stories với tiêu chí Given / When / Then kiểm thử được + Out of scope)
- `CLAUDE.md` — Tệp ngữ cảnh hướng dẫn coding agent (< 150 dòng)
- `.env.example` & `.gitignore` — Cấu hình môi trường không chứa secret
- `client/` & `server/` — Full-stack scaffold (React + Vite + TypeScript + Express + Prisma SQLite + `zod`) với **Full CRUD cho thực thể `Issue`** (`GET`, `POST`, `PUT`, `DELETE /api/issues`)

## Cài đặt & Chạy (`Lab02`)
```bash
npm install
npm run db:generate
npm run db:push
npm run dev
```
- Frontend: http://localhost:5173
- Backend API: http://localhost:3000/api/issues
