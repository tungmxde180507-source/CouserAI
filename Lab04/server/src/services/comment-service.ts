import type { TokenPayload } from '../lib/auth';
import { prisma } from '../lib/prisma';
import type { CommentBodyInput } from '../schemas/comment-schema';
import { getIssueById, ServiceError } from './issue-service';

const commentInclude = {
  author: {
    select: { id: true, name: true, email: true, role: true },
  },
} as const;

export async function listCommentsForIssue(issueId: number) {
  await getIssueById(issueId);
  return prisma.comment.findMany({
    where: { issueId },
    include: commentInclude,
    orderBy: { createdAt: 'asc' },
  });
}

export async function createComment(
  issueId: number,
  input: CommentBodyInput,
  authorId: number,
) {
  await getIssueById(issueId);
  return prisma.comment.create({
    data: {
      content: input.content,
      issueId,
      authorId,
    },
    include: commentInclude,
  });
}

function assertCanModifyComment(
  comment: { authorId: number },
  actor: Pick<TokenPayload, 'id' | 'role'>,
) {
  if (actor.role === 'STAFF') {
    return;
  }
  if (comment.authorId !== actor.id) {
    throw new ServiceError(403, 'Forbidden: you can only modify your own comments');
  }
}

export async function updateComment(
  commentId: number,
  input: CommentBodyInput,
  actor: Pick<TokenPayload, 'id' | 'role'>,
) {
  const existing = await prisma.comment.findUnique({ where: { id: commentId } });
  if (!existing) {
    throw new ServiceError(404, 'Comment not found');
  }
  assertCanModifyComment(existing, actor);

  return prisma.comment.update({
    where: { id: commentId },
    data: { content: input.content },
    include: commentInclude,
  });
}

export async function deleteComment(
  commentId: number,
  actor: Pick<TokenPayload, 'id' | 'role'>,
) {
  const existing = await prisma.comment.findUnique({ where: { id: commentId } });
  if (!existing) {
    throw new ServiceError(404, 'Comment not found');
  }
  assertCanModifyComment(existing, actor);

  await prisma.comment.delete({ where: { id: commentId } });
}
