import { prisma } from '../src/lib/prisma';

export async function resetDatabase() {
  await prisma.comment.deleteMany();
  await prisma.issue.deleteMany();
  await prisma.user.deleteMany();
}
