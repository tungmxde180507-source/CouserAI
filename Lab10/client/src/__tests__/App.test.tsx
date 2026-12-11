import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';

const sampleIssues = [
  {
    id: 1,
    title: 'Projector HDMI cable broken',
    description: 'Blue tint and intermittent signal drop',
    room: 'BE-301',
    assetCode: 'PRJ-BE301-01',
    category: 'PROJECTOR',
    priority: 'HIGH',
    status: 'OPEN',
    upvotes: 3,
    slaHours: 4,
    reporterId: 1,
    reporter: { id: 1, email: 'tung@fpt.edu.vn', name: 'Mai Xuân Tùng', role: 'STUDENT' },
    _count: { comments: 2 },
    createdAt: '2026-12-07T03:00:00.000Z',
    updatedAt: '2026-12-07T03:00:00.000Z',
  },
];

const mockAnalytics = {
  totals: {
    issues: 1,
    open: 1,
    inProgress: 0,
    resolved: 0,
    overdueSla: 0,
    resolutionRate: 0,
    slaComplianceRate: 100,
    monitoredRooms: 1,
    maintenanceScheduled: 1,
    totalUpvotes: 3,
  },
  byCategory: { ELECTRICAL: 0, HVAC: 0, PROJECTOR: 1, NETWORK: 0, FURNITURE: 0 },
  byStatus: { OPEN: 1, IN_PROGRESS: 0, RESOLVED: 0 },
  byPriority: { HIGH: 1, MEDIUM: 0, LOW: 0 },
  byBuilding: {
    Alpha: { total: 0, open: 0, resolved: 0 },
    Beta: { total: 1, open: 1, resolved: 0 },
    Gamma: { total: 0, open: 0, resolved: 0 },
    Delta: { total: 0, open: 0, resolved: 0 },
  },
  technicianWorkload: [{ name: 'Lê Quốc Bảo', active: 1, resolved: 0, total: 1 }],
  trend7d: [
    { label: '12/5', reported: 1, resolved: 0 },
    { label: '12/6', reported: 1, resolved: 1 },
    { label: '12/7', reported: 2, resolved: 1 },
    { label: '12/8', reported: 1, resolved: 1 },
    { label: '12/9', reported: 2, resolved: 1 },
    { label: '12/10', reported: 1, resolved: 0 },
    { label: '12/11', reported: 1, resolved: 0 },
  ],
  recentAuditLogs: [],
};

function mockAllEndpoints() {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
    const url = String(input);
    if (url.includes('/api/rooms')) {
      return new Response(
        JSON.stringify([
          {
            id: 1,
            code: 'BE-301',
            building: 'Beta',
            floor: 3,
            capacity: 42,
            roomType: 'AI & Software Lab',
            equipment: 'Epson Laser Projector',
            status: 'OPERATIONAL',
            activeIssues: 1,
          },
        ]),
        { status: 200 },
      );
    }
    if (url.includes('/api/maintenance')) {
      return new Response(
        JSON.stringify([
          {
            id: 1,
            title: 'Quarterly HVAC Filter Maintenance',
            room: 'AL-204',
            assetCode: 'PM-HVAC-Q4',
            category: 'HVAC',
            technician: 'Nguyễn Hoàng Phúc',
            scheduledDate: '2026-12-12 · 07:30',
            status: 'SCHEDULED',
            notes: 'Inspect condensate pump',
            createdAt: '2026-12-09T00:00:00.000Z',
          },
        ]),
        { status: 200 },
      );
    }
    if (url.includes('/api/analytics')) {
      return new Response(JSON.stringify(mockAnalytics), { status: 200 });
    }
    if (url === '/health') {
      return new Response(
        JSON.stringify({ status: 'ok', db: 'ok', version: '1.0.0' }),
        {
          status: 200,
          headers: {
            'X-Request-Id': '11111111-2222-3333-4444-555555555555',
            'X-Content-Type-Options': 'nosniff',
            'X-Frame-Options': 'DENY',
          },
        },
      );
    }
    return new Response(JSON.stringify(sampleIssues), { status: 200 });
  });
}

describe('CampusFix Enterprise v2.0 Client & Proof Hub', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders empty state message when API returns zero issues', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify([]), { status: 200 }),
    );

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText(/no facility issues reported yet/i)).toBeInTheDocument();
    });
  });

  it('renders facility issue cards, asset tag, SLA badge, upvotes, and comment counts', async () => {
    mockAllEndpoints();
    render(<App />);

    expect(await screen.findByText('Projector HDMI cable broken')).toBeInTheDocument();
    expect(screen.getByText('BE-301')).toBeInTheDocument();
    expect(screen.getByText('PRJ-BE301-01')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /affected \(3\)/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /comments \(2\)/i })).toBeInTheDocument();
  });

  it('switches to Command Overview and renders 7-day trend & building readiness matrix', async () => {
    mockAllEndpoints();
    const user = userEvent.setup();
    render(<App />);
    await screen.findByText('Projector HDMI cable broken');

    await user.click(screen.getByRole('tab', { name: /command overview/i }));
    expect(
      await screen.findByText(/7-Day Incident Intake vs\. Resolution Velocity/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/Campus Building Readiness Matrix/i)).toBeInTheDocument();
  });

  it('switches workspace tabs cleanly between Ticket Feed and Kanban Board', async () => {
    mockAllEndpoints();
    const user = userEvent.setup();
    render(<App />);
    await screen.findByText('Projector HDMI cable broken');

    const kanbanTab = screen.getByRole('tab', { name: /kanban board/i });
    await user.click(kanbanTab);
    expect(kanbanTab).toHaveAttribute('aria-selected', 'true');
    expect(
      screen.getByRole('region', { name: /facility workflow kanban board/i }),
    ).toBeInTheDocument();
  });

  it('renders Interactive 4-Floor CAD Blueprint and room assets in Classrooms & CAD tab', async () => {
    mockAllEndpoints();
    const user = userEvent.setup();
    render(<App />);
    await screen.findByText('Projector HDMI cable broken');

    await user.click(screen.getByRole('tab', { name: /classrooms & cad/i }));
    expect(
      await screen.findByText(/4-Floor Architectural CAD Blueprint/i),
    ).toBeInTheDocument();
    expect(screen.getAllByText(/Epson Laser Projector/i).length).toBeGreaterThanOrEqual(1);
  });

  it('renders Preventive Maintenance schedules in Maintenance PM tab', async () => {
    mockAllEndpoints();
    const user = userEvent.setup();
    render(<App />);
    await screen.findByText('Projector HDMI cable broken');

    await user.click(screen.getByRole('tab', { name: /maintenance pm/i }));
    expect(
      await screen.findByText(/Quarterly HVAC Filter Maintenance/i),
    ).toBeInTheDocument();
  });

  it('opens Quick Jump Command Palette and navigates to Analytics & Audit', async () => {
    mockAllEndpoints();
    const user = userEvent.setup();
    render(<App />);
    await screen.findByText('Projector HDMI cable broken');

    await user.click(screen.getByRole('button', { name: /open command palette/i }));
    expect(screen.getByRole('dialog', { name: /quick command palette/i })).toBeInTheDocument();

    await user.type(screen.getByLabelText(/type a command or search/i), 'Kanban');
    await user.click(screen.getByRole('button', { name: /open tactical kanban dispatch board/i }));
    expect(
      screen.getByRole('region', { name: /facility workflow kanban board/i }),
    ).toBeInTheDocument();
  });

  it('opens Proof & Defense (S1-S10) tab and runs live GET /health telemetry probe', async () => {
    mockAllEndpoints();
    const user = userEvent.setup();
    render(<App />);
    await screen.findByText('Projector HDMI cable broken');

    await user.click(screen.getByRole('tab', { name: /proof & defense/i }));
    expect(
      screen.getByText(/Proof of Work & Live Verification Center/i),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /run live get \/health probe/i }));
    expect(await screen.findByLabelText(/live probe result/i)).toHaveTextContent(
      /11111111-2222-3333-4444-555555555555/i,
    );
  });

  it('displays Oral Q&A Defense code-ownership walkthrough inside Proof Hub', async () => {
    mockAllEndpoints();
    const user = userEvent.setup();
    render(<App />);
    await screen.findByText('Projector HDMI cable broken');

    await user.click(screen.getByRole('tab', { name: /proof & defense/i }));
    expect(
      screen.getByText(/Individual Oral Q&A Defense Walkthrough/i),
    ).toBeInTheDocument();
    expect(screen.getAllByText(/crypto\.timingSafeEqual/i).length).toBeGreaterThanOrEqual(1);
  });

  it('toggles Dark Mode attribute on documentElement', async () => {
    mockAllEndpoints();
    const user = userEvent.setup();
    render(<App />);
    await screen.findByText('Projector HDMI cable broken');

    await user.click(screen.getByRole('button', { name: /toggle color theme/i }));
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('toggles UI language seamlessly between English and Vietnamese (VI / EN)', async () => {
    mockAllEndpoints();
    const user = userEvent.setup();
    render(<App />);
    await screen.findByText('Projector HDMI cable broken');

    const langBtn = screen.getByRole('button', { name: /toggle language/i });
    expect(langBtn).toHaveTextContent(/VI · Tiếng Việt/i);

    await user.click(langBtn);
    expect(langBtn).toHaveTextContent(/EN · English/i);
    expect(document.documentElement.getAttribute('lang')).toBe('vi');
    expect(screen.getByText('Bàn làm việc Quản lý Sự cố')).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Tổng quan Điều hành/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Báo cáo Sự cố/i })).toBeInTheDocument();
    expect(localStorage.getItem('campusfix:lang')).toBe('vi');

    await user.click(langBtn);
    expect(screen.getByText('Facility Ticket Workbench')).toBeInTheDocument();
    expect(document.documentElement.getAttribute('lang')).toBe('en');
  });

  it('prompts unauthenticated visitor to sign in when clicking Report Issue', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify([]), { status: 200 }),
    );

    const user = userEvent.setup();
    render(<App />);
    await screen.findByText(/no facility issues reported yet/i);

    await user.click(screen.getByRole('button', { name: /report issue/i }));
    expect(screen.getByRole('dialog', { name: /sign in/i })).toBeInTheDocument();
  });

  it('validates empty title inside Report Issue form when user is signed in', async () => {
    localStorage.setItem('campusfix:token', 'mock-valid-token');
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/api/auth/me')) {
        return new Response(
          JSON.stringify({
            user: {
              id: 1,
              email: 'tung@fpt.edu.vn',
              name: 'Mai Xuân Tùng',
              role: 'STUDENT',
            },
          }),
          { status: 200 },
        );
      }
      return new Response(JSON.stringify([]), { status: 200 });
    });

    const user = userEvent.setup();
    render(<App />);
    await screen.findByText('Mai Xuân Tùng');

    await user.click(screen.getByRole('button', { name: /report issue/i }));
    await user.click(screen.getByRole('button', { name: /submit issue/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/title is required/i);
  });
});
