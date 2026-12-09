import cors from 'cors';
import express, { type NextFunction, type Request, type Response } from 'express';
import { prisma } from './lib/prisma';
import { securityHeadersMiddleware } from './middleware/security-middleware';
import { analyticsRouter } from './routes/analytics-routes';
import { authRouter } from './routes/auth-routes';
import { commentRouter, issueCommentsRouter } from './routes/comment-routes';
import { issueRouter } from './routes/issue-routes';
import { roomRouter } from './routes/room-routes';
import { triageRouter } from './routes/triage-routes';
import { ServiceError } from './services/issue-service';

export const app = express();

app.disable('x-powered-by');
app.use(securityHeadersMiddleware);

const allowedOrigin = process.env.CORS_ORIGIN || 'http://localhost:5173';
app.use(
  cors({
    origin: allowedOrigin === '*' ? true : [allowedOrigin, 'http://127.0.0.1:5173'],
    credentials: true,
  }),
);
app.use(express.json({ limit: '256kb' }));

app.get('/api/health', async (_req: Request, res: Response) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: 'ok', service: 'campusfix-server' });
  } catch {
    res.status(503).json({ error: 'Database unavailable' });
  }
});

app.use('/api/auth', authRouter);
app.use('/api/rooms', roomRouter);
app.use('/api/triage', triageRouter);
app.use('/api/analytics', analyticsRouter);
app.use('/api/issues/:issueId/comments', issueCommentsRouter);
app.use('/api/issues', issueRouter);
app.use('/api/comments', commentRouter);

app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

app.use(
  (
    err: Error & { status?: number; type?: string },
    _req: Request,
    res: Response,
    _next: NextFunction,
  ) => {
    if (err.type === 'entity.parse.failed' || err instanceof SyntaxError) {
      res.status(400).json({ error: 'Malformed JSON request body' });
      return;
    }
    if (err instanceof ServiceError) {
      res.status(err.status).json({ error: err.message });
      return;
    }
    const status = err.status && err.status >= 400 && err.status < 500 ? err.status : 500;
    const safeMessage = status < 500 ? err.message : 'Internal server error';
    res.status(status).json({ error: safeMessage });
  },
);
