import { Router, type Request, type Response } from 'express';
import {
  requireAuth,
  type AuthenticatedRequest,
} from '../middleware/auth-middleware';
import {
  createMaintenanceSchema,
  updateMaintenanceSchema,
} from '../schemas/maintenance-schema';
import { ServiceError } from '../services/issue-service';
import {
  createMaintenanceTask,
  deleteMaintenanceTask,
  listMaintenanceTasks,
  updateMaintenanceTask,
} from '../services/maintenance-service';

export const maintenanceRouter = Router();

function parseTaskId(raw: string): number {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ServiceError(400, 'Invalid maintenance task ID');
  }
  return id;
}

function handleErr(res: Response, err: unknown) {
  if (err instanceof ServiceError) {
    res.status(err.status).json({ error: err.message });
    return;
  }
  res.status(500).json({ error: 'Internal server error' });
}

maintenanceRouter.get('/', async (_req: Request, res: Response) => {
  try {
    const list = await listMaintenanceTasks();
    res.json(list);
  } catch (err) {
    handleErr(res, err);
  }
});

maintenanceRouter.post('/', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const parsed = createMaintenanceSchema.safeParse(req.body);
    if (!parsed.success) {
      res
        .status(400)
        .json({ error: parsed.error.issues[0]?.message ?? 'Invalid maintenance payload' });
      return;
    }
    const created = await createMaintenanceTask(parsed.data, req.user!);
    res.status(201).json(created);
  } catch (err) {
    handleErr(res, err);
  }
});

maintenanceRouter.put('/:id', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = parseTaskId(String(req.params.id));
    const parsed = updateMaintenanceSchema.safeParse(req.body);
    if (!parsed.success) {
      res
        .status(400)
        .json({ error: parsed.error.issues[0]?.message ?? 'Invalid maintenance update' });
      return;
    }
    const updated = await updateMaintenanceTask(id, parsed.data, req.user!);
    res.json(updated);
  } catch (err) {
    handleErr(res, err);
  }
});

maintenanceRouter.delete(
  '/:id',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const id = parseTaskId(String(req.params.id));
      await deleteMaintenanceTask(id, req.user!);
      res.status(204).send();
    } catch (err) {
      handleErr(res, err);
    }
  },
);
