import { execSync } from 'node:child_process';

if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = 'file:./dev.db';
}

const args = process.argv.slice(2).join(' ');
execSync(`npx prisma ${args}`, {
  stdio: 'inherit',
  env: process.env,
});
