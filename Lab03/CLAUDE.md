# CLAUDE.md

> Agent context file for **CampusFix** (`Lab03` – Session 3 Plan → Build → Verify). Keep under 150 lines, concrete, and true.

## Project
**CampusFix** – University campus facility issue tracker where students, lecturers, and technicians report, filter, and resolve classroom equipment faults. Full spec: `docs/PRD.md`.

## Tech stack
- **Frontend:** React 19 + Vite + TypeScript (`/client`), plain CSS with semantic design tokens (`tokens.css`)
- **Backend:** Node.js + Express + TypeScript (`/server`)
- **Database:** Prisma ORM (`^6.6.0`) with SQLite locally (`server/prisma/schema.prisma`)
- **Validation:** `zod` on all API inputs and query parameters
- **Auth:** Salted `crypto.scryptSync` password hashing + HMAC-SHA256 bearer tokens

## Commands
```bash
npm install                 # install root, client, and server workspaces
npm run db:generate         # generate Prisma client
npm run db:push             # sync Prisma schema to local dev.db
npm run dev                 # start server (http://localhost:3000) + client (http://localhost:5173)
npm run build               # typecheck and build server + client
npm run lint                # run TypeScript strict noEmit checks across workspaces
```

## Project structure
- `server/prisma/` – Prisma schema and SQL migrations
- `server/src/app.ts` – Express app instance
- `server/src/routes/` – Express routers (`auth-routes.ts`, `issue-routes.ts`)
- `server/src/services/` – Domain & Prisma logic (`auth-service.ts`, `issue-service.ts`)
- `server/src/schemas/` – `zod` request/query schemas
- `server/src/middleware/` – Bearer auth middleware
- `client/src/components/` – Modular React UI components (`Icons.tsx` uses strict native inline SVGs)
- `docs/` – `problem-statement.md`, `PRD.md`, and `docs/notes/` plan/review records
- `logs/` – Individual AI Engineering Logs (`logs/<member-name>.md`)

## Conventions
- TypeScript `strict: true` everywhere; avoid `any`.
- Validate every request body and query string with `zod` in the route layer.
- Return all errors consistently as `{ "error": "<human-readable message>" }` with proper HTTP status (`400`, `401`, `403`, `404`, `409`, `500`).
- **Strict Native SVG Rule:** Never install third-party icon libraries. Render all icons via native inline `<svg>` in `client/src/components/Icons.tsx`.

## Workflow rules for the agent
- For any change touching more than 1 file: **propose a plan first** and wait for approval.
- Work on small feature branches (`feat/us-XX-...`) — one user story per branch and PR.
- **Rule added in Session 3:** Enforce ownership checks (`reporterId` vs `req.user.id`, or `STAFF` role) in the server service layer—never rely on hiding UI buttons alone.
- Never read, print, or commit `.env` secrets or SQLite `.db` files.
