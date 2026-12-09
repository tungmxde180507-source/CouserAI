import type { TokenPayload } from '../lib/auth';
import { prisma } from '../lib/prisma';
import type { CreateRoomInput, UpdateRoomInput } from '../schemas/room-schema';
import { ServiceError } from './issue-service';

function assertStaff(actor: Pick<TokenPayload, 'role'>) {
  if (actor.role !== 'STAFF') {
    throw new ServiceError(403, 'Forbidden: only facility staff can manage campus rooms');
  }
}

export async function listRooms() {
  const rooms = await prisma.room.findMany({
    orderBy: [{ building: 'asc' }, { code: 'asc' }],
  });
  const openCounts = await prisma.issue.groupBy({
    by: ['room'],
    where: { status: { not: 'RESOLVED' } },
    _count: { _all: true },
  });
  const countMap = new Map(openCounts.map((r) => [r.room.toUpperCase(), r._count._all]));
  return rooms.map((room) => ({
    ...room,
    activeIssues: countMap.get(room.code.toUpperCase()) ?? 0,
  }));
}

export async function createRoom(
  input: CreateRoomInput,
  actor: Pick<TokenPayload, 'name' | 'role'>,
) {
  assertStaff(actor);
  const existing = await prisma.room.findUnique({ where: { code: input.code } });
  if (existing) {
    throw new ServiceError(409, `Room ${input.code} already exists`);
  }
  const created = await prisma.room.create({ data: input });
  await prisma.auditLog.create({
    data: {
      action: 'ROOM_CREATED',
      entityType: 'Room',
      entityId: created.id,
      actorName: actor.name,
      details: `Registered room ${created.code} (${created.building} F${created.floor})`,
    },
  });
  return created;
}

export async function updateRoom(
  id: number,
  input: UpdateRoomInput,
  actor: Pick<TokenPayload, 'name' | 'role'>,
) {
  assertStaff(actor);
  const room = await prisma.room.findUnique({ where: { id } });
  if (!room) {
    throw new ServiceError(404, 'Room not found');
  }
  const updated = await prisma.room.update({
    where: { id },
    data: input,
  });
  await prisma.auditLog.create({
    data: {
      action: 'ROOM_UPDATED',
      entityType: 'Room',
      entityId: updated.id,
      actorName: actor.name,
      details: `Updated room ${updated.code} (${updated.status})`,
    },
  });
  return updated;
}

export async function deleteRoom(
  id: number,
  actor: Pick<TokenPayload, 'name' | 'role'>,
) {
  assertStaff(actor);
  const room = await prisma.room.findUnique({ where: { id } });
  if (!room) {
    throw new ServiceError(404, 'Room not found');
  }
  await prisma.room.delete({ where: { id } });
}
