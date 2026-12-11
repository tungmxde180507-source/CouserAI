import { useState, type FormEvent } from 'react';
import { triageApi } from '../api/client';
import {
  CATEGORY_LABELS,
  STATUS_LABELS,
  type Issue,
  type IssueCategory,
  type IssueFormPayload,
  type IssuePriority,
  type IssueStatus,
  type TriageSuggestion,
} from '../types';
import { CloseIcon, SparklesIcon } from './Icons';

interface Props {
  initialIssue?: Issue | null;
  defaultRoom?: string;
  onClose: () => void;
  onSubmit: (payload: IssueFormPayload) => Promise<void>;
}

export function IssueFormModal({
  initialIssue,
  defaultRoom = '',
  onClose,
  onSubmit,
}: Props) {
  const [title, setTitle] = useState(initialIssue?.title ?? '');
  const [room, setRoom] = useState(initialIssue?.room ?? defaultRoom);
  const [assetCode, setAssetCode] = useState(initialIssue?.assetCode ?? '');
  const [category, setCategory] = useState<IssueCategory>(
    initialIssue?.category ?? 'PROJECTOR',
  );
  const [priority, setPriority] = useState<IssuePriority>(
    initialIssue?.priority ?? 'MEDIUM',
  );
  const [status, setStatus] = useState<IssueStatus>(initialIssue?.status ?? 'OPEN');
  const [description, setDescription] = useState(initialIssue?.description ?? '');
  const [triage, setTriage] = useState<TriageSuggestion | null>(null);
  const [triaging, setTriaging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSmartTriage() {
    setError(null);
    const basis = `${title} ${description}`.trim();
    if (basis.length < 3) {
      setError('Enter a title or description (≥ 3 chars) to run Smart AI Triage');
      return;
    }
    setTriaging(true);
    try {
      const suggestion = await triageApi.suggest({
        title,
        description: description.trim() || title.trim(),
        room: room.trim() || undefined,
      });
      setTriage(suggestion);
      setCategory(suggestion.suggestedCategory);
      setPriority(suggestion.suggestedPriority);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Smart triage unavailable');
    } finally {
      setTriaging(false);
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError('Title is required');
      return;
    }
    if (room.trim().length < 2) {
      setError('Room code must be at least 2 characters');
      return;
    }
    if (!description.trim()) {
      setError('Description is required');
      return;
    }

    setSaving(true);
    try {
      await onSubmit({
        title: title.trim(),
        room: room.trim().toUpperCase(),
        ...(assetCode.trim() ? { assetCode: assetCode.trim().toUpperCase() } : {}),
        category,
        priority,
        ...(initialIssue ? { status } : {}),
        ...(triage ? { aiTriageNote: triage.reasoning } : {}),
        description: description.trim(),
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save issue');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="issue-modal-title">
      <div className="modal-panel">
        <div className="modal-header">
          <h2 id="issue-modal-title">
            {initialIssue ? `Edit Issue #${initialIssue.id}` : 'Report Facility Issue'}
          </h2>
          <button type="button" className="btn btn-sm" onClick={onClose} aria-label="Close modal">
            <CloseIcon />
          </button>
        </div>

        {error && (
          <div className="alert-error" role="alert">
            {error}
          </div>
        )}

        <form className="form-grid" onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="issue-title">Issue Title</label>
            <input
              id="issue-title"
              className="input"
              value={title}
              maxLength={100}
              placeholder="e.g. Projector HDMI no signal"
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="form-row-2">
            <div className="field">
              <label htmlFor="issue-room">Room Code</label>
              <input
                id="issue-room"
                className="input"
                value={room}
                maxLength={20}
                placeholder="e.g. BE-301"
                onChange={(e) => setRoom(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="issue-asset">Equipment Asset Tag (Optional)</label>
              <input
                id="issue-asset"
                className="input"
                value={assetCode}
                maxLength={40}
                placeholder="e.g. PRJ-BE301-01"
                onChange={(e) => setAssetCode(e.target.value)}
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="issue-description">Description</label>
            <textarea
              id="issue-description"
              className="textarea"
              rows={3}
              maxLength={1000}
              value={description}
              placeholder="Describe what is broken and how to reproduce..."
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {!initialIssue && (
            <div>
              <button
                type="button"
                className="btn btn-sm btn-soft"
                onClick={() => void handleSmartTriage()}
                disabled={triaging}
              >
                <SparklesIcon />
                {triaging ? 'Analyzing...' : 'Smart AI Triage & Duplicate Check'}
              </button>
            </div>
          )}

          {triage && (
            <div
              className="comment-item"
              role="status"
              style={{ borderLeft: '3.5px solid var(--accent-primary)' }}
            >
              <div style={{ fontSize: '0.82rem', fontWeight: 700, marginBottom: 4 }}>
                AI Triage ({triage.engine} · {Math.round(triage.confidence * 100)}% confidence · SLA{' '}
                {triage.slaHours}h)
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                {triage.reasoning}
              </div>
              {triage.checklist.length > 0 && (
                <ul style={{ margin: '6px 0 0', paddingLeft: 18, fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  {triage.checklist.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ul>
              )}
              {triage.potentialDuplicates.length > 0 && (
                <div
                  style={{
                    marginTop: 8,
                    padding: '7px 9px',
                    borderRadius: 6,
                    background: 'var(--status-progress-bg)',
                    color: 'var(--status-progress-text)',
                    fontSize: '0.8rem',
                  }}
                >
                  <strong>Active tickets already open in {room.toUpperCase()}:</strong>
                  <ul style={{ margin: '4px 0 0', paddingLeft: 18 }}>
                    {triage.potentialDuplicates.map((dup) => (
                      <li key={dup.id}>
                        #{dup.id} {dup.title} ({dup.status}, {dup.upvotes} upvotes)
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          <div className="form-row-2">
            <div className="field">
              <label htmlFor="issue-category">Category</label>
              <select
                id="issue-category"
                className="select"
                value={category}
                onChange={(e) => setCategory(e.target.value as IssueCategory)}
              >
                {(Object.keys(CATEGORY_LABELS) as IssueCategory[]).map((key) => (
                  <option key={key} value={key}>
                    {CATEGORY_LABELS[key]}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="issue-priority">Priority</label>
              <select
                id="issue-priority"
                className="select"
                value={priority}
                onChange={(e) => setPriority(e.target.value as IssuePriority)}
              >
                <option value="LOW">Low (72h SLA)</option>
                <option value="MEDIUM">Medium (24h SLA)</option>
                <option value="HIGH">High (4h SLA)</option>
              </select>
            </div>
          </div>

          {initialIssue && (
            <div className="field">
              <label htmlFor="issue-status">Status</label>
              <select
                id="issue-status"
                className="select"
                value={status}
                onChange={(e) => setStatus(e.target.value as IssueStatus)}
              >
                {(Object.keys(STATUS_LABELS) as IssueStatus[]).map((key) => (
                  <option key={key} value={key}>
                    {STATUS_LABELS[key]}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="modal-footer">
            <button type="button" className="btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : initialIssue ? 'Save Changes' : 'Submit Issue'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
