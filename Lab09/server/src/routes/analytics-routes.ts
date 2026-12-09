import { Router, type Request, type Response } from 'express';
import { getAnalyticsOverview } from '../services/analytics-service';

export const analyticsRouter = Router();

analyticsRouter.get('/', async (_req: Request, res: Response) => {
  try {
    const summary = await getAnalyticsOverview();
    res.json(summary);
  } catch {
    res.status(500).json({ error: 'Unable to compute analytics' });
  }
});
