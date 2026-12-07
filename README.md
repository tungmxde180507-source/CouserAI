# CouserAI — Course 4: The Modern AI Software Developer

Mỗi Session được tách riêng thành **1 folder Lab độc lập** (`Lab01` → `Lab04`), tự chứa đầy đủ mã nguồn, tài liệu đặc tả và hướng dẫn chạy riêng:

| Session | Folder | Chủ đề & Bàn giao chính | Lệnh chạy nhanh |
|---------|--------|-------------------------|-----------------|
| **Session 1** | [`Lab01/`](./Lab01) | **From Prompt to Running App & M0**: `team-board-vague` vs `team-board-structured`, Hallucination Hunt (`lab01-notes.md`), `docs/problem-statement.md` | `cd Lab01/team-board-structured && npm install && npm run dev` |
| **Session 2** | [`Lab02/`](./Lab02) | **Specs & Agent Context (M1)**: `docs/PRD.md` (v1), `CLAUDE.md`, `.env.example`, Monorepo `client` + `server` (Prisma SQLite + `zod`) + Full CRUD cho `Issue` | `cd Lab02 && npm install && npm run db:push && npm run dev` |
| **Session 3** | [`Lab03/`](./Lab03) | **Plan → Build → Verify**: `US-02` Auth (`scrypt` + HMAC token + Server-side Ownership `401`/`403`), `US-03` Search/Filter/Status Workflow, `.github/pull_request_template.md`, `docs/notes/`, `logs/*.md` | `cd Lab03 && npm install && npm run db:push && npm run dev` |
| **Session 4** | [`Lab04/`](./Lab04) | **Testing with AI (TDD, E2E & CI)**: Test-First `US-04` Issue Comments CRUD, **23 Unit/API/Component Tests** (Vitest + Supertest + Testing Library), **1 Playwright E2E**, Weak-Test Fix, `.github/workflows/ci.yml` | `cd Lab04 && npm install && npm test && npm run test:e2e && npm run dev` |
