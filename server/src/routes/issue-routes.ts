import { Router, type Request, type Response } from 'express';
import { createIssueSchema, updateIssueSchema } from '../schemas/issue-schema';
import {
  createIssue,
  deleteIssue,
  getIssueById,
  listIssues,
  ServiceError,
  updateIssue,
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

issueRouter.get('/', async (_req: Request, res: Response) => {
  try {
    const issues = await listIssues();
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

issueRouter.post('/', async (req: Request, res: Response) => {
  try {
    const parsed = createIssueSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid input' });
      return;
    }
    const created = await createIssue(parsed.data);
    res.status(201).json(created);
  } catch (err) {
    handleRouteError(res, err);
  }
});

issueRouter.put('/:id', async (req: Request, res: Response) => {
  try {
    const id = parseId(String(req.params.id));
    const parsed = updateIssueSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid input' });
      return;
    }
    const updated = await updateIssue(id, parsed.data);
    res.json(updated);
  } catch (err) {
    handleRouteError(res, err);
  }
});

issueRouter.delete('/:id', async (req: Request, res: Response) => {
  try {
    const id = parseId(String(req.params.id));
    await deleteIssue(id);
    res.status(204).send();
  } catch (err) {
    handleRouteError(res, err);
  }
});
