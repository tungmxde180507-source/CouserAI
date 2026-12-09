import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { app } from '../src/app.js';
import { reset } from '../src/store.js';

beforeEach(() => reset());

describe('Session 8 Bug-Hunt Regression Suite (All 5 Seeded Bugs)', () => {
  it('Bug #1: page=1&limit=3 includes the very first task ("Write PRD draft")', async () => {
    const res = await request(app).get('/api/tasks?page=1&limit=3');
    expect(res.status).toBe(200);
    expect(res.body.items).toHaveLength(3);
    expect(res.body.items[0].title).toBe('Write PRD draft');
  });

  it('Bug #2: searching ?q=write matches case-insensitively ("Write PRD draft" & "write test plan")', async () => {
    const res = await request(app).get('/api/tasks?q=write&limit=10');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(2);
    expect(res.body.items.map((t) => t.title)).toEqual([
      'Write PRD draft',
      'write test plan',
    ]);
  });

  it('Bug #3: ?done=false returns unfinished tasks rather than coercing Boolean("false") to true', async () => {
    await request(app)
      .patch('/api/tasks/1')
      .set('x-user-id', '1')
      .send({ done: true });

    const unfinished = await request(app).get('/api/tasks?done=false&limit=10');
    expect(unfinished.status).toBe(200);
    expect(unfinished.body.total).toBe(6);
    expect(unfinished.body.items.every((t) => t.done === false)).toBe(true);

    const finished = await request(app).get('/api/tasks?done=true&limit=10');
    expect(finished.status).toBe(200);
    expect(finished.body.total).toBe(1);
    expect(finished.body.items[0].id).toBe(1);
  });

  it('Bug #4: prevents User 2 from deleting User 1 task (returns 403 and preserves task)', async () => {
    const forbidden = await request(app)
      .delete('/api/tasks/1')
      .set('x-user-id', '2');
    expect(forbidden.status).toBe(403);

    const list = await request(app).get('/api/tasks?page=1&limit=3');
    expect(list.body.items[0].id).toBe(1);

    const allowed = await request(app)
      .delete('/api/tasks/1')
      .set('x-user-id', '1');
    expect(allowed.status).toBe(204);
  });

  it('Bug #5: tags on one created task do NOT leak into subsequent untagged tasks', async () => {
    const first = await request(app)
      .post('/api/tasks')
      .set('x-user-id', '1')
      .send({ title: 'Fix projector', tags: ['urgent'] });
    expect(first.status).toBe(201);
    expect(first.body.tags).toEqual(['urgent']);

    const second = await request(app)
      .post('/api/tasks')
      .set('x-user-id', '2')
      .send({ title: 'Order markers' });
    expect(second.status).toBe(201);
    expect(second.body.tags).toEqual([]);
  });
});
