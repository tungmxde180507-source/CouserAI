import path from 'node:path';
import { expect, test } from '@playwright/test';

const SCREENSHOT_DIR = path.resolve(__dirname, '../evidence/screenshots');

test('E2E Flow 1: sign up -> smart AI triage -> report issue -> comment -> filter -> delete', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1366, height: 860 });
  const runId = Date.now();
  const uniqueEmail = `e2e.${runId}@fpt.edu.vn`;
  const uniqueTitle = `Máy lạnh rò nước ${runId}`;

  await page.goto('/');
  await expect(page.getByRole('heading', { name: /CampusFix/i })).toBeVisible();

  // 1. Sign Up
  await page.getByRole('button', { name: 'Sign Up' }).click();
  await page.getByLabel('Full Name').fill('Mai Xuân Tùng');
  await page.getByLabel('University Email').fill(uniqueEmail);
  await page.getByLabel('Password').fill('campus123');
  await page.getByRole('dialog').getByRole('button', { name: 'Sign Up' }).click();
  await expect(page.getByText('Mai Xuân Tùng')).toBeVisible();

  // 2. Report Facility Issue + Run Smart AI Triage
  await page.getByRole('button', { name: 'Report Issue' }).click();
  const reportDialog = page.getByRole('dialog');
  await reportDialog.getByLabel('Issue Title').fill(uniqueTitle);
  await reportDialog.getByLabel('Room Code').fill('be-301');
  await reportDialog
    .getByLabel('Description')
    .fill('Điều hòa chảy nước xuống bàn đầu gần bục giảng.');

  await reportDialog
    .getByRole('button', { name: /Smart AI Triage & Duplicate Check/i })
    .click();
  await expect(reportDialog.getByText(/SLA 4h/i)).toBeVisible();
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, '02-smart-ai-triage-modal.png'),
  });

  await reportDialog.getByRole('button', { name: 'Submit Issue' }).click();

  const card = page.getByRole('article').filter({ hasText: uniqueTitle });
  await expect(card.getByRole('heading', { name: uniqueTitle })).toBeVisible();
  await expect(card.getByText('BE-301', { exact: true })).toBeVisible();
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, '01-dashboard-light.png'),
  });

  // 3. Add a Comment on the Issue
  await card.getByRole('button', { name: /Comments \(0\)/i }).click();
  const detailDialog = page.getByRole('dialog');
  await detailDialog
    .getByLabel('Add Comment')
    .fill('Đã báo kỹ thuật tòa Beta kiểm tra ống thoát nước.');
  await detailDialog.getByRole('button', { name: 'Post Comment' }).click();
  await expect(
    detailDialog.getByText('Đã báo kỹ thuật tòa Beta kiểm tra ống thoát nước.'),
  ).toBeVisible();
  await detailDialog.getByRole('button', { name: 'Close issue details' }).click();
  await expect(card.getByRole('button', { name: /Comments \(1\)/i })).toBeVisible();

  // 4. Filter by Search Query & Delete own Issue
  await page.getByLabel('Search issues').fill(String(runId));
  await expect(card.getByRole('heading', { name: uniqueTitle })).toBeVisible();
  await card.getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByRole('heading', { name: uniqueTitle })).toHaveCount(0);
});

test('E2E Flow 2: multi-view showcase (Kanban, Analytics, Teacher Proof Hub & 375px Dark Mobile)', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.goto('/');

  // Create one visible ticket so Kanban & Analytics charts are populated
  const runId = Date.now();
  await page.getByRole('button', { name: 'Sign Up' }).click();
  await page.getByLabel('Full Name').fill('Trần Thảo Lan');
  await page.getByLabel('University Email').fill(`showcase.${runId}@fpt.edu.vn`);
  await page.getByLabel('Password').fill('campus123');
  await page.getByRole('dialog').getByRole('button', { name: 'Sign Up' }).click();

  await page.getByRole('button', { name: 'Report Issue' }).click();
  const dlg = page.getByRole('dialog');
  await dlg.getByLabel('Issue Title').fill('Projector HDMI flickering in BE-301');
  await dlg.getByLabel('Room Code').fill('BE-301');
  await dlg.getByLabel('Category', { exact: true }).selectOption('PROJECTOR');
  await dlg.getByLabel('Priority', { exact: true }).selectOption('HIGH');
  await dlg.getByLabel('Description').fill('Intermittent signal loss every 3 minutes.');
  await dlg.getByRole('button', { name: 'Submit Issue' }).click();

  // Kanban Board view screenshot
  await page.getByRole('tab', { name: /Kanban Board/i }).click();
  await expect(
    page.getByRole('region', { name: /facility workflow kanban board/i }),
  ).toBeVisible();
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, '03-kanban-board.png'),
  });

  // Analytics & Audit view screenshot
  await page.getByRole('tab', { name: /Analytics & Audit/i }).click();
  await expect(
    page.getByText(/Fault Distribution by Equipment Category/i),
  ).toBeVisible();
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, '04-analytics-svg-charts.png'),
  });

  // Proof & Defense Hub live telemetry probe screenshot
  await page.getByRole('tab', { name: /Proof & Defense/i }).click();
  await page.getByRole('button', { name: /Run Live GET \/health Probe/i }).click();
  await expect(page.getByLabel(/Live probe result/i)).toContainText('"db": "ok"');
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, '05-teacher-proof-hub-live-probe.png'),
  });

  // 375px Mobile + Dark Theme parity screenshot
  await page.setViewportSize({ width: 375, height: 812 });
  await page.getByRole('button', { name: /Toggle color theme/i }).click();
  await page.getByRole('tab', { name: /Ticket Feed/i }).click();
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, '06-mobile-375px-dark-mode.png'),
  });
});
