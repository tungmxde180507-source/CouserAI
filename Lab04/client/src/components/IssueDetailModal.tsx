import { useEffect, useState, type FormEvent } from 'react';
import { commentsApi } from '../api/client';
import {
  CATEGORY_LABELS,
  STATUS_LABELS,
  type AuthUser,
  type Issue,
  type IssueComment,
} from '../types';
import { CloseIcon, TrashIcon } from './Icons';

interface Props {
  issue: Issue;
  currentUser: AuthUser | null;
  onClose: () => void;
  onCommentCountChange: (issueId: number, count: number) => void;
  onRequireSignIn: () => void;
}

export function IssueDetailModal({
  issue,
  currentUser,
  onClose,
  onCommentCountChange,
  onRequireSignIn,
}: Props) {
  const [comments, setComments] = useState<IssueComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [content, setContent] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setLoading(true);
    commentsApi
      .list(issue.id)
      .then((list) => {
        setComments(list);
        onCommentCountChange(issue.id, list.length);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Unable to load comments');
      })
      .finally(() => setLoading(false));
  }, [issue.id, onCommentCountChange]);

  async function handleAddComment(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    if (!currentUser) {
      onRequireSignIn();
      return;
    }
    if (!content.trim()) {
      setError('Comment content is required');
      return;
    }

    setSubmitting(true);
    try {
      const created = await commentsApi.create(issue.id, content.trim());
      const next = [...comments, created];
      setComments(next);
      setContent('');
      onCommentCountChange(issue.id, next.length);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to post comment');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteComment(commentId: number) {
    setError(null);
    try {
      await commentsApi.remove(commentId);
      const next = comments.filter((c) => c.id !== commentId);
      setComments(next);
      onCommentCountChange(issue.id, next.length);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete comment');
    }
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
    >
      <div className="modal-panel">
        <div className="modal-header">
          <div className="issue-title-group">
            <span className="room-chip">{issue.room}</span>
            <h2 id="detail-modal-title">{issue.title}</h2>
          </div>
          <button
            type="button"
            className="btn btn-sm"
            onClick={onClose}
            aria-label="Close issue details"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="issue-title-group" style={{ marginBottom: 10 }}>
          <span className="badge badge-meta">{CATEGORY_LABELS[issue.category]}</span>
          <span className="badge badge-meta">Priority: {issue.priority}</span>
          <span className={`badge badge-${issue.status}`}>
            {STATUS_LABELS[issue.status]}
          </span>
        </div>

        <p className="issue-desc">{issue.description}</p>

        <section className="comments-section" aria-label="Progress comments">
          <h3 style={{ margin: '0 0 8px', fontSize: '0.95rem' }}>
            Resolution Notes & Comments ({comments.length})
          </h3>

          {error && (
            <div className="alert-error" role="alert">
              {error}
            </div>
          )}

          {loading ? (
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Loading comments...
            </p>
          ) : comments.length === 0 ? (
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              No comments yet. Add a repair update or question below.
            </p>
          ) : (
            <div className="comment-list">
              {comments.map((c) => {
                const canDelete =
                  currentUser &&
                  (currentUser.role === 'STAFF' || currentUser.id === c.authorId);
                return (
                  <div key={c.id} className="comment-item">
                    <div className="comment-meta">
                      <span>
                        <strong>{c.author.name}</strong> ({c.author.role}) ·{' '}
                        {new Date(c.createdAt).toLocaleString()}
                      </span>
                      {canDelete && (
                        <button
                          type="button"
                          className="btn btn-sm btn-danger"
                          aria-label={`Delete comment by ${c.author.name}`}
                          onClick={() => void handleDeleteComment(c.id)}
                        >
                          <TrashIcon />
                        </button>
                      )}
                    </div>
                    <div style={{ fontSize: '0.875rem' }}>{c.content}</div>
                  </div>
                );
              })}
            </div>
          )}

          <form className="form-grid" onSubmit={handleAddComment} noValidate>
            <div className="field">
              <label htmlFor="new-comment-input">Add Comment</label>
              <textarea
                id="new-comment-input"
                className="textarea"
                rows={2}
                maxLength={500}
                placeholder={
                  currentUser
                    ? 'Share technician ETA or troubleshooting update...'
                    : 'Sign in to post a comment'
                }
                value={content}
                onChange={(e) => setContent(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" className="btn btn-primary btn-sm" disabled={submitting}>
                {submitting ? 'Posting...' : 'Post Comment'}
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
