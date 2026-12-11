import type { Prisma } from '@prisma/client';
import type { TokenPayload } from '../lib/auth';
import { prisma } from '../lib/prisma';
import type {
  CreateIssueInput,
  ListIssuesQuery,
  UpdateIssueInput,
} from '../schemas/issue-schema';

export class ServiceError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

const issueInclude = {
  reporter: {
    select: { id: true, name: true, email: true, role: true },
  },
  assignee: {
    select: { id: true, name: true, email: true, role: true },
  },
  _count: {
    select: { comments: true },
  },
} as const;

function computeSlaHours(priority: string): number {
  if (priority === 'HIGH') return 4;
  if (priority === 'LOW') return 72;
  return 24;
}

export async function listIssues(filters: ListIssuesQuery = {}) {
  const where: Prisma.IssueWhereInput = {};
  if (filters.status) {
    where.status = filters.status;
  }
  if (filters.category) {
    where.category = filters.category;
  }
  if (filters.room) {
    where.room = filters.room.toUpperCase();
  }

  const rows = await prisma.issue.findMany({
    where,
    include: issueInclude,
    orderBy: [{ upvotes: 'desc' }, { createdAt: 'desc' }],
  });

  if (!filters.q) {
    return rows;
  }

  const needle = filters.q.toLowerCase();
  return rows.filter(
    (item) =>
      item.title.toLowerCase().includes(needle) ||
      item.room.toLowerCase().includes(needle) ||
      item.description.toLowerCase().includes(needle),
  );
}

export async function getIssueById(id: number) {
  const issue = await prisma.issue.findUnique({
    where: { id },
    include: issueInclude,
  });
  if (!issue) {
    throw new ServiceError(404, 'Issue not found');
  }
  return issue;
}

export function assertCanModifyIssue(
  issue: { reporterId: number | null },
  actor: Pick<TokenPayload, 'id' | 'role'>,
) {
  if (actor.role === 'STAFF') {
    return;
  }
  if (issue.reporterId !== actor.id) {
    throw new ServiceError(403, 'Forbidden: you can only modify your own issues');
  }
}

export async function createIssue(
  input: CreateIssueInput,
  actor: Pick<TokenPayload, 'id' | 'name'>,
) {
  const created = await prisma.issue.create({
    data: {
      title: input.title,
      description: input.description,
      room: input.room.toUpperCase(),
      assetCode: input.assetCode ? input.assetCode.toUpperCase() : null,
      category: input.category,
      priority: input.priority,
      slaHours: computeSlaHours(input.priority),
      aiTriageNote: input.aiTriageNote ?? null,
      status: 'OPEN',
      reporterId: actor.id,
    },
    include: issueInclude,
  });

  await prisma.auditLog.create({
    data: {
      action: 'ISSUE_CREATED',
      entityType: 'Issue',
      entityId: created.id,
      actorName: actor.name,
      details: `[${created.room}] ${created.title} (${created.category}/${created.priority}, SLA ${created.slaHours}h)`,
    },
  });

  return created;
}

export async function updateIssue(
  id: number,
  input: UpdateIssueInput,
  actor: Pick<TokenPayload, 'id' | 'name' | 'role'>,
) {
  const existing = await getIssueById(id);
  assertCanModifyIssue(existing, actor);

  if (input.assigneeId !== undefined && actor.role !== 'STAFF') {
    throw new ServiceError(403, 'Forbidden: only facility staff can assign technicians');
  }

  const updated = await prisma.issue.update({
    where: { id },
    data: {
      ...input,
      ...(input.room ? { room: input.room.toUpperCase() } : {}),
      ...(input.priority ? { slaHours: computeSlaHours(input.priority) } : {}),
    },
    include: issueInclude,
  });

  if (input.status && input.status !== existing.status) {
    await prisma.auditLog.create({
      data: {
        action: 'STATUS_CHANGED',
        entityType: 'Issue',
        entityId: updated.id,
        actorName: actor.name,
        details: `[${updated.room}] #${updated.id} transitioned ${existing.status} -> ${updated.status}`,
      },
    });
  }

  return updated;
}

export async function upvoteIssue(id: number) {
  await getIssueById(id);
  return prisma.issue.update({
    where: { id },
    data: { upvotes: { increment: 1 } },
    include: issueInclude,
  });
}

export async function assignIssueToSelf(
  id: number,
  actor: Pick<TokenPayload, 'id' | 'name' | 'role'>,
) {
  if (actor.role !== 'STAFF') {
    throw new ServiceError(403, 'Forbidden: only facility staff can claim tickets');
  }
  const existing = await getIssueById(id);
  const nextStatus = existing.status === 'OPEN' ? 'IN_PROGRESS' : existing.status;

  const updated = await prisma.issue.update({
    where: { id },
    data: {
      assigneeId: actor.id,
      status: nextStatus,
    },
    include: issueInclude,
  });

  await prisma.auditLog.create({
    data: {
      action: 'TECHNICIAN_ASSIGNED',
      entityType: 'Issue',
      entityId: updated.id,
      actorName: actor.name,
      details: `${actor.name} claimed ticket #${updated.id} in ${updated.room}`,
    },
  });

  return updated;
}

export async function deleteIssue(
  id: number,
  actor: Pick<TokenPayload, 'id' | 'name' | 'role'>,
) {
  const existing = await getIssueById(id);
  assertCanModifyIssue(existing, actor);
  await prisma.issue.delete({ where: { id } });

  await prisma.auditLog.create({
    data: {
      action: 'ISSUE_DELETED',
      entityType: 'Issue',
      entityId: id,
      actorName: actor.name,
      details: `Deleted ticket #${id} (${existing.room} - ${existing.title})`,
    },
  });
}
