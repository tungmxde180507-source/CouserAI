import { Router, type Request, type Response } from 'express';
import {
  requireAuth,
  type AuthenticatedRequest,
} from '../middleware/auth-middleware';
import { loginRateLimiter } from '../middleware/security-middleware';
import { loginSchema, registerSchema } from '../schemas/auth-schema';
import { getCurrentUser, loginUser, registerUser } from '../services/auth-service';
import { ServiceError } from '../services/issue-service';

export const authRouter = Router();

function handleAuthError(res: Response, err: unknown) {
  if (err instanceof ServiceError) {
    res.status(err.status).json({ error: err.message });
    return;
  }
  res.status(500).json({ error: 'Internal server error' });
}

authRouter.post('/register', async (req: Request, res: Response) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid input' });
      return;
    }
    const result = await registerUser(parsed.data);
    res.status(201).json(result);
  } catch (err) {
    handleAuthError(res, err);
  }
});

authRouter.post('/login', loginRateLimiter, async (req: Request, res: Response) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid input' });
      return;
    }
    const result = await loginUser(parsed.data);
    res.json(result);
  } catch (err) {
    handleAuthError(res, err);
  }
});

authRouter.get('/me', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = await getCurrentUser(req.user!.id);
    res.json({ user });
  } catch (err) {
    handleAuthError(res, err);
  }
});
