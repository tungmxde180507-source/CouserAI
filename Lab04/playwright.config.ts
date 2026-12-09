import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:5174',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: [
    {
      command: 'npx prisma db push --skip-generate --accept-data-loss && npx tsx src/index.ts',
      cwd: './server',
      url: 'http://localhost:3100/api/health',
      reuseExistingServer: !process.env.CI,
      timeout: 60_000,
      env: {
        PORT: '3100',
        DATABASE_URL: 'file:./e2e.db',
        JWT_SECRET: 'playwright-e2e-secret-key-32-bytes',
        CORS_ORIGIN: 'http://localhost:5174',
      },
    },
    {
      command: 'npx vite --port 5174 --strictPort',
      cwd: './client',
      url: 'http://localhost:5174',
      reuseExistingServer: !process.env.CI,
      timeout: 60_000,
      env: {
        CLIENT_PORT: '5174',
        VITE_API_URL: 'http://localhost:3100',
      },
    },
  ],
});
