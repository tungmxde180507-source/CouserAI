import type {
  AnalyticsOverview,
  AuthUser,
  CampusRoom,
  Issue,
  IssueCategory,
  IssueComment,
  IssueFormPayload,
  IssueStatus,
  MaintenanceStatus,
  MaintenanceTask,
  TriageSuggestion,
  UserRole,
} from '../types';

const TOKEN_STORAGE_KEY = 'campusfix:token';

export interface IssueFilters {
  q?: string;
  status?: IssueStatus | '';
  category?: IssueCategory | '';
  room?: string;
}

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors in restricted environments
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...((init?.headers as Record<string, string>) || {}),
  };

  const res = await fetch(path, { ...init, headers });
  if (res.status === 204) {
    return undefined as T;
  }

  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  return body as T;
}

export const authApi = {
  register: (payload: { email: string; name: string; password: string; role: UserRole }) =>
    request<{ user: AuthUser; token: string }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  login: (payload: { email: string; password: string }) =>
    request<{ user: AuthUser; token: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  me: () => request<{ user: AuthUser }>('/api/auth/me'),
};

export const issuesApi = {
  list: (filters?: IssueFilters) => {
    const params = new URLSearchParams();
    if (filters?.q?.trim()) params.set('q', filters.q.trim());
    if (filters?.status) params.set('status', filters.status);
    if (filters?.category) params.set('category', filters.category);
    if (filters?.room?.trim()) params.set('room', filters.room.trim());
    const qs = params.toString();
    return request<Issue[]>(qs ? `/api/issues?${qs}` : '/api/issues');
  },
  create: (payload: IssueFormPayload) =>
    request<Issue>('/api/issues', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  update: (id: number, payload: Partial<IssueFormPayload>) =>
    request<Issue>(`/api/issues/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  upvote: (id: number) =>
    request<Issue>(`/api/issues/${id}/upvote`, {
      method: 'POST',
    }),
  assignToMe: (id: number) =>
    request<Issue>(`/api/issues/${id}/assign`, {
      method: 'POST',
    }),
  remove: (id: number) =>
    request<void>(`/api/issues/${id}`, {
      method: 'DELETE',
    }),
};

export const triageApi = {
  suggest: (payload: { title: string; description: string; room?: string }) =>
    request<TriageSuggestion>('/api/triage/suggest', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};

export const roomsApi = {
  list: () => request<CampusRoom[]>('/api/rooms'),
  create: (payload: Omit<CampusRoom, 'id' | 'activeIssues'>) =>
    request<CampusRoom>('/api/rooms', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};

export const maintenanceApi = {
  list: () => request<MaintenanceTask[]>('/api/maintenance'),
  create: (payload: Omit<MaintenanceTask, 'id' | 'createdAt'>) =>
    request<MaintenanceTask>('/api/maintenance', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateStatus: (id: number, status: MaintenanceStatus) =>
    request<MaintenanceTask>(`/api/maintenance/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    }),
  remove: (id: number) =>
    request<void>(`/api/maintenance/${id}`, {
      method: 'DELETE',
    }),
};

export const analyticsApi = {
  getOverview: () => request<AnalyticsOverview>('/api/analytics'),
};

export const commentsApi = {
  list: (issueId: number) => request<IssueComment[]>(`/api/issues/${issueId}/comments`),
  create: (issueId: number, content: string) =>
    request<IssueComment>(`/api/issues/${issueId}/comments`, {
      method: 'POST',
      body: JSON.stringify({ content }),
    }),
  update: (commentId: number, content: string) =>
    request<IssueComment>(`/api/comments/${commentId}`, {
      method: 'PUT',
      body: JSON.stringify({ content }),
    }),
  remove: (commentId: number) =>
    request<void>(`/api/comments/${commentId}`, {
      method: 'DELETE',
    }),
};
