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
    category: 'PROJECTOR',
    priority: 'HIGH',
    status: 'OPEN',
    reporterId: 1,
    reporter: { id: 1, email: 'tung@fpt.edu.vn', name: 'Mai Xuân Tùng', role: 'STUDENT' },
    _count: { comments: 2 },
    createdAt: '2026-12-07T03:00:00.000Z',
    updatedAt: '2026-12-07T03:00:00.000Z',
  },
];

describe('CampusFix Client App', () => {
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

  it('renders facility issue cards, room code, and comment counts', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify(sampleIssues), { status: 200 }),
    );

    render(<App />);

    expect(await screen.findByText('Projector HDMI cable broken')).toBeInTheDocument();
    expect(screen.getByText('BE-301')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /comments \(2\)/i })).toBeInTheDocument();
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
