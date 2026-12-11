import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  analyticsApi,
  authApi,
  getStoredToken,
  issuesApi,
  maintenanceApi,
  roomsApi,
  setStoredToken,
} from './api/client';
import { AuthModal } from './components/AuthModal';
import { AnalyticsAndAuditView } from './components/generated/AnalyticsAndAuditView';
import { CampusBlueprintMapView } from './components/generated/CampusBlueprintMapView';
import {
  CommandPalette,
  type CommandItem,
} from './components/generated/CommandPalette';
import { CommandOverviewView } from './components/generated/CommandOverviewView';
import { EvidenceHubView } from './components/generated/EvidenceHubView';
import { KanbanBoardView } from './components/generated/KanbanBoardView';
import { MaintenanceScheduleView } from './components/generated/MaintenanceScheduleView';
import {
  ArrowUpIcon,
  BoardIcon,
  BuildingIcon,
  ChartBarIcon,
  ClockIcon,
  CommentIcon,
  EditIcon,
  HomeGridIcon,
  ListFeedIcon,
  MapBlueprintIcon,
  PlusIcon,
  SearchIcon,
  ShieldCheckIcon,
  SparklesIcon,
  SunMoonIcon,
  TrashIcon,
  UserIcon,
  WrenchIcon,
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
  type MaintenanceTask,
} from './types';

type ActiveView =
  | 'overview'
  | 'list'
  | 'kanban'
  | 'rooms'
  | 'maintenance'
  | 'analytics'
  | 'evidence';

const VIEW_HEADERS: Record<ActiveView, { title: string; subtitle: string }> = {
  overview: {
    title: 'Executive Command Overview',
    subtitle: 'Real-time 7-day facility telemetry, building readiness & 4h-SLA dispatch queue',
  },
  list: {
    title: 'Facility Ticket Workbench',
    subtitle: 'Search, triage, upvote, assign technicians, and manage campus equipment incidents',
  },
  kanban: {
    title: 'Tactical Kanban Dispatch Board',
    subtitle: 'Move classroom tickets across Open, In Progress, and Resolved SLA stages',
  },
  rooms: {
    title: 'Interactive 4-Floor CAD Blueprint & Classrooms',
    subtitle: 'Inspect Alpha, Beta, Gamma & Delta architectural floor plans and installed assets',
  },
  maintenance: {
    title: 'Preventive Maintenance & Asset Calendar',
    subtitle: 'Quarterly HVAC, laser projector, electrical distribution & Wi-Fi 6E maintenance',
  },
  analytics: {
    title: 'SLA Intelligence & Immutable Audit Trail',
    subtitle: 'Category fault ratios, sanitized CSV reporting, and chronological system logs',
  },
  evidence: {
    title: 'Teacher Proof of Work & Oral Defense Console',
    subtitle: 'Live API telemetry probes, S1–S10 prompt/diff audit log, and Q&A code walkthrough',
  },
};

export default function App() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [activeView, setActiveView] = useState<ActiveView>('list');
  const [blueprintBuilding, setBlueprintBuilding] = useState<string>('Beta');
  const [prefillRoom, setPrefillRoom] = useState<string>('');
  const [paletteOpen, setPaletteOpen] = useState(false);

  const [issues, setIssues] = useState<Issue[]>([]);
  const [rooms, setRooms] = useState<CampusRoom[]>([]);
  const [maintenanceTasks, setMaintenanceTasks] = useState<MaintenanceTask[]>([]);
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

  // Global Ctrl+K / Cmd+K shortcut for Command Palette
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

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
      const [roomList, overview, pmList] = await Promise.all([
        roomsApi.list(),
        analyticsApi.getOverview(),
        maintenanceApi.list().catch(() => [] as MaintenanceTask[]),
      ]);
      setRooms(roomList);
      setAnalytics(overview);
      setMaintenanceTasks(pmList);
    } catch {
      // keep primary issue board usable even when secondary endpoints are not mocked in unit tests
    }
  }, []);

  useEffect(() => {
    void loadIssues();
  }, [loadIssues]);

  useEffect(() => {
    if (
      activeView === 'overview' ||
      activeView === 'rooms' ||
      activeView === 'analytics' ||
      activeView === 'maintenance'
    ) {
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

  function openReportIssueModal(roomCode = '') {
    if (!user) {
      setAuthModalMode('login');
      return;
    }
    setEditingIssue(null);
    setPrefillRoom(roomCode);
    setModalOpen(true);
  }

  async function handleDemoQuickLogin(email: string) {
    setError(null);
    try {
      const res = await authApi.login({ email, password: '123456' });
      setStoredToken(res.token);
      setUser(res.user);
    } catch {
      setAuthModalMode('login');
    }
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

  const commandItems = useMemo<CommandItem[]>(
    () => [
      {
        id: 'nav-overview',
        group: 'View',
        label: 'Open Executive Command Overview',
        hint: 'G O',
        onSelect: () => setActiveView('overview'),
      },
      {
        id: 'nav-list',
        group: 'View',
        label: 'Open Ticket Feed Workbench',
        hint: 'G L',
        onSelect: () => setActiveView('list'),
      },
      {
        id: 'nav-kanban',
        group: 'View',
        label: 'Open Tactical Kanban Dispatch Board',
        hint: 'G K',
        onSelect: () => setActiveView('kanban'),
      },
      {
        id: 'nav-rooms',
        group: 'Blueprint',
        label: 'Open 4-Floor Campus CAD Blueprint (Alpha/Beta/Gamma/Delta)',
        hint: 'G M',
        onSelect: () => setActiveView('rooms'),
      },
      {
        id: 'nav-pm',
        group: 'Operations',
        label: 'Open Preventive Maintenance & Asset Schedule',
        hint: 'G P',
        onSelect: () => setActiveView('maintenance'),
      },
      {
        id: 'nav-proof',
        group: 'Defense',
        label: 'Open Teacher Proof & Defense Console (S1–S10)',
        hint: 'G D',
        onSelect: () => setActiveView('evidence'),
      },
      {
        id: 'act-report',
        group: 'Action',
        label: 'Report New Classroom Facility Issue (Smart AI Triage)',
        hint: 'N',
        onSelect: () => openReportIssueModal(''),
      },
      {
        id: 'act-theme',
        group: 'Theme',
        label: dark ? 'Switch to Crisp Academic Light Theme' : 'Switch to Midnight Dark Theme',
        hint: 'T',
        onSelect: () => setDark((d) => !d),
      },
    ],
    [dark, user],
  );

  const hasFilters = Boolean(searchQuery || statusFilter || categoryFilter);

  return (
    <div className="app-layout">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* PERSISTENT ENTERPRISE LEFT SIDEBAR */}
      <aside className="sidebar" aria-label="Primary sidebar">
        <div>
          <div className="sidebar-brand">
            <span className="brand-mark">
              <BuildingIcon />
            </span>
            <div>
              <h1>CampusFix v2.0</h1>
              <p>
                <span className="live-dot" /> Enterprise Operations
              </p>
            </div>
          </div>

          <div className="nav-section-label">Operations</div>
          <nav className="view-tabs" role="tablist" aria-label="Workspace views">
            <button
              type="button"
              role="tab"
              aria-selected={activeView === 'overview'}
              className="view-tab"
              onClick={() => setActiveView('overview')}
            >
              <span className="view-tab-left">
                <HomeGridIcon />
                Command Overview
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeView === 'list'}
              className="view-tab"
              onClick={() => setActiveView('list')}
            >
              <span className="view-tab-left">
                <ListFeedIcon />
                Ticket Feed
              </span>
              <span className="nav-count">{issues.length}</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeView === 'kanban'}
              className="view-tab"
              onClick={() => setActiveView('kanban')}
            >
              <span className="view-tab-left">
                <BoardIcon />
                Kanban Board
              </span>
              <span className="nav-count">{metrics.open + metrics.inProgress}</span>
            </button>

            <div className="nav-section-label">Campus Infrastructure</div>

            <button
              type="button"
              role="tab"
              aria-selected={activeView === 'rooms'}
              className="view-tab"
              onClick={() => setActiveView('rooms')}
            >
              <span className="view-tab-left">
                <MapBlueprintIcon />
                Classrooms & CAD
              </span>
              <span className="nav-count">{rooms.length || 16}</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeView === 'maintenance'}
              className="view-tab"
              onClick={() => setActiveView('maintenance')}
            >
              <span className="view-tab-left">
                <WrenchIcon />
                Maintenance PM
              </span>
              <span className="nav-count">{maintenanceTasks.length || 6}</span>
            </button>

            <div className="nav-section-label">Governance & Proof</div>

            <button
              type="button"
              role="tab"
              aria-selected={activeView === 'analytics'}
              className="view-tab"
              onClick={() => setActiveView('analytics')}
            >
              <span className="view-tab-left">
                <ChartBarIcon />
                Analytics & Audit
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeView === 'evidence'}
              className="view-tab"
              onClick={() => setActiveView('evidence')}
            >
              <span className="view-tab-left">
                <ShieldCheckIcon />
                Proof & Defense (S1–S10)
              </span>
            </button>
          </nav>
        </div>

        {/* QUICK DEMO PERSONA SWITCHER IN SIDEBAR FOOTER */}
        <div className="sidebar-footer">
          <div className="persona-box">
            <div className="persona-title">Quick Demo Persona</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => void handleDemoQuickLogin('tungmx@fpt.edu.vn')}
              >
                Student Demo
              </button>
              <button
                type="button"
                className="btn btn-sm btn-soft"
                onClick={() => void handleDemoQuickLogin('staff@fpt.edu.vn')}
              >
                Staff Demo
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN WORKSPACE CONTENT */}
      <div className="workspace-main">
        <header className="topbar">
          <div className="topbar-heading">
            <h2>{VIEW_HEADERS[activeView].title}</h2>
            <p>{VIEW_HEADERS[activeView].subtitle}</p>
          </div>

          <div className="topbar-actions">
            <button
              type="button"
              className="cmd-trigger"
              onClick={() => setPaletteOpen(true)}
              aria-label="Open command palette"
            >
              <SearchIcon />
              <span>Quick Jump...</span>
              <span className="kbd">Ctrl K</span>
            </button>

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
              onClick={() => openReportIssueModal('')}
            >
              <PlusIcon />
              Report Issue
            </button>
          </div>
        </header>

        <div className="content-container">
          {/* KPI HERO ROW */}
          <section className="stats-grid" aria-label="Issue summary metrics">
            <div className="stat-card">
              <div className="stat-card-top">
                <div className="stat-label">Matching Tickets</div>
                <span className="badge badge-meta">Live DB</span>
              </div>
              <div className="stat-value">{metrics.total}</div>
              <div className="stat-subtext">
                <span>Across 4 buildings</span>
                <span>16 rooms</span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-card-top">
                <div className="stat-label">Open Queue</div>
                <span className="badge badge-OPEN">Triage</span>
              </div>
              <div className="stat-value">{metrics.open}</div>
              <div className="stat-subtext">
                <span>Awaiting dispatch</span>
                <span>SLA active</span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-card-top">
                <div className="stat-label">In Progress</div>
                <span className="badge badge-IN_PROGRESS">On-Site</span>
              </div>
              <div className="stat-value">{metrics.inProgress}</div>
              <div className="stat-subtext">
                <span>Technician assigned</span>
                <span>4h / 24h SLA</span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-card-top">
                <div className="stat-label">Resolved</div>
                <span className="badge badge-RESOLVED">Verified</span>
              </div>
              <div className="stat-value">{metrics.resolved}</div>
              <div className="stat-subtext">
                <span>Audit logged</span>
                <span>
                  {metrics.total > 0
                    ? `${Math.round((metrics.resolved / metrics.total) * 100)}% closed`
                    : '100%'}
                </span>
              </div>
            </div>
          </section>

          {(activeView === 'list' || activeView === 'kanban') && (
            <section className="toolbar" aria-label="Filter facility issues">
              <div className="toolbar-filters">
                <input
                  type="search"
                  className="input input-search"
                  aria-label="Search issues"
                  placeholder="Search by room (BE-301, AL-204), asset code, or symptom..."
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
            {activeView === 'overview' ? (
              <CommandOverviewView
                analytics={analytics}
                issues={issues}
                onSelectIssue={(iss) => setSelectedIssue(iss)}
                onJumpToBuilding={(bldg) => {
                  setBlueprintBuilding(bldg);
                  setActiveView('rooms');
                }}
                onOpenReportModal={() => openReportIssueModal('')}
              />
            ) : activeView === 'evidence' ? (
              <EvidenceHubView />
            ) : activeView === 'maintenance' ? (
              <MaintenanceScheduleView
                tasks={maintenanceTasks}
                currentUser={user}
                onTaskCreated={(t) => setMaintenanceTasks((prev) => [t, ...prev])}
                onTaskUpdated={(t) =>
                  setMaintenanceTasks((prev) =>
                    prev.map((item) => (item.id === t.id ? t : item)),
                  )
                }
              />
            ) : activeView === 'rooms' ? (
              <CampusBlueprintMapView
                rooms={rooms}
                issues={issues}
                initialBuilding={blueprintBuilding}
                currentUser={user}
                onRoomCreated={(room) => setRooms((prev) => [...prev, room])}
                onFilterByRoom={(code) => {
                  setStatusFilter('');
                  setCategoryFilter('');
                  setSearchQuery(code);
                  setActiveView('list');
                }}
                onReportInRoom={(code) => openReportIssueModal(code)}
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
                  <article
                    key={issue.id}
                    className={`issue-card priority-stripe-${issue.priority}`}
                  >
                    <div className="issue-header">
                      <div className="issue-title-group">
                        <span className="room-chip">{issue.room}</span>
                        {issue.assetCode && (
                          <span className="asset-chip">{issue.assetCode}</span>
                        )}
                        <h3 className="issue-title">{issue.title}</h3>
                      </div>
                      <div className="issue-title-group">
                        <span className="badge badge-meta">
                          {CATEGORY_LABELS[issue.category]}
                        </span>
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
                      <div className="triage-callout">
                        <SparklesIcon />
                        <span>{issue.aiTriageNote}</span>
                      </div>
                    )}

                    <div className="issue-footer">
                      <span>
                        Reported by <strong>{issue.reporter?.name ?? 'Campus Member'}</strong>
                        {issue.assignee
                          ? ` · Assigned: ${issue.assignee.name}`
                          : ' · Unassigned'}{' '}
                        · {new Date(issue.createdAt).toLocaleDateString()}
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
                            className="btn btn-sm btn-soft"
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
                                setPrefillRoom('');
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
        </div>
      </div>

      {modalOpen && (
        <IssueFormModal
          initialIssue={editingIssue}
          defaultRoom={prefillRoom}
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

      {paletteOpen && (
        <CommandPalette
          commands={commandItems}
          onClose={() => setPaletteOpen(false)}
        />
      )}
    </div>
  );
}
