import { describe, expect, it } from 'vitest';
import { hashPassword, signToken, verifyPassword, verifyToken } from '../src/lib/auth';
import { createIssueSchema, listIssuesQuerySchema } from '../src/schemas/issue-schema';
import { assertCanModifyIssue } from '../src/services/issue-service';

describe('Unit: Password hashing & HMAC bearer tokens', () => {
  it('hashes passwords with unique random salts and verifies matching password', () => {
    const h1 = hashPassword('CampusFix2026!');
    const h2 = hashPassword('CampusFix2026!');
    expect(h1).not.toBe(h2);
    expect(verifyPassword('CampusFix2026!', h1)).toBe(true);
    expect(verifyPassword('WrongPassword', h1)).toBe(false);
  });

  it('rejects tampered or expired bearer tokens', () => {
    const valid = signToken({
      id: 7,
      email: 'tung@fpt.edu.vn',
      name: 'Mai Xuân Tùng',
      role: 'STUDENT',
    });
    expect(verifyToken(valid)).toMatchObject({ id: 7, email: 'tung@fpt.edu.vn' });

    const tampered = `${valid.slice(0, -3)}xyz`;
    expect(verifyToken(tampered)).toBeNull();

    const expired = signToken(
      { id: 7, email: 'tung@fpt.edu.vn', name: 'Mai Xuân Tùng', role: 'STUDENT' },
      -10,
    );
    expect(verifyToken(expired)).toBeNull();
  });
});

describe('Unit: Zod schemas & RBAC ownership guard', () => {
  it('trims title/room and rejects whitespace-only title or 1-char room', () => {
    expect(
      createIssueSchema.safeParse({
        title: '   ',
        description: 'Broken lamp',
        room: 'BE-301',
        category: 'ELECTRICAL',
      }).success,
    ).toBe(false);

    expect(
      createIssueSchema.safeParse({
        title: 'Broken outlet',
        description: 'Sparks near podium',
        room: 'B',
        category: 'ELECTRICAL',
      }).success,
    ).toBe(false);
  });

  it('rejects unknown status enum values in query filters', () => {
    const parsed = listIssuesQuerySchema.safeParse({ status: 'ARCHIVED' });
    expect(parsed.success).toBe(false);
  });

  it('allows owner or STAFF to modify issue and throws 403 for other students', () => {
    expect(() =>
      assertCanModifyIssue({ reporterId: 10 }, { id: 10, role: 'STUDENT' }),
    ).not.toThrow();
    expect(() =>
      assertCanModifyIssue({ reporterId: 10 }, { id: 99, role: 'STAFF' }),
    ).not.toThrow();
    expect(() =>
      assertCanModifyIssue({ reporterId: 10 }, { id: 25, role: 'STUDENT' }),
    ).toThrow(/only modify your own issues/i);
  });
});
