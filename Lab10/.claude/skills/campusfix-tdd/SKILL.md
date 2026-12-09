---
name: campusfix-tdd
description: Enforces CampusFix Red-Green TDD, isolated SQLite test.db execution, and strict native inline SVG UI rules when implementing new user stories.
---
# CampusFix TDD & Quality Skill

When building or modifying any CampusFix feature:
1. **Tests First:** Write failing Supertest/Vitest assertions matching `docs/PRD.md` Given/When/Then criteria before writing route or service implementation.
2. **Database Isolation:** Never run tests against `dev.db`; `server/vitest.config.ts` isolates tests to `file:./test.db`.
3. **Service-Layer Authorization:** Every mutating operation (`update*`, `delete*`, `assign*`) must verify actor permissions in `server/src/services/`.
4. **Native Inline SVG Only:** Never add `lucide-react`, `react-icons`, or `@heroicons/react`. Add new icons as pure `<svg>` components in `client/src/components/Icons.tsx`.
