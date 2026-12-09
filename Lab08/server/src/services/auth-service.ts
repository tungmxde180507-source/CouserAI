import crypto from 'node:crypto';
import { hashPassword, signToken, verifyPassword } from '../lib/auth';
import { prisma } from '../lib/prisma';
import type { LoginInput, RegisterInput } from '../schemas/auth-schema';
import { ServiceError } from './issue-service';

function verifyStaffInvite(provided?: string): boolean {
  const requiredCode = process.env.STAFF_INVITE_CODE;
  if (!requiredCode) {
    return true;
  }
  if (!provided) {
    return false;
  }
  const a = Buffer.from(provided);
  const b = Buffer.from(requiredCode);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export async function registerUser(input: RegisterInput) {
  if (input.role === 'STAFF' && !verifyStaffInvite(input.staffInviteCode)) {
    throw new ServiceError(
      403,
      'Forbidden: valid staff invite code is required to register as STAFF',
    );
  }

  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) {
    throw new ServiceError(409, 'Email is already registered');
  }

  const user = await prisma.user.create({
    data: {
      email: input.email,
      name: input.name,
      passwordHash: hashPassword(input.password),
      role: input.role,
    },
  });

  const publicUser = {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role as 'STUDENT' | 'STAFF',
  };

  return {
    user: publicUser,
    token: signToken(publicUser),
  };
}

export async function loginUser(input: LoginInput) {
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  if (!user || !verifyPassword(input.password, user.passwordHash)) {
    throw new ServiceError(401, 'Invalid email or password');
  }

  const publicUser = {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role as 'STUDENT' | 'STAFF',
  };

  return {
    user: publicUser,
    token: signToken(publicUser),
  };
}

export async function getCurrentUser(userId: number) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, name: true, role: true },
  });
  if (!user) {
    throw new ServiceError(401, 'Account no longer exists');
  }
  return user;
}
