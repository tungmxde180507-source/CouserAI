import { useEffect, useState } from 'react';
import { issuesApi } from './api/client';
import {
  BuildingIcon,
  EditIcon,
  PlusIcon,
  SunMoonIcon,
  TrashIcon,
} from './components/Icons';
import { IssueFormModal } from './components/IssueFormModal';
import { CATEGORY_LABELS, STATUS_LABELS, type Issue, type IssueFormPayload } from './types';

export default function App() {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingIssue, setEditingIssue] = useState<Issue | null>(null);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
  }, [dark]);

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
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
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
                  <span>Reported {new Date(issue.createdAt).toLocaleDateString()}</span>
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
    </div>
  );
}
