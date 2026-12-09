import type { NextFunction, Request, Response } from 'express';

interface AttemptBucket {
  count: number;
  resetAt: number;
}

const loginBuckets = new Map<string, AttemptBucket>();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 8;

export function resetLoginRateLimiter() {
  loginBuckets.clear();
}

export function securityHeadersMiddleware(
  _req: Request,
  res: Response,
  next: NextFunction,
) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'",
  );
  next();
}

export function loginRateLimiter(req: Request, res: Response, next: NextFunction) {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const email =
    typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : 'any';
  const key = `${ip}:${email}`;
  const now = Date.now();

  const bucket = loginBuckets.get(key);
  if (!bucket || now > bucket.resetAt) {
    loginBuckets.set(key, { count: 1, resetAt: now + WINDOW_MS });
    next();
    return;
  }

  bucket.count += 1;
  if (bucket.count > MAX_ATTEMPTS) {
    const retryAfterSec = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
    res.setHeader('Retry-After', String(retryAfterSec));
    res.status(429).json({
      error: 'Too many login attempts. Please try again later.',
    });
    return;
  }

  next();
}
