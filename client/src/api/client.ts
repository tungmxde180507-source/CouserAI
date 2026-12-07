import type { Issue, IssueFormPayload } from '../types';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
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

export const issuesApi = {
  list: () => request<Issue[]>('/api/issues'),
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
  remove: (id: number) =>
    request<void>(`/api/issues/${id}`, {
      method: 'DELETE',
    }),
};
