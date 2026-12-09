import { Router, type Request, type Response } from 'express';
import {
  requireAuth,
  type AuthenticatedRequest,
} from '../middleware/auth-middleware';
import { createRoomSchema, updateRoomSchema } from '../schemas/room-schema';
import { ServiceError } from '../services/issue-service';
import { createRoom, deleteRoom, listRooms, updateRoom } from '../services/room-service';

export const roomRouter = Router();

function parseRoomId(raw: string): number {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ServiceError(400, 'Invalid room ID');
  }
  return id;
}

function handleError(res: Response, err: unknown) {
  if (err instanceof ServiceError) {
    res.status(err.status).json({ error: err.message });
    return;
  }
  res.status(500).json({ error: 'Internal server error' });
}

roomRouter.get('/', async (_req: Request, res: Response) => {
  try {
    const rooms = await listRooms();
    res.json(rooms);
  } catch (err) {
    handleError(res, err);
  }
});

roomRouter.post('/', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const parsed = createRoomSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid room input' });
      return;
    }
    const created = await createRoom(parsed.data, req.user!);
    res.status(201).json(created);
  } catch (err) {
    handleError(res, err);
  }
});

roomRouter.put('/:id', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = parseRoomId(String(req.params.id));
    const parsed = updateRoomSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid room update' });
      return;
    }
    const updated = await updateRoom(id, parsed.data, req.user!);
    res.json(updated);
  } catch (err) {
    handleError(res, err);
  }
});

roomRouter.delete('/:id', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = parseRoomId(String(req.params.id));
    await deleteRoom(id, req.user!);
    res.status(204).send();
  } catch (err) {
    handleError(res, err);
  }
});
