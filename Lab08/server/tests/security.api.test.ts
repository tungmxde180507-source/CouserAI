import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { app } from '../src/app';
import { resetLoginRateLimiter } from '../src/middleware/security-middleware';
import { resetDatabase } from './helpers';

describe('Session 7 Security Hardening Regression Suite', () => {
  const originalInvite = process.env.STAFF_INVITE_CODE;

  beforeEach(async () => {
    await resetDatabase();
    resetLoginRateLimiter();
  });

  afterEach(() => {
    if (originalInvite === undefined) {
      delete process.env.STAFF_INVITE_CODE;
    } else {
      process.env.STAFF_INVITE_CODE = originalInvite;
    }
  });

  it('Fix #1: blocks uninvited self-registration as STAFF (403) when STAFF_INVITE_CODE is enforced', async () => {
    process.env.STAFF_INVITE_CODE = 'FPT-FACILITY-2026';

    const uninvited = await request(app).post('/api/auth/register').send({
      email: 'attacker@fpt.edu.vn',
      name: 'Escalation Attacker',
      password: 'password123',
      role: 'STAFF',
    });
    expect(uninvited.status).toBe(403);
    expect(uninvited.body.error).toMatch(/staff invite code/i);

    const invited = await request(app).post('/api/auth/register').send({
      email: 'legit.staff@fpt.edu.vn',
      name: 'Authorized Staff',
      password: 'password123',
      role: 'STAFF',
      staffInviteCode: 'FPT-FACILITY-2026',
    });
    expect(invited.status).toBe(201);
    expect(invited.body.user.role).toBe('STAFF');
  });

  it('Fix #2: throttles brute-force login attempts with HTTP 429 and Retry-After header', async () => {
    await request(app).post('/api/auth/register').send({
      email: 'victim@fpt.edu.vn',
      name: 'Victim Account',
      password: 'correct-password',
    });

    for (let i = 0; i < 8; i++) {
      const res = await request(app).post('/api/auth/login').send({
        email: 'victim@fpt.edu.vn',
        password: `wrong-${i}`,
      });
      expect(res.status).toBe(401);
    }

    const blocked = await request(app).post('/api/auth/login').send({
      email: 'victim@fpt.edu.vn',
      password: 'wrong-9',
    });
    expect(blocked.status).toBe(429);
    expect(blocked.headers['retry-after']).toBeDefined();
    expect(blocked.body.error).toMatch(/too many login attempts/i);
  });

  it('Fix #3: sets defensive HTTP security headers and hides X-Powered-By', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.headers['x-powered-by']).toBeUndefined();
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-frame-options']).toBe('DENY');
    expect(res.headers['content-security-policy']).toMatch(/default-src 'self'/);
  });
});
