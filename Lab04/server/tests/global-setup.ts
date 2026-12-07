import { execSync } from 'node:child_process';
import path from 'node:path';

export default function setup() {
  const serverDir = path.resolve(__dirname, '..');
  execSync('npx prisma db push --skip-generate --accept-data-loss', {
    cwd: serverDir,
    stdio: 'pipe',
    env: {
      ...process.env,
      DATABASE_URL: 'file:./test.db',
    },
  });
}
