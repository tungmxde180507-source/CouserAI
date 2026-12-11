import { useI18n } from '../../i18n';
import {
  type AuthUser,
  type Issue,
  type IssueStatus,
} from '../../types';
import { ClockIcon, CommentIcon } from '../Icons';

interface Props {
  issues: Issue[];
  currentUser: AuthUser | null;
  onSelectIssue: (issue: Issue) => void;
  onTransitionStatus: (issue: Issue, next: IssueStatus) => Promise<void>;
}

const COLUMNS: IssueStatus[] = ['OPEN', 'IN_PROGRESS', 'RESOLVED'];

export function KanbanBoardView({
  issues,
  currentUser,
  onSelectIssue,
  onTransitionStatus,
}: Props) {
  const { lang, t } = useI18n();
  function canChange(issue: Issue): boolean {
    if (!currentUser) return false;
    return currentUser.role === 'STAFF' || issue.reporterId === currentUser.id;
  }

  return (
    <div className="kanban-grid" role="region" aria-label="Facility workflow kanban board">
      {COLUMNS.map((status, colIndex) => {
        const colItems = issues.filter((item) => item.status === status);
        return (
          <section key={status} className="kanban-column" aria-label={t.statuses[status]}>
            <header className="kanban-col-header">
              <span className={`badge badge-${status}`}>{t.statuses[status]}</span>
              <span className="kanban-count">{colItems.length}</span>
            </header>

            {colItems.length === 0 ? (
              <p className="kanban-empty">
                {lang === 'vi'
                  ? `Không có sự cố ở cột ${t.statuses[status]}`
                  : `No tickets in ${t.statuses[status]}`}
              </p>
            ) : (
              <div className="kanban-cards">
                {colItems.map((issue) => (
                  <article key={issue.id} className="kanban-card">
                    <div className="issue-title-group" style={{ justifyContent: 'space-between' }}>
                      <span className="room-chip">{issue.room}</span>
                      <span className="badge badge-meta">
                        <ClockIcon /> {issue.slaHours ?? 24}h · {issue.priority}
                      </span>
                    </div>

                    <h3 className="kanban-card-title">{issue.title}</h3>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {t.categories[issue.category]} ·{' '}
                      {issue.assignee
                        ? `${lang === 'vi' ? 'KTV' : 'Tech'}: ${issue.assignee.name}`
                        : t.unassigned}
                    </div>

                    <div className="kanban-card-actions">
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => onSelectIssue(issue)}
                      >
                        <CommentIcon /> {issue._count?.comments ?? 0}
                      </button>

                      {canChange(issue) && colIndex > 0 && (
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() =>
                            void onTransitionStatus(issue, COLUMNS[colIndex - 1])
                          }
                          aria-label={`Move ${issue.title} to ${t.statuses[COLUMNS[colIndex - 1]]}`}
                        >
                          ← {t.statuses[COLUMNS[colIndex - 1]]}
                        </button>
                      )}

                      {canChange(issue) && colIndex < COLUMNS.length - 1 && (
                        <button
                          type="button"
                          className="btn btn-sm btn-primary"
                          onClick={() =>
                            void onTransitionStatus(issue, COLUMNS[colIndex + 1])
                          }
                          aria-label={`Move ${issue.title} to ${t.statuses[COLUMNS[colIndex + 1]]}`}
                        >
                          {t.statuses[COLUMNS[colIndex + 1]]} →
                        </button>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
