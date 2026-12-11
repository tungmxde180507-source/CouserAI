import { prisma } from '../src/lib/prisma';

export async function resetDatabase() {
  await prisma.auditLog.deleteMany();
  await prisma.maintenanceTask.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.issue.deleteMany();
  await prisma.room.deleteMany();
  await prisma.user.deleteMany();
}
