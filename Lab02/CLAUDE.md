# CLAUDE.md

> Agent context file for **CampusFix** (`Lab02` – Session 2 M1 Scaffold). Keep under 150 lines, concrete, and true.

## Project
**CampusFix** – University campus facility issue tracker where students, lecturers, and technicians report and track classroom equipment faults. Full spec: `docs/PRD.md`.

## Tech stack
- **Frontend:** React 19 + Vite + TypeScript (`/client`), plain CSS with semantic design tokens (`tokens.css`)
- **Backend:** Node.js + Express + TypeScript (`/server`)
- **Database:** Prisma ORM (`^6.6.0`) with SQLite locally (`server/prisma/schema.prisma`)
- **Validation:** `zod` on all API inputs

## Commands
```bash
npm install                 # install root, client, and server workspaces
npm run db:generate         # generate Prisma client
npm run db:migrate          # apply SQLite migrations to local dev.db
npm run db:push             # sync Prisma schema to local dev.db
npm run dev                 # start server (http://localhost:3000) + client (http://localhost:5173)
npm run build               # typecheck and build server + client
npm run lint                # run TypeScript strict noEmit checks across workspaces
```

## Project structure
- `server/prisma/` – Prisma schema and SQL migrations
- `server/src/app.ts` – Express app instance
- `server/src/index.ts` – HTTP server entrypoint (`app.listen`)
- `server/src/routes/` – Express routers (`issue-routes.ts`)
- `server/src/services/` – Domain & Prisma logic (`issue-service.ts`, no Express `req`/`res` objects)
- `server/src/schemas/` – `zod` request schemas (`issue-schema.ts`)
- `client/src/components/` – Modular React UI components (`Icons.tsx` uses strict native inline SVGs)
- `client/src/api/` – Typed `fetch` client wrapper
- `docs/` – `problem-statement.md`, `PRD.md`

## Conventions
- TypeScript `strict: true` everywhere; avoid `any`.
- Validate every request body with `zod` in the route layer.
- Return all errors consistently as `{ "error": "<message>" }` with proper HTTP status (`400`, `404`, `500`).
- **Strict Native SVG Rule:** Never install third-party icon libraries. Render all icons via native inline `<svg>` in `client/src/components/Icons.tsx`.
- Only implement what is asked. List suggestions separately.

## Workflow rules for the agent
- For any change touching more than 1 file: **propose a plan first** and wait for approval.
- Work on feature branches (`feat/...`) and merge via reviewed PRs; never commit directly to `main`.
- Never read, print, or commit `.env` secrets or SQLite `.db` files.
