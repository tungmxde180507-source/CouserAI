import { prisma } from '../lib/prisma';
import type { CreateIssueInput, UpdateIssueInput } from '../schemas/issue-schema';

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

export async function listIssues() {
  return prisma.issue.findMany({
    include: issueInclude,
    orderBy: { createdAt: 'desc' },
  });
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

export async function createIssue(input: CreateIssueInput, reporterId?: number) {
  return prisma.issue.create({
    data: {
      title: input.title,
      description: input.description,
      room: input.room.toUpperCase(),
      category: input.category,
      priority: input.priority,
      status: 'OPEN',
      reporterId: reporterId ?? null,
    },
    include: issueInclude,
  });
}

export async function updateIssue(id: number, input: UpdateIssueInput) {
  await getIssueById(id);
  return prisma.issue.update({
    where: { id },
    data: {
      ...input,
      ...(input.room ? { room: input.room.toUpperCase() } : {}),
    },
    include: issueInclude,
  });
}

export async function deleteIssue(id: number) {
  await getIssueById(id);
  await prisma.issue.delete({ where: { id } });
}
