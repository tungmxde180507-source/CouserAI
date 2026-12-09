import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { app } from '../src/app';
import { validateEnv } from '../src/lib/env';
import {
  clearRecentStructuredLogs,
  getRecentStructuredLogs,
} from '../src/middleware/logger-middleware';
import { resetDatabase } from './helpers';

describe('Session 9 Production Operations: /health, Fail-Fast Env & Structured Logging', () => {
  beforeEach(async () => {
    await resetDatabase();
    clearRecentStructuredLogs();
  });

  it('GET /health returns { status: "ok", db: "ok" } and attaches X-Request-Id header', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      status: 'ok',
      db: 'ok',
      service: 'campusfix-server',
    });
    expect(res.headers['x-request-id']).toMatch(/^[0-9a-f-]{36}$/i);
  });

  it('records structured JSON log entries with method, path, status, durationMs, and requestId', async () => {
    const res = await request(app).get('/api/issues');
    expect(res.status).toBe(200);

    const logs = getRecentStructuredLogs();
    expect(logs.length).toBeGreaterThanOrEqual(1);
    expect(logs[0]).toMatchObject({
      level: 30,
      method: 'GET',
      path: '/api/issues',
      status: 200,
      requestId: res.headers['x-request-id'],
    });
    expect(typeof logs[0].durationMs).toBe('number');
  });

  it('restricts /api/ops/logs to STAFF users (403 for STUDENT, 200 for STAFF)', async () => {
    const student = await request(app).post('/api/auth/register').send({
      email: 'st@fpt.edu.vn',
      name: 'Student',
      password: 'password123',
      role: 'STUDENT',
    });
    const staff = await request(app).post('/api/auth/register').send({
      email: 'ops@fpt.edu.vn',
      name: 'Ops Staff',
      password: 'password123',
      role: 'STAFF',
    });

    const denied = await request(app)
      .get('/api/ops/logs')
      .set('Authorization', `Bearer ${student.body.token}`);
    expect(denied.status).toBe(403);

    const allowed = await request(app)
      .get('/api/ops/logs')
      .set('Authorization', `Bearer ${staff.body.token}`);
    expect(allowed.status).toBe(200);
    expect(Array.isArray(allowed.body.logs)).toBe(true);
  });

  it('validateEnv() fails fast when required secrets are missing in production', () => {
    expect(() =>
      validateEnv({
        NODE_ENV: 'production',
        DATABASE_URL: '',
        JWT_SECRET: '',
        CORS_ORIGIN: '',
      }),
    ).toThrow(/missing required production environment variable/i);

    expect(() =>
      validateEnv({
        NODE_ENV: 'production',
        DATABASE_URL: 'postgresql://user:pass@neon.tech/campusfix',
        JWT_SECRET: 'short-secret',
        CORS_ORIGIN: 'https://campusfix.vercel.app',
      }),
    ).toThrow(/at least 32 characters/i);
  });
});
