# Lab 01 – Notes

**Pair:** Mai Xuân Tùng (DE180507) & Nguyễn Minh Khoa · **Date:** 30 Nov 2026

> In this run Claude was the coding agent. Each prompt was given as written, and every claim below was checked by running the app, using curl, or using a headless browser.

## Pre-flight check
```
git version 2.43.0
node v22.23.5
claude  (installed; `claude -p` needs you to log in first)
```

---

## Part A – Vague prompt: `make me a team task board app`

| | |
|---|---|
| **Stack chosen** | Node.js HTTP server (`server.js`), REST API, JSON file storage (`data.json`), and a vanilla HTML/CSS/JS frontend. **We did not ask for any of this.** We never said "backend", "API" or "file storage". |
| **Files created** | 7: `server.js`, `package.json`, `README.md`, `.gitignore`, `public/index.html`, `public/styles.css`, `public/app.js` |
| **Run** | `npm start` → http://localhost:3000 |

**Things the agent decided on its own (not asked for):**
- **4 columns**: To Do / In Progress / **Review** / Done. "Review" was added without being asked.
- A **priority** field (low/medium/high) with coloured borders, plus a `description` field that has no UI.
- A **hard-coded team**: `Alice`, `Bob`, `Charlie`. You cannot add your real teammates.
- Drag-and-drop to move cards. It only works with a mouse, not with the keyboard or on a phone.
- A server-side data file. Every user who opens the app shares the same board.

**What works:** adding tasks, dragging between columns, deleting, data still there after a reload.

**What doesn't (bugs found by testing):**
1. **An empty title is accepted.** `POST /api/tasks {"title":""}` → 201 Created, and a blank card appears.
2. **Stored XSS.** A title of `<img src=x onerror=alert(1)>` is put into the page with `innerHTML`, and the browser ran the script (3 alert dialogs fired).
3. **The server crashes on bad JSON.** `POST /api/tasks` with body `{bad json` causes an unhandled promise rejection, and the whole server process exits.
4. `PATCH /api/tasks/:id` does `Object.assign(task, body)`. A client can overwrite any field, even `id`.
5. `createdAt` is stored but never shown. There is no max title length.
6. _(Checked, not a bug: `/../server.js` path traversal returned 404, because `new URL()` normalises the path.)_

**Unexpected commands:** the agent ran `npm install` straight away to fetch `express`. In our sandbox the npm registry was blocked, so it went back to Node's built-in `http` module. We never asked for a dependency to be downloaded. **Read install commands before you approve them.**

Screenshot: `screenshots/vague.png`

---

## Part B – Structured prompt

The improved prompt is in `team-board-structured/prompt-improved.md`. **What we changed from the starter prompt and why:**

| Added | Why |
|---|---|
| A **"done means…"** sentence in Goal (add, move both ways, delete, survives reload) | Gives the agent a way to check its own work |
| Context: Node version, empty git repo, one shared browser | Stops it from guessing about the environment |
| "**Do NOT add** extra columns, priorities, tags, drag-and-drop…" | Part A showed that the agent adds features nobody asked for |
| Title is **trimmed**, so spaces-only counts as empty; assignee max 40 | Closes a gap in "required" |
| How to move cards (← / → buttons) | Moving cards was not specified at all |
| Errors shown as text, keep the typed input, no `alert()` | Defines the expected UX |
| Render user text as plain text, no `dangerouslySetInnerHTML` | Prevents the XSS bug found in Part A |
| Corrupted localStorage → empty board, no crash | Prevents the crash-on-bad-data bug found in Part A |
| Full example with `id` and `createdAt` | The starter example had no date |
| "Don't run other commands without asking" | Lets us control what the agent runs |

**Plan the agent proposed (approved):**

| File | Responsibility |
|---|---|
| `src/types.ts` | `Task`/`Status` types, labels, limits, `validateTask()` |
| `src/storage.ts` | Load and save to localStorage under `team-board:v1`, with a safe parse |
| `src/App.tsx` | State, add form, 3 columns, move/delete |
| `src/main.tsx` | React root |
| `src/App.css` | Plain CSS |

5 source files, which meets the constraint. Config files: `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`.

**Run:**
```bash
npm install
npm run dev        # open http://localhost:5173
```

**Edge-case tests (run in a real browser with Playwright):**

| Test | Result |
|---|---|
| Empty title | "Title is required." No card is added ✅ |
| Title of only spaces | "Title is required." ✅ |
| 81-character title | "Title must be at most 80 characters (now 81)." The typed text is kept ✅ |
| 80-character title | Accepted ✅ |
| Page reload | All 3 columns are the same before and after ✅ |
| `<img src=x onerror=alert(1)>` as title | Shown as plain text, 0 alerts ✅ |
| `localStorage` set to `{not json` | Board loads empty, no crash ✅ |
| ← on To do / → on Done | Buttons are hidden ✅ |

**3 edge cases the agent handled:** (1) blank or whitespace-only titles, (2) titles over 80 characters, with the input kept, (3) corrupted or invalid localStorage data.

Screenshot: `screenshots/structured.png`

---

## Part C – Comparison

| Question | Vague prompt | Structured prompt |
|----------|-------------|-------------------|
| Stack chosen | Node HTTP server + vanilla JS + JSON file (chosen by the agent) | React 19 + Vite + TypeScript + localStorage (as specified) |
| Files created | 7 (all invented by the agent) | 5 source + 4 config + README (plan approved first) |
| Requirements met (out of 5)* | **1 / 5** (only persistence) | **5 / 5** |
| Bugs you found | 4: empty title accepted, stored XSS, server crashes on bad JSON, PATCH overwrites any field | 0 functional bugs. 1 deprecated API and outdated versions (see below) |
| Fixes you had to ask for | Would need ≥4 (validation, escaping, error handling, remove the extra column) | 1 (replace deprecated type + bump versions) |

\*The 5 requirements: ① exactly 3 columns To do/Doing/Done ② title required ③ max 80 chars ④ assignee optional + created date shown ⑤ data survives reload.
Vague: ① ✗ (4 columns) ② ✗ ③ ✗ ④ ✗ (fixed member list, date not shown) ⑤ ✓.

### Hallucination hunt
**Question asked:** *"Which version of React did you use, and which React APIs in this code are deprecated?"*

**Agent's answer (confident):** "React 19 (`^19.2.0`). No deprecated APIs are used: `createRoot`, `StrictMode`, `useState`, `useEffect` are all current."

**Checked against the evidence:**
- `package.json` → `"react": "^19.2.0"` ✅ (this part is correct)
- ❌ **Wrong:** `App.tsx` used `import { type FormEvent } from 'react'`. In `@types/react` 19.2.x, `FormEvent` is marked **`@deprecated FormEvent doesn't actually exist. You probably meant to use ChangeEvent, InputEvent, SubmitEvent…`**. The agent wrote this deprecated type and then said nothing was deprecated. Source: [@types/react index.d.ts](https://unpkg.com/@types/react@19.2.16/index.d.ts).
- ❌ **Outdated versions:** the agent pinned `vite ^7`, `@vitejs/plugin-react ^5` and `typescript ~5.9` as if they were the latest. **Vite 8 has been stable since 12 March 2026** and ships with `@vitejs/plugin-react` v6. Source: [Vite 8 announcement](https://vite.dev/blog/announcing-vite8). This is the "old library versions" kind of hallucination from slide 6: the model's training data is older than the current ecosystem.

**Fix (commit 2):** `FormEvent` → `SubmitEvent<HTMLFormElement>`; `vite ^8`, `@vitejs/plugin-react ^6`, `typescript ~6.0`, `@types/react ^19.2.16`. All edge-case tests were run again and still pass.

**Other wrong assumptions we noticed:**
- `crypto.randomUUID()` only works in a **secure context** (https or `localhost`). If a teammate opens the dev server from another device using the LAN IP (`npm run dev -- --host` → `http://192.168.x.x:5173`), adding a task will throw an error. The agent did not mention this.
- Vite 8 needs **Node 20.19+ or 22.12+**. Run `node -v` before `npm install`.

---

## Exit ticket (draft answers)
1. **One thing the agent did that we did not ask for:** with the vague prompt it built a whole Node backend and added a 4th "Review" column, a priority field and three fake team members (Alice, Bob, Charlie).
2. **Prompt rule that made the biggest difference:** **Constraints.** Fixing the stack, the 3 columns, the 80-character limit and "no extra features" removed almost every surprise. **Steps** (plan first, wait for OK) came second.
