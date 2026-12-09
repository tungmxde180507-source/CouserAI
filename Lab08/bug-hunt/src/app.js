import express from 'express';
import { createTask, tasks } from './store.js';

export const app = express();
app.use(express.json());

// Fake auth for the exercise: the user id comes from the X-User-Id header
app.use((req, _res, next) => {
  req.userId = Number(req.header('x-user-id')) || null;
  next();
});

// GET /api/tasks?page=1&limit=3&q=review&done=false
app.get('/api/tasks', (req, res) => {
  const rawPage = Number(req.query.page ?? 1);
  const rawLimit = Number(req.query.limit ?? 3);
  if (!Number.isInteger(rawPage) || rawPage < 1 || !Number.isInteger(rawLimit) || rawLimit < 1) {
    return res.status(400).json({ error: 'page and limit must be positive integers' });
  }

  let result = tasks;

  // Fix Bug #2: case-insensitive search
  if (typeof req.query.q === 'string' && req.query.q.trim()) {
    const needle = req.query.q.trim().toLowerCase();
    result = result.filter((t) => t.title.toLowerCase().includes(needle));
  }

  // Fix Bug #3: query strings are strings; Boolean("false") === true!
  if (req.query.done !== undefined) {
    if (req.query.done !== 'true' && req.query.done !== 'false') {
      return res.status(400).json({ error: 'done filter must be "true" or "false"' });
    }
    const wantDone = req.query.done === 'true';
    result = result.filter((t) => t.done === wantDone);
  }

  // Fix Bug #1: 1-based pagination offset
  const start = (rawPage - 1) * rawLimit;
  res.json({ total: result.length, items: result.slice(start, start + rawLimit) });
});

app.post('/api/tasks', (req, res) => {
  if (!req.userId) return res.status(401).json({ error: 'Sign in first' });
  const { title, tags } = req.body || {};
  if (!title || !title.trim()) return res.status(400).json({ error: 'Title is required' });
  const task = createTask({ title: title.trim(), ownerId: req.userId, tags });
  res.status(201).json(task);
});

app.patch('/api/tasks/:id', (req, res) => {
  const task = tasks.find((t) => t.id === Number(req.params.id));
  if (!task) return res.status(404).json({ error: 'Not found' });
  if (task.ownerId !== req.userId) return res.status(403).json({ error: 'Forbidden' });
  if (typeof req.body.done === 'boolean') task.done = req.body.done;
  res.json(task);
});

app.delete('/api/tasks/:id', (req, res) => {
  if (!req.userId) return res.status(401).json({ error: 'Sign in first' });
  const idx = tasks.findIndex((t) => t.id === Number(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  // Fix Bug #4: enforce task ownership before deletion
  if (tasks[idx].ownerId !== req.userId) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  tasks.splice(idx, 1);
  res.status(204).end();
});
