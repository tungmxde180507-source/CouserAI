import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  analyticsApi,
  authApi,
  getStoredToken,
  issuesApi,
  roomsApi,
  setStoredToken,
} from './api/client';
import { AuthModal } from './components/AuthModal';
import { AnalyticsAndAuditView } from './components/generated/AnalyticsAndAuditView';
import { EvidenceHubView } from './components/generated/EvidenceHubView';
import { KanbanBoardView } from './components/generated/KanbanBoardView';
import { RoomsDirectoryView } from './components/generated/RoomsDirectoryView';
import {
  ArrowUpIcon,
  BoardIcon,
  BuildingIcon,
  ChartBarIcon,
  ClockIcon,
  CommentIcon,
  EditIcon,
  PlusIcon,
  ShieldCheckIcon,
  SparklesIcon,
  SunMoonIcon,
  TrashIcon,
  UserIcon,
} from './components/Icons';
import { IssueDetailModal } from './components/IssueDetailModal';
import { IssueFormModal } from './components/IssueFormModal';
import {
  CATEGORY_LABELS,
  STATUS_LABELS,
  type AnalyticsOverview,
  type AuthUser,
  type CampusRoom,
  type Issue,
  type IssueCategory,
  type IssueFormPayload,
  type IssueStatus,
} from './types';

type ActiveView = 'list' | 'kanban' | 'rooms' | 'analytics' | 'evidence';

export default function App() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [activeView, setActiveView] = useState<ActiveView>('list');
  const [issues, setIssues] = useState<Issue[]>([]);
  const [rooms, setRooms] = useState<CampusRoom[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register' | null>(null);
  const [editingIssue, setEditingIssue] = useState<Issue | null>(null);
  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null);
  const [dark, setDark] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<IssueStatus | ''>('');
  const [categoryFilter, setCategoryFilter] = useState<IssueCategory | ''>('');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
  }, [dark]);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) return;
    authApi
      .me()
      .then((res) => setUser(res.user))
      .catch(() => {
        setStoredToken(null);
        setUser(null);
      });
  }, []);

  const loadIssues = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await issuesApi.list({
        q: searchQuery,
        status: statusFilter,
        category: categoryFilter,
      });
      setIssues(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load issues');
    } finally {
      setLoading(false);
    }
  }, [searchQuery, statusFilter, categoryFilter]);

  const loadAuxData = useCallback(async () => {
    try {
      const [roomList, overview] = await Promise.all([
        roomsApi.list(),
        analyticsApi.getOverview(),
      ]);
      setRooms(roomList);
      setAnalytics(overview);
    } catch {
      // keep primary issue board usable even if secondary endpoints are not mocked in unit tests
    }
  }, []);

  useEffect(() => {
    void loadIssues();
  }, [loadIssues]);

  useEffect(() => {
    if (activeView === 'rooms' || activeView === 'analytics') {
      void loadAuxData();
    }
  }, [activeView, loadAuxData]);

  const metrics = useMemo(() => {
    return {
      total: issues.length,
      open: issues.filter((i) => i.status === 'OPEN').length,
      inProgress: issues.filter((i) => i.status === 'IN_PROGRESS').length,
      resolved: issues.filter((i) => i.status === 'RESOLVED').length,
    };
  }, [issues]);

  function canModify(issue: Issue): boolean {
    if (!user) return false;
    return user.role === 'STAFF' || issue.reporterId === user.id;
  }

  async function handleSave(payload: IssueFormPayload) {
    if (editingIssue) {
      const updated = await issuesApi.update(editingIssue.id, payload);
      setIssues((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
    } else {
      const created = await issuesApi.create(payload);
      setIssues((prev) => [created, ...prev]);
    }
  }

  async function handleQuickStatus(issue: Issue, nextStatus: IssueStatus) {
    setError(null);
    try {
      const updated = await issuesApi.update(issue.id, { status: nextStatus });
      setIssues((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update status');
    }
  }

  async function handleUpvote(issue: Issue) {
    if (!user) {
      setAuthModalMode('login');
      return;
    }
    try {
      const updated = await issuesApi.upvote(issue.id);
      setIssues((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to upvote');
    }
  }

  async function handleClaim(issue: Issue) {
    try {
      const updated = await issuesApi.assignToMe(issue.id);
      setIssues((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to claim ticket');
    }
  }

  async function handleDelete(issue: Issue) {
    setError(null);
    try {
      await issuesApi.remove(issue.id);
      setIssues((prev) => prev.filter((item) => item.id !== issue.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete issue');
    }
  }

  const handleCommentCountChange = useCallback((issueId: number, count: number) => {
    setIssues((prev) =>
      prev.map((item) =>
        item.id === issueId ? { ...item, _count: { comments: count } } : item,
      ),
    );
  }, []);

  const hasFilters = Boolean(searchQuery || statusFilter || categoryFilter);

  return (
    <div className="shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">
            <BuildingIcon />
          </span>
          <div>
            <h1>CampusFix v1.0</h1>
            <p>Release v1.0 — University Facility Operations & Proof of Work</p>
          </div>
        </div>

        <div className="topbar-actions">
          <button
            type="button"
            className="btn"
            onClick={() => setDark((d) => !d)}
            aria-label="Toggle color theme"
          >
            <SunMoonIcon dark={dark} />
            {dark ? 'Light' : 'Dark'}
          </button>

          {user ? (
            <>
              <span className="user-pill">
                <UserIcon />
                <strong>{user.name}</strong>
                <span>({user.role})</span>
              </span>
              <button
                type="button"
                className="btn"
                onClick={() => {
                  setStoredToken(null);
                  setUser(null);
                }}
              >
                Sign Out
              </button>
            </>
          ) : (
            <>
              <button type="button" className="btn" onClick={() => setAuthModalMode('login')}>
                Sign In
              </button>
              <button type="button" className="btn" onClick={() => setAuthModalMode('register')}>
                Sign Up
              </button>
            </>
          )}

          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              if (!user) {
                setAuthModalMode('login');
                return;
              }
              setEditingIssue(null);
              setModalOpen(true);
            }}
          >
            <PlusIcon />
            Report Issue
          </button>
        </div>
      </header>

      <nav className="view-tabs" role="tablist" aria-label="Workspace views">
        <button
          type="button"
          role="tab"
          aria-selected={activeView === 'list'}
          className="view-tab"
          onClick={() => setActiveView('list')}
        >
          Ticket Feed ({issues.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeView === 'kanban'}
          className="view-tab"
          onClick={() => setActiveView('kanban')}
        >
          <BoardIcon />
          Kanban Board
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeView === 'rooms'}
          className="view-tab"
          onClick={() => setActiveView('rooms')}
        >
          <BuildingIcon width={15} height={15} />
          Classrooms
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeView === 'analytics'}
          className="view-tab"
          onClick={() => setActiveView('analytics')}
        >
          <ChartBarIcon />
          Analytics & Audit
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeView === 'evidence'}
          className="view-tab"
          onClick={() => setActiveView('evidence')}
        >
          <ShieldCheckIcon />
          Proof & Defense (S1–S10)
        </button>
      </nav>

      <section className="stats-grid" aria-label="Issue summary metrics">
        <div className="stat-card">
          <div className="stat-label">Matching Tickets</div>
          <div className="stat-value">{metrics.total}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Open</div>
          <div className="stat-value">{metrics.open}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">In Progress</div>
          <div className="stat-value">{metrics.inProgress}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Resolved</div>
          <div className="stat-value">{metrics.resolved}</div>
        </div>
      </section>

      {(activeView === 'list' || activeView === 'kanban') && (
        <section className="toolbar" aria-label="Filter facility issues">
          <div className="toolbar-filters">
            <input
              type="search"
              className="input input-search"
              aria-label="Search issues"
              placeholder="Search by room (BE-301), title, or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <select
              className="select"
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as IssueStatus | '')}
            >
              <option value="">All Statuses</option>
              {(Object.keys(STATUS_LABELS) as IssueStatus[]).map((key) => (
                <option key={key} value={key}>
                  {STATUS_LABELS[key]}
                </option>
              ))}
            </select>
            <select
              className="select"
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as IssueCategory | '')}
            >
              <option value="">All Categories</option>
              {(Object.keys(CATEGORY_LABELS) as IssueCategory[]).map((key) => (
                <option key={key} value={key}>
                  {CATEGORY_LABELS[key]}
                </option>
              ))}
            </select>
          </div>
          {hasFilters && (
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('');
                setCategoryFilter('');
              }}
            >
              Reset Filters
            </button>
          )}
        </section>
      )}

      {error && (
        <div className="alert-error" role="alert">
          {error}
        </div>
      )}

      <main id="main-content">
        {activeView === 'evidence' ? (
          <EvidenceHubView />
        ) : activeView === 'rooms' ? (
          <RoomsDirectoryView
            rooms={rooms}
            currentUser={user}
            onRoomCreated={(room) => setRooms((prev) => [...prev, room])}
            onFilterByRoom={(code) => {
              setSearchQuery(code);
              setActiveView('list');
            }}
          />
        ) : activeView === 'analytics' ? (
          <AnalyticsAndAuditView analytics={analytics} issues={issues} />
        ) : activeView === 'kanban' ? (
          <KanbanBoardView
            issues={issues}
            currentUser={user}
            onSelectIssue={(issue) => setSelectedIssue(issue)}
            onTransitionStatus={handleQuickStatus}
          />
        ) : loading ? (
          <div className="empty-state">Loading facility issues...</div>
        ) : issues.length === 0 ? (
          <div className="empty-state">
            <p>
              {hasFilters
                ? 'No facility issues match your current filters.'
                : 'No facility issues reported yet.'}
            </p>
          </div>
        ) : (
          <div className="issue-list">
            {issues.map((issue) => (
              <article key={issue.id} className="issue-card">
                <div className="issue-header">
                  <div className="issue-title-group">
                    <span className="room-chip">{issue.room}</span>
                    <h2 className="issue-title">{issue.title}</h2>
                  </div>
                  <div className="issue-title-group">
                    <span className="badge badge-meta">{CATEGORY_LABELS[issue.category]}</span>
                    <span className="badge badge-meta">
                      <ClockIcon /> SLA {issue.slaHours ?? 24}h · {issue.priority}
                    </span>
                    <span className={`badge badge-${issue.status}`}>
                      {STATUS_LABELS[issue.status]}
                    </span>
                  </div>
                </div>

                <p className="issue-desc">{issue.description}</p>

                {issue.aiTriageNote && (
                  <div
                    style={{
                      fontSize: '0.8rem',
                      color: 'var(--accent-primary)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                    }}
                  >
                    <SparklesIcon />
                    <span>{issue.aiTriageNote}</span>
                  </div>
                )}

                <div className="issue-footer">
                  <span>
                    Reported by {issue.reporter?.name ?? 'Campus Member'}
                    {issue.assignee ? ` · Assigned: ${issue.assignee.name}` : ' · Unassigned'} ·{' '}
                    {new Date(issue.createdAt).toLocaleDateString()}
                  </span>
                  <div className="issue-actions">
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => void handleUpvote(issue)}
                    >
                      <ArrowUpIcon />
                      Affected ({issue.upvotes ?? 0})
                    </button>

                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => setSelectedIssue(issue)}
                    >
                      <CommentIcon />
                      Comments ({issue._count?.comments ?? 0})
                    </button>

                    {user?.role === 'STAFF' && !issue.assigneeId && (
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => void handleClaim(issue)}
                      >
                        Claim Ticket
                      </button>
                    )}

                    {canModify(issue) && (
                      <>
                        {issue.status === 'OPEN' && (
                          <button
                            type="button"
                            className="btn btn-sm"
                            onClick={() => void handleQuickStatus(issue, 'IN_PROGRESS')}
                          >
                            Start Repair
                          </button>
                        )}
                        {issue.status !== 'RESOLVED' && (
                          <button
                            type="button"
                            className="btn btn-sm"
                            onClick={() => void handleQuickStatus(issue, 'RESOLVED')}
                          >
                            Mark Resolved
                          </button>
                        )}
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => {
                            setEditingIssue(issue);
                            setModalOpen(true);
                          }}
                        >
                          <EditIcon />
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-danger"
                          onClick={() => void handleDelete(issue)}
                        >
                          <TrashIcon />
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      {modalOpen && (
        <IssueFormModal
          initialIssue={editingIssue}
          onClose={() => setModalOpen(false)}
          onSubmit={handleSave}
        />
      )}

      {selectedIssue && (
        <IssueDetailModal
          issue={selectedIssue}
          currentUser={user}
          onClose={() => setSelectedIssue(null)}
          onCommentCountChange={handleCommentCountChange}
          onRequireSignIn={() => {
            setSelectedIssue(null);
            setAuthModalMode('login');
          }}
        />
      )}

      {authModalMode && (
        <AuthModal
          initialMode={authModalMode}
          onClose={() => setAuthModalMode(null)}
          onSuccess={(authedUser, token) => {
            setStoredToken(token);
            setUser(authedUser);
          }}
        />
      )}
    </div>
  );
}
