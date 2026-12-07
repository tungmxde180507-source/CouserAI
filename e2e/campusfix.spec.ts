import { expect, test } from '@playwright/test';

test('main user flow: sign up -> report issue -> add comment -> filter -> delete', async ({
  page,
}) => {
  const runId = Date.now();
  const uniqueEmail = `e2e.${runId}@fpt.edu.vn`;
  const uniqueTitle = `Projector lamp dead ${runId}`;

  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'CampusFix' })).toBeVisible();

  // 1. Sign Up
  await page.getByRole('button', { name: 'Sign Up' }).click();
  await page.getByLabel('Full Name').fill('Trần Thảo Lan');
  await page.getByLabel('University Email').fill(uniqueEmail);
  await page.getByLabel('Password').fill('campus123');
  await page.getByRole('dialog').getByRole('button', { name: 'Sign Up' }).click();

  await expect(page.getByText('Trần Thảo Lan')).toBeVisible();

  // 2. Report Facility Issue
  await page.getByRole('button', { name: 'Report Issue' }).click();
  const reportDialog = page.getByRole('dialog');
  await reportDialog.getByLabel('Issue Title').fill(uniqueTitle);
  await reportDialog.getByLabel('Room Code').fill('be-301');
  await reportDialog.getByLabel('Category', { exact: true }).selectOption('PROJECTOR');
  await reportDialog.getByLabel('Priority', { exact: true }).selectOption('HIGH');
  await reportDialog
    .getByLabel('Description')
    .fill('Projector shuts down with red warning LED after 10 seconds.');
  await reportDialog.getByRole('button', { name: 'Submit Issue' }).click();

  const card = page.getByRole('article').filter({ hasText: uniqueTitle });
  await expect(card.getByRole('heading', { name: uniqueTitle })).toBeVisible();
  await expect(card.getByText('BE-301', { exact: true })).toBeVisible();

  // 3. Add a Comment on the Issue
  await card.getByRole('button', { name: /Comments \(0\)/i }).click();
  const detailDialog = page.getByRole('dialog');
  await detailDialog
    .getByLabel('Add Comment')
    .fill('Facility desk notified, spare lamp ready.');
  await detailDialog.getByRole('button', { name: 'Post Comment' }).click();
  await expect(
    detailDialog.getByText('Facility desk notified, spare lamp ready.'),
  ).toBeVisible();
  await detailDialog.getByRole('button', { name: 'Close issue details' }).click();
  await expect(card.getByRole('button', { name: /Comments \(1\)/i })).toBeVisible();

  // 4. Filter by Search Query
  await page.getByLabel('Search issues').fill(String(runId));
  await expect(card.getByRole('heading', { name: uniqueTitle })).toBeVisible();

  // 5. Delete own Issue
  await card.getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByRole('heading', { name: uniqueTitle })).toHaveCount(0);
});
