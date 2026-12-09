import { Router, type Request, type Response } from 'express';
import { triageSuggestSchema } from '../schemas/triage-schema';
import { suggestIssueTriage } from '../services/triage-service';

export const triageRouter = Router();

triageRouter.post('/suggest', async (req: Request, res: Response) => {
  try {
    const parsed = triageSuggestSchema.safeParse(req.body);
    if (!parsed.success) {
      res
        .status(400)
        .json({ error: parsed.error.issues[0]?.message ?? 'Invalid triage payload' });
      return;
    }
    const suggestion = await suggestIssueTriage(parsed.data);
    res.json(suggestion);
  } catch {
    res.status(500).json({ error: 'Unable to run smart triage' });
  }
});
