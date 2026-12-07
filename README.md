# CouserAI — CampusFix (Sessions 1–4)

Repository for **Course 4 – The Modern AI Software Developer**. Contains both the **Session 1** prompt-comparison lab (`Lab01/`) and the team full-stack product **CampusFix** (University Campus Facility Issue Tracker) built across **Sessions 1–4**.

## Deliverables Map (Sessions 1–4)

| Session | Deliverable | Path / Evidence |
|---------|-------------|-----------------|
| **Session 1** | Lab 01 Vague vs. Structured Prompt + Hallucination Hunt | `Lab01/team-board-vague/`, `Lab01/team-board-structured/`, `Lab01/lab01-notes.md` |
| **Session 1 (M0)** | Team Kick-off & Problem Statement | `docs/problem-statement.md` |
| **Session 2 (M1)** | PRD v1, `CLAUDE.md`, Full-Stack Scaffold + `Issue` CRUD | `docs/PRD.md`, `CLAUDE.md`, `client/`, `server/`, `.env.example` |
| **Session 3** | Plan → Build → Verify (`US-02` Auth/RBAC + `US-03` Search/Filter/Workflow), PR Template & AI Engineering Logs | `docs/notes/`, `.github/pull_request_template.md`, `logs/*.md` |
| **Session 4** | Test-First Feature (`US-04` Issue Comments), ≥ 10 Unit/API Tests + Playwright E2E + Weak-Test Fix + GitHub Actions CI | `server/tests/`, `client/src/__tests__/`, `e2e/`, `.github/workflows/ci.yml` |

## Tech Stack
- **Workspaces:** npm workspaces (`client` + `server`)
- **Frontend:** React 19 + Vite + TypeScript + semantic CSS tokens + strict native inline SVGs
- **Backend:** Node.js + Express + TypeScript + `zod` validation
- **Database:** Prisma ORM + SQLite (`server/prisma/schema.prisma`)
- **Testing & CI:** Vitest, Supertest, Testing Library, Playwright, GitHub Actions

## Quick Start (Clone → Run)

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Create `.env` (optional — defaults work out of the box locally):**
   ```bash
   cp .env.example .env
   ```

3. **Generate Prisma client & apply SQLite migrations:**
   ```bash
   npm run db:generate
   npm run db:migrate -- --name init
   ```
   *(Or `npm run db:push` to sync `dev.db` quickly.)*

4. **Start both Backend (`http://localhost:3000`) and Frontend (`http://localhost:5173`):**
   ```bash
   npm run dev
   ```

5. **Run automated tests & build:**
   ```bash
   npm test          # Unit + Supertest API + React Component tests (isolated test.db)
   npm run test:e2e  # Playwright Chromium end-to-end flow
   npm run lint      # TypeScript strict checks across workspaces
   npm run build     # Production build of server & client
   ```
