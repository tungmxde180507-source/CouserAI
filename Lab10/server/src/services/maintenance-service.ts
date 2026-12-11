import type { TokenPayload } from '../lib/auth';
import { prisma } from '../lib/prisma';
import type {
  CreateMaintenanceInput,
  UpdateMaintenanceInput,
} from '../schemas/maintenance-schema';
import { ServiceError } from './issue-service';

function assertStaff(actor: Pick<TokenPayload, 'role'>) {
  if (actor.role !== 'STAFF') {
    throw new ServiceError(
      403,
      'Forbidden: only facility staff can modify preventive maintenance schedules',
    );
  }
}

export async function listMaintenanceTasks() {
  return prisma.maintenanceTask.findMany({
    orderBy: [{ status: 'asc' }, { scheduledDate: 'asc' }],
  });
}

export async function createMaintenanceTask(
  input: CreateMaintenanceInput,
  actor: Pick<TokenPayload, 'name' | 'role'>,
) {
  assertStaff(actor);
  const created = await prisma.maintenanceTask.create({
    data: {
      title: input.title,
      room: input.room.toUpperCase(),
      assetCode: input.assetCode.toUpperCase(),
      category: input.category,
      technician: input.technician,
      scheduledDate: input.scheduledDate,
      status: input.status,
      notes: input.notes ?? null,
    },
  });

  await prisma.auditLog.create({
    data: {
      action: 'MAINTENANCE_SCHEDULED',
      entityType: 'MaintenanceTask',
      entityId: created.id,
      actorName: actor.name,
      details: `[${created.room}] ${created.title} (${created.assetCode}) for ${created.scheduledDate}`,
    },
  });

  return created;
}

export async function updateMaintenanceTask(
  id: number,
  input: UpdateMaintenanceInput,
  actor: Pick<TokenPayload, 'name' | 'role'>,
) {
  assertStaff(actor);
  const existing = await prisma.maintenanceTask.findUnique({ where: { id } });
  if (!existing) {
    throw new ServiceError(404, 'Maintenance task not found');
  }

  const updated = await prisma.maintenanceTask.update({
    where: { id },
    data: input,
  });

  await prisma.auditLog.create({
    data: {
      action: 'MAINTENANCE_UPDATED',
      entityType: 'MaintenanceTask',
      entityId: updated.id,
      actorName: actor.name,
      details: `[${updated.room}] ${updated.assetCode} status -> ${updated.status}`,
    },
  });

  return updated;
}

export async function deleteMaintenanceTask(
  id: number,
  actor: Pick<TokenPayload, 'name' | 'role'>,
) {
  assertStaff(actor);
  const existing = await prisma.maintenanceTask.findUnique({ where: { id } });
  if (!existing) {
    throw new ServiceError(404, 'Maintenance task not found');
  }
  await prisma.maintenanceTask.delete({ where: { id } });
}
