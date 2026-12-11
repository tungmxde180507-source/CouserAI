import cors from 'cors';
import express, { type NextFunction, type Request, type Response } from 'express';
import { prisma } from './lib/prisma';
import { requireAuth, type AuthenticatedRequest } from './middleware/auth-middleware';
import {
  getRecentStructuredLogs,
  structuredLoggerMiddleware,
  type RequestWithId,
} from './middleware/logger-middleware';
import { securityHeadersMiddleware } from './middleware/security-middleware';
import { analyticsRouter } from './routes/analytics-routes';
import { authRouter } from './routes/auth-routes';
import { commentRouter, issueCommentsRouter } from './routes/comment-routes';
import { issueRouter } from './routes/issue-routes';
import { maintenanceRouter } from './routes/maintenance-routes';
import { roomRouter } from './routes/room-routes';
import { triageRouter } from './routes/triage-routes';
import { ServiceError } from './services/issue-service';

export const app = express();

app.disable('x-powered-by');
app.use(structuredLoggerMiddleware);
app.use(securityHeadersMiddleware);

const allowedOrigin = process.env.CORS_ORIGIN || 'http://localhost:5173';
app.use(
  cors({
    origin: allowedOrigin === '*' ? true : [allowedOrigin, 'http://127.0.0.1:5173'],
    credentials: true,
  }),
);
app.use(express.json({ limit: '256kb' }));

// Lab 09 Production Health Probe (/health)
app.get('/health', async (_req: Request, res: Response) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({
      status: 'ok',
      db: 'ok',
      service: 'campusfix-server',
      version: '1.0.0',
      uptimeSeconds: Math.floor(process.uptime()),
    });
  } catch {
    res.status(503).json({
      status: 'degraded',
      db: 'unreachable',
      error: 'Database unavailable',
    });
  }
});

// Backwards-compatible API health check tested since Lab 04
app.get('/api/health', async (_req: Request, res: Response) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: 'ok', service: 'campusfix-server' });
  } catch {
    res.status(503).json({ error: 'Database unavailable' });
  }
});

// STAFF-only live structured JSON log tail for Operations & Incident Drill
app.get('/api/ops/logs', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  if (req.user?.role !== 'STAFF') {
    res.status(403).json({ error: 'Forbidden: STAFF role required to inspect server logs' });
    return;
  }
  res.json({ logs: getRecentStructuredLogs() });
});

app.use('/api/auth', authRouter);
app.use('/api/rooms', roomRouter);
app.use('/api/maintenance', maintenanceRouter);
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
    req: RequestWithId,
    res: Response,
    _next: NextFunction,
  ) => {
    if (err.type === 'entity.parse.failed' || err instanceof SyntaxError) {
      res.status(400).json({
        error: 'Malformed JSON request body',
        requestId: req.requestId,
      });
      return;
    }
    if (err instanceof ServiceError) {
      res.status(err.status).json({
        error: err.message,
        requestId: req.requestId,
      });
      return;
    }
    const status = err.status && err.status >= 400 && err.status < 500 ? err.status : 500;
    if (status >= 500 && !process.env.VITEST) {
      console.error(
        JSON.stringify({
          level: 50,
          time: new Date().toISOString(),
          requestId: req.requestId,
          msg: err.message,
          stack: err.stack,
        }),
      );
    }
    const safeMessage = status < 500 ? err.message : 'Internal server error';
    res.status(status).json({ error: safeMessage, requestId: req.requestId });
  },
);
