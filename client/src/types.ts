export type IssueCategory =
  | 'ELECTRICAL'
  | 'HVAC'
  | 'PROJECTOR'
  | 'NETWORK'
  | 'FURNITURE';

export type IssuePriority = 'LOW' | 'MEDIUM' | 'HIGH';
export type IssueStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
export type UserRole = 'STUDENT' | 'STAFF';

export interface AuthUser {
  id: number;
  email: string;
  name: string;
  role: UserRole;
}

export interface IssueComment {
  id: number;
  content: string;
  issueId: number;
  authorId: number;
  author: AuthUser;
  createdAt: string;
  updatedAt: string;
}

export interface Issue {
  id: number;
  title: string;
  description: string;
  room: string;
  category: IssueCategory;
  priority: IssuePriority;
  status: IssueStatus;
  reporterId: number | null;
  reporter?: AuthUser | null;
  _count?: { comments: number };
  createdAt: string;
  updatedAt: string;
}

export interface IssueFormPayload {
  title: string;
  description: string;
  room: string;
  category: IssueCategory;
  priority: IssuePriority;
  status?: IssueStatus;
}

export const CATEGORY_LABELS: Record<IssueCategory, string> = {
  ELECTRICAL: 'Electrical',
  HVAC: 'Air Conditioning',
  PROJECTOR: 'Projector / AV',
  NETWORK: 'Wi-Fi / Network',
  FURNITURE: 'Furniture / Door',
};

export const STATUS_LABELS: Record<IssueStatus, string> = {
  OPEN: 'Open',
  IN_PROGRESS: 'In Progress',
  RESOLVED: 'Resolved',
};
