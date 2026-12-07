import { Router, type Request, type Response } from 'express';
import {
  requireAuth,
  type AuthenticatedRequest,
} from '../middleware/auth-middleware';
import { commentBodySchema } from '../schemas/comment-schema';
import {
  createComment,
  deleteComment,
  listCommentsForIssue,
  updateComment,
} from '../services/comment-service';
import { ServiceError } from '../services/issue-service';

export const issueCommentsRouter = Router({ mergeParams: true });
export const commentRouter = Router();

function parsePositiveId(raw: string, label: string): number {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ServiceError(400, `Invalid ${label} ID`);
  }
  return id;
}

function handleCommentError(res: Response, err: unknown) {
  if (err instanceof ServiceError) {
    res.status(err.status).json({ error: err.message });
    return;
  }
  res.status(500).json({ error: 'Internal server error' });
}

issueCommentsRouter.get('/', async (req: Request, res: Response) => {
  try {
    const issueId = parsePositiveId(String(req.params.issueId), 'issue');
    const comments = await listCommentsForIssue(issueId);
    res.json(comments);
  } catch (err) {
    handleCommentError(res, err);
  }
});

issueCommentsRouter.post(
  '/',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const issueId = parsePositiveId(String(req.params.issueId), 'issue');
      const parsed = commentBodySchema.safeParse(req.body);
      if (!parsed.success) {
        res
          .status(400)
          .json({ error: parsed.error.issues[0]?.message ?? 'Invalid comment input' });
        return;
      }
      const created = await createComment(issueId, parsed.data, req.user!.id);
      res.status(201).json(created);
    } catch (err) {
      handleCommentError(res, err);
    }
  },
);

commentRouter.put('/:id', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const commentId = parsePositiveId(String(req.params.id), 'comment');
    const parsed = commentBodySchema.safeParse(req.body);
    if (!parsed.success) {
      res
        .status(400)
        .json({ error: parsed.error.issues[0]?.message ?? 'Invalid comment input' });
      return;
    }
    const updated = await updateComment(commentId, parsed.data, req.user!);
    res.json(updated);
  } catch (err) {
    handleCommentError(res, err);
  }
});

commentRouter.delete(
  '/:id',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const commentId = parsePositiveId(String(req.params.id), 'comment');
      await deleteComment(commentId, req.user!);
      res.status(204).send();
    } catch (err) {
      handleCommentError(res, err);
    }
  },
);
