import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { app } from '../src/app';
import { resetDatabase } from './helpers';

describe('US-05 Smart AI Triage, Duplicate Detection, Rooms CRUD & Analytics', () => {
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
      name: 'Technician Staff',
      password: 'password123',
      role: 'STAFF',
    });
    staffToken = sf.body.token;
  });

  it('classifies HVAC water leak as HIGH priority (4h SLA) and detects active room duplicates', async () => {
    await request(app)
      .post('/api/issues')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        title: 'Air conditioner dripping water',
        description: 'Front AC unit leaking onto desk',
        room: 'BE-301',
        category: 'HVAC',
        priority: 'HIGH',
      });

    const res = await request(app).post('/api/triage/suggest').send({
      title: 'Máy lạnh rò nước',
      description: 'Điều hòa chảy nước ở dãy bàn đầu',
      room: 'be-301',
    });

    expect(res.status).toBe(200);
    expect(res.body.suggestedCategory).toBe('HVAC');
    expect(res.body.suggestedPriority).toBe('HIGH');
    expect(res.body.slaHours).toBe(4);
    expect(res.body.checklist.length).toBeGreaterThanOrEqual(2);
    expect(res.body.potentialDuplicates).toHaveLength(1);
    expect(res.body.potentialDuplicates[0].room).toBe('BE-301');
  });

  it('returns 400 when triage description is shorter than 3 characters', async () => {
    const res = await request(app).post('/api/triage/suggest').send({
      description: 'ok',
    });
    expect(res.status).toBe(400);
  });

  it('enforces STAFF-only access on POST /api/rooms (403 for STUDENT, 201 for STAFF, 409 on duplicate)', async () => {
    const forbidden = await request(app)
      .post('/api/rooms')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        code: 'BE-301',
        building: 'Beta',
        floor: 3,
        capacity: 40,
        equipment: 'Projector + 2 AC',
      });
    expect(forbidden.status).toBe(403);

    const created = await request(app)
      .post('/api/rooms')
      .set('Authorization', `Bearer ${staffToken}`)
      .send({
        code: 'be-301',
        building: 'Beta',
        floor: 3,
        capacity: 40,
        equipment: 'Projector + 2 AC',
      });
    expect(created.status).toBe(201);
    expect(created.body.code).toBe('BE-301');

    const duplicate = await request(app)
      .post('/api/rooms')
      .set('Authorization', `Bearer ${staffToken}`)
      .send({
        code: 'BE-301',
        building: 'Beta',
        floor: 3,
        capacity: 40,
        equipment: 'Projector + 2 AC',
      });
    expect(duplicate.status).toBe(409);
  });

  it('supports upvoting an issue and STAFF claiming assignment with audit trail', async () => {
    const issueRes = await request(app)
      .post('/api/issues')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        title: 'Projector HDMI dead',
        description: 'No signal on wall plate',
        room: 'AL-204',
        category: 'PROJECTOR',
        priority: 'HIGH',
      });
    const issueId = issueRes.body.id;

    const upvoted = await request(app)
      .post(`/api/issues/${issueId}/upvote`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(upvoted.status).toBe(200);
    expect(upvoted.body.upvotes).toBe(1);

    const studentAssign = await request(app)
      .post(`/api/issues/${issueId}/assign`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(studentAssign.status).toBe(403);

    const staffAssign = await request(app)
      .post(`/api/issues/${issueId}/assign`)
      .set('Authorization', `Bearer ${staffToken}`);
    expect(staffAssign.status).toBe(200);
    expect(staffAssign.body.status).toBe('IN_PROGRESS');
    expect(staffAssign.body.assignee.email).toBe('staff@fpt.edu.vn');

    const analytics = await request(app).get('/api/analytics');
    expect(analytics.status).toBe(200);
    expect(analytics.body.totals.issues).toBe(1);
    expect(analytics.body.recentAuditLogs.length).toBeGreaterThanOrEqual(2);
  });
});
