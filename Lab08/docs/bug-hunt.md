# Session 8 Part B – Systematic Bug Hunt Report (`docs/bug-hunt.md`)

> App under test: `Lab08/bug-hunt/` (5 seeded bugs). All 5 reproduced with failing Supertest cases first (`tests/bug-hunt-regression.test.js`), isolated, fixed at the root cause, and verified green (`8/8 tests passing`).

| Bug # | Symptom | Isolate (`file:line`) | Hypothesis (before fixing) | Root Cause & Minimal Fix | Time |
|-------|---------|-----------------------|----------------------------|--------------------------|------|
| **1** | `GET /api/tasks?page=1&limit=3` never shows task #1 (`"Write PRD draft"`) | `src/app.js:26` | Offset formula uses 1-based `page` as 0-based multiplier (`1 * 3 = 3`) | `start = page * limit` skipped indices `0..2`. Fixed to `start = (rawPage - 1) * rawLimit` + positive integer validation. | 3 min |
| **2** | `?q=write` returns only 1 task instead of 2 | `src/app.js:20` | `String.prototype.includes` is case-sensitive (`"Write"` vs `"write"`) | Normalized both needle and `t.title` with `.toLowerCase()`. | 2 min |
| **3** | `?done=false` returns empty/wrong list | `src/app.js:23` | Express `req.query.done` is string `"false"`, and `Boolean("false") === true` in JS | Replaced `Boolean(req.query.done)` with explicit string check `'true'` / `'false'` (`400` otherwise). | 4 min |
| **4** | User 2 can delete User 1's task | `src/app.js:46-52` | `DELETE /api/tasks/:id` checks `req.userId` authentication (`401`) but omits ownership check (`403`) present in `PATCH` | Added `if (tasks[idx].ownerId !== req.userId) return res.status(403).json({ error: 'Forbidden' })`. | 3 min |
| **5** | Tag `urgent` on task A leaks onto newly created untagged task B | `src/store.js:2,8-10` | `Object.assign(DEFAULT_TASK, ...)` mutates the shared singleton object, and `{ ...task }` shallow-copies the same `tags` array reference | Removed mutable singleton mutation; construct fresh object `{ id: nextId++, title, ownerId, done: false, tags: Array.isArray(tags) ? [...tags] : [] }`. | 5 min |

## Case Where an AI Agent's First Guess Was Wrong (Discussion Point)
- **On Bug #5 (`tags` leaking between tasks):**
  - **Shallow first guess:** *"Replace `Object.assign(DEFAULT_TASK, ...)` with `{ ...DEFAULT_TASK, id: nextId++, title, ownerId }`."*
  - **Why that first guess STILL FAILS:** Even if you spread `{ ...DEFAULT_TASK }`, `DEFAULT_TASK.tags` is still a **nested array reference**! Pushing `task.tags.push(...tags)` still mutates `DEFAULT_TASK.tags` in place, leaking `['urgent']` to every subsequent task!
  - **Verified root-cause fix:** Allocate a brand-new `tags` array `Array.isArray(tags) ? [...tags] : []` inside `createTask()` on every call, confirmed by `Bug #5` regression test in `bug-hunt/tests/bug-hunt-regression.test.js`.
