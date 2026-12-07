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
  _count: {
    select: { comments: true },
  },
} as const;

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
    orderBy: { createdAt: 'desc' },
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

export async function createIssue(input: CreateIssueInput, reporterId: number) {
  return prisma.issue.create({
    data: {
      title: input.title,
      description: input.description,
      room: input.room.toUpperCase(),
      category: input.category,
      priority: input.priority,
      status: 'OPEN',
      reporterId,
    },
    include: issueInclude,
  });
}

export async function updateIssue(
  id: number,
  input: UpdateIssueInput,
  actor: Pick<TokenPayload, 'id' | 'role'>,
) {
  const existing = await getIssueById(id);
  assertCanModifyIssue(existing, actor);

  return prisma.issue.update({
    where: { id },
    data: {
      ...input,
      ...(input.room ? { room: input.room.toUpperCase() } : {}),
    },
    include: issueInclude,
  });
}

export async function deleteIssue(
  id: number,
  actor: Pick<TokenPayload, 'id' | 'role'>,
) {
  const existing = await getIssueById(id);
  assertCanModifyIssue(existing, actor);
  await prisma.issue.delete({ where: { id } });
}
