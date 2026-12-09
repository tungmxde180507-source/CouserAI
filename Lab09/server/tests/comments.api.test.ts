import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { app } from '../src/app';
import { resetDatabase } from './helpers';

describe('US-04 Issue Comments API (TDD Acceptance Suite)', () => {
  let ownerToken = '';
  let otherStudentToken = '';
  let issueId = 0;

  beforeEach(async () => {
    await resetDatabase();

    const ownerRes = await request(app).post('/api/auth/register').send({
      email: 'owner@fpt.edu.vn',
      name: 'Owner Student',
      password: 'password123',
      role: 'STUDENT',
    });
    ownerToken = ownerRes.body.token;

    const otherRes = await request(app).post('/api/auth/register').send({
      email: 'other@fpt.edu.vn',
      name: 'Other Student',
      password: 'password123',
      role: 'STUDENT',
    });
    otherStudentToken = otherRes.body.token;

    const issueRes = await request(app)
      .post('/api/issues')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        title: 'Air conditioner leaking water',
        description: 'Dropping onto front row desks',
        room: 'BE-301',
        category: 'HVAC',
        priority: 'HIGH',
      });
    issueId = issueRes.body.id;
  });

  it('returns 400 when comment content is empty or whitespace', async () => {
    const res = await request(app)
      .post(`/api/issues/${issueId}/comments`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ content: '   ' });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/comment|content/i);
  });

  it('returns 401 when posting a comment without authentication', async () => {
    const res = await request(app)
      .post(`/api/issues/${issueId}/comments`)
      .send({ content: 'Technician checked breaker' });

    expect(res.status).toBe(401);
    expect(res.body.error).toMatch(/authentication/i);
  });

  it('returns 404 when posting a comment to a non-existent issue', async () => {
    const res = await request(app)
      .post('/api/issues/99999/comments')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ content: 'Any update?' });

    expect(res.status).toBe(404);
    expect(res.body.error).toMatch(/issue not found/i);
  });

  it('creates a comment and lists comments chronologically for the issue', async () => {
    const createRes = await request(app)
      .post(`/api/issues/${issueId}/comments`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ content: 'Technician scheduled for 14:00 today' });

    expect(createRes.status).toBe(201);
    expect(createRes.body).toMatchObject({
      id: expect.any(Number),
      content: 'Technician scheduled for 14:00 today',
      issueId,
      author: {
        email: 'owner@fpt.edu.vn',
        name: 'Owner Student',
      },
    });

    const listRes = await request(app).get(`/api/issues/${issueId}/comments`);
    expect(listRes.status).toBe(200);
    expect(listRes.body).toHaveLength(1);
    expect(listRes.body[0].content).toBe('Technician scheduled for 14:00 today');
  });

  it('enforces owner-only edit (403 for non-author, 200 for author)', async () => {
    const created = await request(app)
      .post(`/api/issues/${issueId}/comments`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ content: 'Initial ETA 15:00' });
    const commentId = created.body.id;

    const forbiddenRes = await request(app)
      .put(`/api/comments/${commentId}`)
      .set('Authorization', `Bearer ${otherStudentToken}`)
      .send({ content: 'Tampered ETA' });
    expect(forbiddenRes.status).toBe(403);

    const allowedRes = await request(app)
      .put(`/api/comments/${commentId}`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ content: 'Updated ETA 16:30' });
    expect(allowedRes.status).toBe(200);
    expect(allowedRes.body.content).toBe('Updated ETA 16:30');
  });

  it('enforces owner-only delete (403 for non-author, 204 for author)', async () => {
    const created = await request(app)
      .post(`/api/issues/${issueId}/comments`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ content: 'Duplicate note' });
    const commentId = created.body.id;

    const forbiddenDel = await request(app)
      .delete(`/api/comments/${commentId}`)
      .set('Authorization', `Bearer ${otherStudentToken}`);
    expect(forbiddenDel.status).toBe(403);

    const allowedDel = await request(app)
      .delete(`/api/comments/${commentId}`)
      .set('Authorization', `Bearer ${ownerToken}`);
    expect(allowedDel.status).toBe(204);

    const listRes = await request(app).get(`/api/issues/${issueId}/comments`);
    expect(listRes.body).toHaveLength(0);
  });
});
