import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';

export interface StructuredLogEntry {
  level: 30 | 40 | 50;
  time: string;
  requestId: string;
  method: string;
  path: string;
  status: number;
  durationMs: number;
}

const recentLogs: StructuredLogEntry[] = [];
const MAX_RECENT_LOGS = 60;

export function getRecentStructuredLogs(): StructuredLogEntry[] {
  return [...recentLogs];
}

export function clearRecentStructuredLogs() {
  recentLogs.length = 0;
}

export interface RequestWithId extends Request {
  requestId?: string;
}

export function structuredLoggerMiddleware(
  req: RequestWithId,
  res: Response,
  next: NextFunction,
) {
  const requestId =
    (typeof req.headers['x-request-id'] === 'string' && req.headers['x-request-id']) ||
    crypto.randomUUID();
  req.requestId = requestId;
  res.setHeader('X-Request-Id', requestId);

  const startNs = process.hrtime.bigint();

  res.on('finish', () => {
    const durationMs = Number((process.hrtime.bigint() - startNs) / 1000000n);
    const level: 30 | 40 | 50 =
      res.statusCode >= 500 ? 50 : res.statusCode >= 400 ? 40 : 30;

    const entry: StructuredLogEntry = {
      level,
      time: new Date().toISOString(),
      requestId,
      method: req.method,
      path: req.originalUrl || req.url,
      status: res.statusCode,
      durationMs,
    };

    recentLogs.unshift(entry);
    if (recentLogs.length > MAX_RECENT_LOGS) {
      recentLogs.pop();
    }

    if (!process.env.VITEST) {
      process.stdout.write(`${JSON.stringify(entry)}\n`);
    }
  });

  next();
}
