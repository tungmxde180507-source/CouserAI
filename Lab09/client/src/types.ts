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

export interface CampusRoom {
  id: number;
  code: string;
  building: string;
  floor: number;
  capacity: number;
  equipment: string;
  status: 'OPERATIONAL' | 'MAINTENANCE';
  activeIssues?: number;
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
  upvotes: number;
  slaHours: number;
  aiTriageNote?: string | null;
  reporterId: number | null;
  reporter?: AuthUser | null;
  assigneeId?: number | null;
  assignee?: AuthUser | null;
  _count?: { comments: number };
  createdAt: string;
  updatedAt: string;
}

export interface TriageSuggestion {
  suggestedCategory: IssueCategory;
  suggestedPriority: IssuePriority;
  slaHours: number;
  confidence: number;
  engine: 'gemini-llm' | 'heuristic-classifier';
  reasoning: string;
  checklist: string[];
  potentialDuplicates: Array<{
    id: number;
    title: string;
    room: string;
    status: string;
    upvotes: number;
  }>;
}

export interface AuditLogEntry {
  id: number;
  action: string;
  entityType: string;
  entityId: number;
  actorName: string;
  details: string;
  createdAt: string;
}

export interface AnalyticsOverview {
  totals: {
    issues: number;
    open: number;
    inProgress: number;
    resolved: number;
    overdueSla: number;
    resolutionRate: number;
    monitoredRooms: number;
  };
  byCategory: Record<IssueCategory, number>;
  byStatus: Record<IssueStatus, number>;
  byPriority: Record<IssuePriority, number>;
  recentAuditLogs: AuditLogEntry[];
}

export interface IssueFormPayload {
  title: string;
  description: string;
  room: string;
  category: IssueCategory;
  priority: IssuePriority;
  status?: IssueStatus;
  aiTriageNote?: string;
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
