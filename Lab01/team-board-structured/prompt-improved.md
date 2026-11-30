# Improved structured prompt (Part B)

Goal: Build a "Team Board" web app to track a small team's tasks. When done, a user can
add a task, move it between To do → Doing → Done (and back), delete it, and still see
everything after reloading the page.

Context: This is a learning exercise for a university course. Users are 4–5 students
sharing one browser on a demo laptop. No login, no backend, no deployment yet.
Node 20+ is installed. The folder is an empty git repo.

Constraints:
- React + Vite + TypeScript (strict mode), no backend yet. Store data in localStorage
  under ONE key: "team-board:v1".
- Exactly three columns: To do, Doing, Done. Do NOT add extra columns, priorities,
  tags, drag-and-drop or any feature not listed here.
- Each task has: id (crypto.randomUUID), title (required, max 80 chars, trimmed –
  a title of only spaces counts as empty), assignee (optional, max 40 chars),
  status ("todo" | "doing" | "done"), createdAt (ISO string, shown as a local date).
- Moving: each card has "←" / "→" buttons (hidden where not possible) and a Delete button.
- Validation errors are shown as text under the form (no alert()). Keep the typed text.
- Render user text as plain text only (no dangerouslySetInnerHTML).
- If localStorage contains invalid JSON, start with an empty board instead of crashing.
- At most 5 source files in src/. No UI library; use plain CSS. Only dependencies:
  react, react-dom, vite, @vitejs/plugin-react, typescript, @types/react, @types/react-dom.

Example of a task:
{ "id": "3f2a…", "title": "Write PRD draft", "assignee": "Lan", "status": "todo",
  "createdAt": "2026-11-30T09:00:00.000Z" }

Steps:
1. First show me a short plan (files + responsibilities). Wait for my OK.
2. Then create the project and implement it. Do not run any command other than
   npm install / npm run dev / npm run build without asking.
3. Tell me the exact commands to run it.
4. List 3 edge cases you handled and how I can test each one by hand.
