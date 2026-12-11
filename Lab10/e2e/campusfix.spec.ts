import path from 'node:path';
import { expect, test } from '@playwright/test';

const SCREENSHOT_DIR = path.resolve(__dirname, '../evidence/screenshots');

test('E2E Flow 1: sign up -> smart AI triage -> report issue -> comment -> filter -> delete', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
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
  await reportDialog.getByLabel(/Equipment Asset Tag/i).fill('HVAC-BE301-02');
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

test('E2E Flow 2: Enterprise Views — Command Overview, 4-Floor CAD Blueprint, Kanban & Maintenance PM', async ({
  page,
  request,
}) => {
  await page.setViewportSize({ width: 1440, height: 920 });

  // Populate rich multi-building rooms, tickets & maintenance tasks via API for enterprise showcase
  const staffRes = await request.post('http://localhost:3100/api/auth/register', {
    data: {
      email: `ops.${Date.now()}@fpt.edu.vn`,
      name: 'Lê Quốc Bảo',
      password: 'password123',
      role: 'STAFF',
    },
  });
  const { token } = await staffRes.json();
  const authHeaders = { Authorization: `Bearer ${token}` };

  const roomsToCreate = [
    { code: 'BE-105', building: 'Beta', floor: 1, capacity: 45, roomType: 'Electronics Lab', equipment: 'Oscilloscope Benches · 2x Daikin AC', status: 'OPERATIONAL' },
    { code: 'BE-205', building: 'Beta', floor: 2, capacity: 40, roomType: 'Lecture Hall', equipment: 'Epson Laser Projector · Wi-Fi 6 AP', status: 'OPERATIONAL' },
    { code: 'BE-301', building: 'Beta', floor: 3, capacity: 42, roomType: 'AI & Software Lab', equipment: '4K Laser Projector · 2x Daikin AC · Wi-Fi 6E', status: 'MAINTENANCE' },
    { code: 'BE-403', building: 'Beta', floor: 4, capacity: 38, roomType: 'Cloud Systems Lab', equipment: '10GbE Rack Switch · Precision AC', status: 'OPERATIONAL' },
  ];
  for (const rm of roomsToCreate) {
    await request.post('http://localhost:3100/api/rooms', { headers: authHeaders, data: rm });
  }

  const tickets = [
    { title: 'Máy chiếu Epson 4K mất tín hiệu HDMI mỗi 3 phút', description: 'HDBaseT wall plate drop', room: 'BE-301', assetCode: 'PRJ-BE301-01', category: 'PROJECTOR', priority: 'HIGH', aiTriageNote: 'AI Triage (92%): Inspect HDBaseT transmitter' },
    { title: 'Điều hòa âm trần rò nước xuống dãy bàn đầu', description: 'Condensate drain clogged', room: 'AL-204', assetCode: 'HVAC-AL204-02', category: 'HVAC', priority: 'HIGH', aiTriageNote: 'AI Triage (95%): Water leak near desk outlets' },
    { title: 'Ổ cắm âm sàn dãy 4 phát tia lửa điện', description: 'Socket contact loose', room: 'GA-401', assetCode: 'ELC-GA401-FB4', category: 'ELECTRICAL', priority: 'HIGH' },
    { title: 'Wi-Fi 6E Access Point nghẽn DHCP khi lớp > 35 máy', description: 'Pool /25 exhausted', room: 'BE-403', assetCode: 'NET-BE403-AP1', category: 'NETWORK', priority: 'MEDIUM' },
  ];
  for (const t of tickets) {
    await request.post('http://localhost:3100/api/issues', { headers: authHeaders, data: t });
  }

  await request.post('http://localhost:3100/api/maintenance', {
    headers: authHeaders,
    data: {
      title: 'Vệ sinh lưới lọc & thông ống thoát nước 24 máy lạnh tòa Alpha',
      room: 'AL-204',
      assetCode: 'PM-HVAC-ALPHA-Q4',
      category: 'HVAC',
      technician: 'Nguyễn Hoàng Phúc',
      scheduledDate: '2026-12-12 · 07:30',
      notes: 'Ưu tiên tầng 2 & 3 trước kỳ thi cuối kỳ',
    },
  });

  await page.goto('/');
  await expect(page.getByText('Máy chiếu Epson 4K mất tín hiệu HDMI mỗi 3 phút')).toBeVisible();
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '01-dashboard-light.png') });

  // 1. Command Overview SVG Charts
  await page.getByRole('tab', { name: /Command Overview/i }).click();
  await expect(page.getByText(/7-Day Incident Intake vs\. Resolution Velocity/i)).toBeVisible();
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '04-analytics-svg-charts.png') });

  // 2. Interactive 4-Floor CAD Blueprint
  await page.getByRole('tab', { name: /Classrooms & CAD/i }).click();
  await expect(page.getByText(/4-Floor Architectural CAD Blueprint/i)).toBeVisible();
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '07-4floor-cad-blueprint.png') });

  // 3. Tactical Kanban Board
  await page.getByRole('tab', { name: /Kanban Board/i }).click();
  await expect(page.getByRole('region', { name: /facility workflow kanban board/i })).toBeVisible();
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '03-kanban-board.png') });

  // 4. Preventive Maintenance Schedule
  await page.getByRole('tab', { name: /Maintenance PM/i }).click();
  await expect(page.getByText(/Vệ sinh lưới lọc/i)).toBeVisible();
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '08-preventive-maintenance.png') });
});

test('E2E Flow 3: Command Palette, Teacher Proof Dark Console & Midnight Dark Mode', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 920 });
  await page.goto('/');

  // Command Palette via Quick Jump button
  await page.getByRole('button', { name: /Open command palette/i }).click();
  await expect(page.getByRole('dialog', { name: /Quick command palette/i })).toBeVisible();
  await page
    .getByRole('button', { name: /Open Teacher Proof & Defense Console/i })
    .click();

  // Live GET /health telemetry probe in dark console
  await page.getByRole('button', { name: /Run Live GET \/health Probe/i }).click();
  await expect(page.getByLabel(/Live probe result/i)).toContainText('"db": "ok"');
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, '05-teacher-proof-hub-live-probe.png'),
  });

  // Midnight Dark Mode on Command Overview
  await page.getByRole('button', { name: /Toggle color theme/i }).click();
  await page.getByRole('tab', { name: /Command Overview/i }).click();
  await expect(page.getByText(/Campus Building Readiness Matrix/i)).toBeVisible();
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, '06-midnight-dark-command-center.png'),
  });
});
