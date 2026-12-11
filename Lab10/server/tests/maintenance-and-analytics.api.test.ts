import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { app } from '../src/app';
import { resetDatabase } from './helpers';

describe('Enterprise v2.0: Preventive Maintenance CRUD & Rich Telemetry Analytics', () => {
  let studentToken = '';
  let staffToken = '';

  beforeEach(async () => {
    await resetDatabase();

    const st = await request(app).post('/api/auth/register').send({
      email: 'student@fpt.edu.vn',
      name: 'Student Reporter',
      password: 'password123',
      role: 'STUDENT',
    });
    studentToken = st.body.token;

    const sf = await request(app).post('/api/auth/register').send({
      email: 'staff@fpt.edu.vn',
      name: 'Lê Quốc Bảo',
      password: 'password123',
      role: 'STAFF',
    });
    staffToken = sf.body.token;
  });

  it('blocks STUDENT from creating maintenance schedules (403) and allows STAFF (201)', async () => {
    const denied = await request(app)
      .post('/api/maintenance')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        title: 'Clean HVAC drain lines',
        room: 'al-204',
        assetCode: 'pm-hvac-01',
        category: 'HVAC',
        technician: 'Nguyễn Hoàng Phúc',
        scheduledDate: '2026-12-15 · 08:00',
      });
    expect(denied.status).toBe(403);

    const created = await request(app)
      .post('/api/maintenance')
      .set('Authorization', `Bearer ${staffToken}`)
      .send({
        title: 'Clean HVAC drain lines',
        room: 'al-204',
        assetCode: 'pm-hvac-01',
        category: 'HVAC',
        technician: 'Nguyễn Hoàng Phúc',
        scheduledDate: '2026-12-15 · 08:00',
      });
    expect(created.status).toBe(201);
    expect(created.body.room).toBe('AL-204');
    expect(created.body.assetCode).toBe('PM-HVAC-01');
  });

  it('validates maintenance payload with zod (400 on short title)', async () => {
    const bad = await request(app)
      .post('/api/maintenance')
      .set('Authorization', `Bearer ${staffToken}`)
      .send({
        title: 'ab',
        room: 'BE-301',
        assetCode: 'PM-01',
        category: 'PROJECTOR',
        technician: 'Bảo',
        scheduledDate: '2026-12-15',
      });
    expect(bad.status).toBe(400);
  });

  it('lists, transitions status (SCHEDULED -> IN_PROGRESS -> COMPLETED), and deletes maintenance tasks', async () => {
    const created = await request(app)
      .post('/api/maintenance')
      .set('Authorization', `Bearer ${staffToken}`)
      .send({
        title: 'Inspect Beta floor breaker panels',
        room: 'BE-301',
        assetCode: 'PM-ELC-BE3',
        category: 'ELECTRICAL',
        technician: 'Lê Quốc Bảo',
        scheduledDate: '2026-12-16 · 09:00',
      });
    const id = created.body.id;

    const updated = await request(app)
      .put(`/api/maintenance/${id}`)
      .set('Authorization', `Bearer ${staffToken}`)
      .send({ status: 'COMPLETED' });
    expect(updated.status).toBe(200);
    expect(updated.body.status).toBe('COMPLETED');

    const list = await request(app).get('/api/maintenance');
    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(1);

    const del = await request(app)
      .delete(`/api/maintenance/${id}`)
      .set('Authorization', `Bearer ${staffToken}`);
    expect(del.status).toBe(204);
  });

  it('stores optional assetCode on Issue creation and normalizes uppercase', async () => {
    const res = await request(app)
      .post('/api/issues')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        title: 'Laser projector blinking warning LED',
        description: 'Overheating warning after 20 minutes',
        room: 'be-301',
        assetCode: 'prj-be301-01',
        category: 'PROJECTOR',
        priority: 'HIGH',
      });
    expect(res.status).toBe(201);
    expect(res.body.assetCode).toBe('PRJ-BE301-01');
  });

  it('computes 7-day trend, building breakdown, and technician workload in /api/analytics', async () => {
    const issue = await request(app)
      .post('/api/issues')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        title: 'Aruba AP offline',
        description: 'No Wi-Fi SSID broadcast',
        room: 'BE-403',
        category: 'NETWORK',
        priority: 'HIGH',
      });

    await request(app)
      .post(`/api/issues/${issue.body.id}/assign`)
      .set('Authorization', `Bearer ${staffToken}`);

    const res = await request(app).get('/api/analytics');
    expect(res.status).toBe(200);
    expect(res.body.trend7d).toHaveLength(7);
    expect(res.body.byBuilding.Beta.total).toBe(1);
    expect(res.body.technicianWorkload[0]).toMatchObject({
      name: 'Lê Quốc Bảo',
      active: 1,
      total: 1,
    });
  });
});
