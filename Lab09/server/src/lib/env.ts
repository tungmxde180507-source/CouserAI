export interface ValidatedEnv {
  NODE_ENV: string;
  PORT: number;
  DATABASE_URL: string;
  JWT_SECRET: string;
  CORS_ORIGIN: string;
}

export function validateEnv(env: NodeJS.ProcessEnv = process.env): ValidatedEnv {
  const nodeEnv = env.NODE_ENV || 'development';
  const isProd = nodeEnv === 'production';

  const databaseUrl = env.DATABASE_URL || (isProd ? '' : 'file:./dev.db');
  const jwtSecret =
    env.JWT_SECRET || (isProd ? '' : 'campusfix-local-dev-secret-do-not-use-in-prod-32b');
  const corsOrigin = env.CORS_ORIGIN || (isProd ? '' : 'http://localhost:5173');

  const missing: string[] = [];
  if (!databaseUrl) missing.push('DATABASE_URL');
  if (!jwtSecret) missing.push('JWT_SECRET');
  if (isProd && jwtSecret && jwtSecret.length < 32) {
    throw new Error('[env] Fail-fast: JWT_SECRET must be at least 32 characters in production');
  }
  if (!corsOrigin) missing.push('CORS_ORIGIN');

  if (missing.length > 0) {
    throw new Error(
      `[env] Fail-fast: missing required production environment variable(s): ${missing.join(', ')}`,
    );
  }

  return {
    NODE_ENV: nodeEnv,
    PORT: Number(env.PORT) || 3000,
    DATABASE_URL: databaseUrl,
    JWT_SECRET: jwtSecret,
    CORS_ORIGIN: corsOrigin,
  };
}
