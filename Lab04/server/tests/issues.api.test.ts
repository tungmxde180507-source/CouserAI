import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { app } from '../src/app';
import { resetDatabase } from './helpers';

describe('API: /api/auth and /api/issues (CRUD, Filters & RBAC)', () => {
  let studentAToken = '';
  let studentBToken = '';
  let staffToken = '';

  beforeEach(async () => {
    await resetDatabase();

    const a = await request(app).post('/api/auth/register').send({
      email: 'StudentA@fpt.edu.vn',
      name: 'Student A',
      password: 'password123',
      role: 'STUDENT',
    });
    studentAToken = a.body.token;

    const b = await request(app).post('/api/auth/register').send({
      email: 'studentb@fpt.edu.vn',
      name: 'Student B',
      password: 'password123',
      role: 'STUDENT',
    });
    studentBToken = b.body.token;

    const s = await request(app).post('/api/auth/register').send({
      email: 'tech@fpt.edu.vn',
      name: 'Facility Staff',
      password: 'password123',
      role: 'STAFF',
    });
    staffToken = s.body.token;
  });

  it('normalizes email case on login and prevents duplicate registration (409)', async () => {
    const dup = await request(app).post('/api/auth/register').send({
      email: 'studenta@fpt.edu.vn',
      name: 'Duplicate',
      password: 'password123',
    });
    expect(dup.status).toBe(409);

    const login = await request(app).post('/api/auth/login').send({
      email: 'studenta@fpt.edu.vn',
      password: 'password123',
    });
    expect(login.status).toBe(200);
    expect(login.body.user.email).toBe('studenta@fpt.edu.vn');
  });

  it('returns 400 with clean JSON error when request body has malformed JSON', async () => {
    const res = await request(app)
      .post('/api/issues')
      .set('Authorization', `Bearer ${studentAToken}`)
      .set('Content-Type', 'application/json')
      .send('{bad json');

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/malformed json/i);
  });

  it('returns 400 when creating an issue with an empty title', async () => {
    const res = await request(app)
      .post('/api/issues')
      .set('Authorization', `Bearer ${studentAToken}`)
      .send({
        title: '',
        description: 'No HDMI signal',
        room: 'BE-301',
        category: 'PROJECTOR',
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/title/i);
  });

  it('returns 401 when creating an issue without bearer token', async () => {
    const res = await request(app).post('/api/issues').send({
      title: 'Broken chair',
      description: 'Backrest loose',
      room: 'AL-102',
      category: 'FURNITURE',
    });

    expect(res.status).toBe(401);
  });

  it('filters issues case-insensitively by keyword, status, and category, and rejects invalid status', async () => {
    await request(app)
      .post('/api/issues')
      .set('Authorization', `Bearer ${studentAToken}`)
      .send({
        title: 'Projector HDMI flickering',
        description: 'Happens every 2 minutes',
        room: 'be-301',
        category: 'PROJECTOR',
        priority: 'HIGH',
      });

    await request(app)
      .post('/api/issues')
      .set('Authorization', `Bearer ${studentAToken}`)
      .send({
        title: 'Wi-Fi AP offline',
        description: 'Cannot connect in rear row',
        room: 'AL-204',
        category: 'NETWORK',
        priority: 'MEDIUM',
      });

    const filtered = await request(app).get(
      '/api/issues?q=be-301&category=PROJECTOR&status=OPEN',
    );
    expect(filtered.status).toBe(200);
    expect(filtered.body).toHaveLength(1);
    expect(filtered.body[0].room).toBe('BE-301');

    const badStatus = await request(app).get('/api/issues?status=ARCHIVED');
    expect(badStatus.status).toBe(400);
    expect(badStatus.body.error).toMatch(/invalid status/i);
  });

  it('prevents Student B from deleting Student A issue (403, DB intact) while allowing Owner delete (204)', async () => {
    const created = await request(app)
      .post('/api/issues')
      .set('Authorization', `Bearer ${studentAToken}`)
      .send({
        title: 'Power strip dead',
        description: 'Row 3 left side',
        room: 'GA-401',
        category: 'ELECTRICAL',
      });
    const id = created.body.id;

    // Weak-test hunt fix: verify 403 AND verify record still exists in SQLite
    const forbidden = await request(app)
      .delete(`/api/issues/${id}`)
      .set('Authorization', `Bearer ${studentBToken}`);
    expect(forbidden.status).toBe(403);

    const stillThere = await request(app).get(`/api/issues/${id}`);
    expect(stillThere.status).toBe(200);
    expect(stillThere.body.title).toBe('Power strip dead');

    const deleted = await request(app)
      .delete(`/api/issues/${id}`)
      .set('Authorization', `Bearer ${studentAToken}`);
    expect(deleted.status).toBe(204);

    const gone = await request(app).get(`/api/issues/${id}`);
    expect(gone.status).toBe(404);
  });

  it('allows STAFF technician to transition status on any student issue', async () => {
    const created = await request(app)
      .post('/api/issues')
      .set('Authorization', `Bearer ${studentAToken}`)
      .send({
        title: 'AC remote unresponsive',
        description: 'Stuck at 18C',
        room: 'BE-205',
        category: 'HVAC',
      });

    const updated = await request(app)
      .put(`/api/issues/${created.body.id}`)
      .set('Authorization', `Bearer ${staffToken}`)
      .send({ status: 'IN_PROGRESS' });

    expect(updated.status).toBe(200);
    expect(updated.body.status).toBe('IN_PROGRESS');
  });
});
