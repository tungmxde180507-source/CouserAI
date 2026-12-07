import { useState, type FormEvent } from 'react';
import {
  CATEGORY_LABELS,
  STATUS_LABELS,
  type Issue,
  type IssueCategory,
  type IssueFormPayload,
  type IssuePriority,
  type IssueStatus,
} from '../types';
import { CloseIcon } from './Icons';

interface Props {
  initialIssue?: Issue | null;
  onClose: () => void;
  onSubmit: (payload: IssueFormPayload) => Promise<void>;
}

export function IssueFormModal({ initialIssue, onClose, onSubmit }: Props) {
  const [title, setTitle] = useState(initialIssue?.title ?? '');
  const [room, setRoom] = useState(initialIssue?.room ?? '');
  const [category, setCategory] = useState<IssueCategory>(
    initialIssue?.category ?? 'PROJECTOR',
  );
  const [priority, setPriority] = useState<IssuePriority>(
    initialIssue?.priority ?? 'MEDIUM',
  );
  const [status, setStatus] = useState<IssueStatus>(initialIssue?.status ?? 'OPEN');
  const [description, setDescription] = useState(initialIssue?.description ?? '');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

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
        category,
        priority,
        ...(initialIssue ? { status } : {}),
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
          </div>

          <div className="form-row-2">
            <div className="field">
              <label htmlFor="issue-priority">Priority</label>
              <select
                id="issue-priority"
                className="select"
                value={priority}
                onChange={(e) => setPriority(e.target.value as IssuePriority)}
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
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
          </div>

          <div className="field">
            <label htmlFor="issue-description">Description</label>
            <textarea
              id="issue-description"
              className="textarea"
              rows={4}
              maxLength={1000}
              value={description}
              placeholder="Describe what is broken and how to reproduce..."
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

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
