import { hashPassword, signToken, verifyPassword } from '../lib/auth';
import { prisma } from '../lib/prisma';
import type { LoginInput, RegisterInput } from '../schemas/auth-schema';
import { ServiceError } from './issue-service';

export async function registerUser(input: RegisterInput) {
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
