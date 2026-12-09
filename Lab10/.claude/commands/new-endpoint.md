---
description: Scaffold a new CampusFix REST resource (zod schema + Prisma service + Express router + Supertest API suite) following CLAUDE.md
argument-hint: <resource-name>
---
Read `docs/PRD.md`, `CLAUDE.md`, and `server/prisma/schema.prisma`.

Before editing any file, propose a concise plan for resource `$ARGUMENTS`:
1. `server/src/schemas/$ARGUMENTS-schema.ts` – strict `zod` schemas for body & query params.
2. `server/src/services/$ARGUMENTS-service.ts` – pure Prisma business logic with server-side RBAC/ownership checks (`ServiceError(403, ...)`), zero Express `req`/`res` objects.
3. `server/src/routes/$ARGUMENTS-routes.ts` – Express router returning `{ "error": "<message>" }` on validation or service errors.
4. `server/tests/$ARGUMENTS.api.test.ts` – Supertest failing tests FIRST covering `201/200`, `400` invalid input, `401` unauthenticated, and `403` unauthorized user.

Wait for human approval of the plan, then follow strict Red → Green TDD.
