import { Router, type Request, type Response } from 'express';
import {
  requireAuth,
  type AuthenticatedRequest,
} from '../middleware/auth-middleware';
import {
  createIssueSchema,
  listIssuesQuerySchema,
  updateIssueSchema,
} from '../schemas/issue-schema';
import {
  assignIssueToSelf,
  createIssue,
  deleteIssue,
  getIssueById,
  listIssues,
  ServiceError,
  updateIssue,
  upvoteIssue,
} from '../services/issue-service';

export const issueRouter = Router();

function parseId(raw: string): number {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ServiceError(400, 'Invalid issue ID');
  }
  return id;
}

function handleRouteError(res: Response, err: unknown) {
  if (err instanceof ServiceError) {
    res.status(err.status).json({ error: err.message });
    return;
  }
  res.status(500).json({ error: 'Internal server error' });
}

issueRouter.get('/', async (req: Request, res: Response) => {
  try {
    const rawQuery = {
      q: typeof req.query.q === 'string' && req.query.q ? req.query.q : undefined,
      room: typeof req.query.room === 'string' && req.query.room ? req.query.room : undefined,
      category:
        typeof req.query.category === 'string' && req.query.category
          ? req.query.category
          : undefined,
      status:
        typeof req.query.status === 'string' && req.query.status
          ? req.query.status
          : undefined,
    };

    const parsed = listIssuesQuerySchema.safeParse(rawQuery);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid query filters' });
      return;
    }

    const issues = await listIssues(parsed.data);
    res.json(issues);
  } catch (err) {
    handleRouteError(res, err);
  }
});

issueRouter.get('/:id', async (req: Request, res: Response) => {
  try {
    const id = parseId(String(req.params.id));
    const issue = await getIssueById(id);
    res.json(issue);
  } catch (err) {
    handleRouteError(res, err);
  }
});

issueRouter.post('/', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const parsed = createIssueSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid input' });
      return;
    }
    const created = await createIssue(parsed.data, req.user!);
    res.status(201).json(created);
  } catch (err) {
    handleRouteError(res, err);
  }
});

issueRouter.post('/:id/upvote', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = parseId(String(req.params.id));
    const updated = await upvoteIssue(id);
    res.json(updated);
  } catch (err) {
    handleRouteError(res, err);
  }
});

issueRouter.post('/:id/assign', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = parseId(String(req.params.id));
    const updated = await assignIssueToSelf(id, req.user!);
    res.json(updated);
  } catch (err) {
    handleRouteError(res, err);
  }
});

issueRouter.put('/:id', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = parseId(String(req.params.id));
    const parsed = updateIssueSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid input' });
      return;
    }
    const updated = await updateIssue(id, parsed.data, req.user!);
    res.json(updated);
  } catch (err) {
    handleRouteError(res, err);
  }
});

issueRouter.delete('/:id', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = parseId(String(req.params.id));
    await deleteIssue(id, req.user!);
    res.status(204).send();
  } catch (err) {
    handleRouteError(res, err);
  }
});
