import { useEffect, useState } from 'react';
import { authApi, getStoredToken, issuesApi, setStoredToken } from './api/client';
import { AuthModal } from './components/AuthModal';
import {
  BuildingIcon,
  EditIcon,
  PlusIcon,
  SunMoonIcon,
  TrashIcon,
  UserIcon,
} from './components/Icons';
import { IssueFormModal } from './components/IssueFormModal';
import {
  CATEGORY_LABELS,
  STATUS_LABELS,
  type AuthUser,
  type Issue,
  type IssueFormPayload,
} from './types';

export default function App() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register' | null>(null);
  const [editingIssue, setEditingIssue] = useState<Issue | null>(null);
  const [dark, setDark] = useState(false);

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

  async function loadIssues() {
    setLoading(true);
    setError(null);
    try {
      const data = await issuesApi.list();
      setIssues(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load issues');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadIssues();
  }, []);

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

  async function handleDelete(issue: Issue) {
    setError(null);
    try {
      await issuesApi.remove(issue.id);
      setIssues((prev) => prev.filter((item) => item.id !== issue.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete issue');
    }
  }

  return (
    <div className="shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">
            <BuildingIcon />
          </span>
          <div>
            <h1>CampusFix</h1>
            <p>University Campus Facility Issue Tracker</p>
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
              <button
                type="button"
                className="btn"
                onClick={() => setAuthModalMode('login')}
              >
                Sign In
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => setAuthModalMode('register')}
              >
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

      {error && (
        <div className="alert-error" role="alert">
          {error}
        </div>
      )}

      <main>
        {loading ? (
          <div className="empty-state">Loading facility issues...</div>
        ) : issues.length === 0 ? (
          <div className="empty-state">
            <p>No facility issues reported yet.</p>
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
                    <span className="badge badge-meta">Priority: {issue.priority}</span>
                    <span className={`badge badge-${issue.status}`}>
                      {STATUS_LABELS[issue.status]}
                    </span>
                  </div>
                </div>

                <p className="issue-desc">{issue.description}</p>

                <div className="issue-footer">
                  <span>
                    Reported by {issue.reporter?.name ?? 'Campus Member'} ·{' '}
                    {new Date(issue.createdAt).toLocaleDateString()}
                  </span>
                  {canModify(issue) && (
                    <div className="issue-actions">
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
                    </div>
                  )}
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
