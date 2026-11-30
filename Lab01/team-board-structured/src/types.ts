export type Status = 'todo' | 'doing' | 'done';

export interface Task {
  id: string;
  title: string;
  assignee?: string;
  status: Status;
  createdAt: string; // ISO date string
}

export const STATUSES: Status[] = ['todo', 'doing', 'done'];

export const STATUS_LABEL: Record<Status, string> = {
  todo: 'To do',
  doing: 'Doing',
  done: 'Done',
};

export const TITLE_MAX = 80;
export const ASSIGNEE_MAX = 40;

/** Returns an error message, or null if the input is valid. */
export function validateTask(title: string, assignee: string): string | null {
  const t = title.trim();
  if (t.length === 0) return 'Title is required.';
  if (t.length > TITLE_MAX) return `Title must be at most ${TITLE_MAX} characters (now ${t.length}).`;
  if (assignee.trim().length > ASSIGNEE_MAX) return `Assignee must be at most ${ASSIGNEE_MAX} characters.`;
  return null;
}
