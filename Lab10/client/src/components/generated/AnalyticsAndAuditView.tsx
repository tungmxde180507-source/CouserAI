import { useI18n } from '../../i18n';
import {
  type AnalyticsOverview,
  type Issue,
  type IssueCategory,
} from '../../types';
import { DownloadIcon } from '../Icons';

interface Props {
  analytics: AnalyticsOverview | null;
  issues: Issue[];
}

function sanitizeCsvCell(raw: string): string {
  const escaped = raw.replace(/"/g, '""');
  const safe = /^[=+\-@]/.test(escaped) ? `'${escaped}` : escaped;
  return `"${safe}"`;
}

export function AnalyticsAndAuditView({ analytics, issues }: Props) {
  const { lang, t } = useI18n();
  const isVi = lang === 'vi';
  function handleExportCsv() {
    const header = [
      'ID',
      'Room',
      'Asset_Code',
      'Title',
      'Category',
      'Priority',
      'Status',
      'SLA_Hours',
      'Upvotes',
      'Created_At',
    ];
    const rows = issues.map((i) => [
      String(i.id),
      sanitizeCsvCell(i.room),
      sanitizeCsvCell(i.assetCode ?? ''),
      sanitizeCsvCell(i.title),
      i.category,
      i.priority,
      i.status,
      String(i.slaHours ?? 24),
      String(i.upvotes ?? 0),
      i.createdAt,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `campusfix-issues-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (!analytics) {
    return <div className="empty-state">Loading facility analytics...</div>;
  }

  const categories = Object.keys(t.categories) as IssueCategory[];
  const maxCategoryCount = Math.max(
    1,
    ...categories.map((cat) => analytics.byCategory[cat] ?? 0),
  );

  return (
    <div className="analytics-layout" role="region" aria-label="Facility analytics and audit log">
      <div className="analytics-two-col">
        <section className="issue-card">
          <div className="issue-header">
            <h2 className="issue-title">
              {isVi
                ? 'Phân bổ Sự cố theo Hạng mục Thiết bị'
                : 'Fault Distribution by Equipment Category'}
            </h2>
            <button type="button" className="btn btn-sm" onClick={handleExportCsv}>
              <DownloadIcon />
              {isVi ? `Xuất báo cáo CSV (${issues.length})` : `Export Sanitized CSV (${issues.length})`}
            </button>
          </div>

          <div style={{ display: 'grid', gap: 13, marginTop: 8 }}>
            {categories.map((cat) => {
              const count = analytics.byCategory[cat] ?? 0;
              const widthPct = Math.round((count / maxCategoryCount) * 100);
              return (
                <div key={cat}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '0.82rem',
                      marginBottom: 4,
                    }}
                  >
                    <span>{t.categories[cat]}</span>
                    <strong style={{ fontVariantNumeric: 'tabular-nums' }}>{count} tickets</strong>
                  </div>
                  <svg
                    width="100%"
                    height="11"
                    role="img"
                    aria-label={`${t.categories[cat]}: ${count} tickets`}
                  >
                    <rect
                      x="0"
                      y="0"
                      width="100%"
                      height="11"
                      rx="5.5"
                      fill="var(--bg-elevated)"
                    />
                    <rect
                      x="0"
                      y="0"
                      width={`${Math.max(widthPct, count > 0 ? 6 : 0)}%`}
                      height="11"
                      rx="5.5"
                      fill="var(--accent-primary)"
                    />
                  </svg>
                </div>
              );
            })}
          </div>
        </section>

        <section className="issue-card">
          <h2 className="issue-title">
            {isVi ? 'Chỉ số SLA & Hiệu suất Vận hành' : 'SLA & Campus Operational KPIs'}
          </h2>
          <div className="stats-grid" style={{ gridTemplateColumns: '1fr 1fr', marginBottom: 0 }}>
            <div className="stat-card">
              <div className="stat-label">SLA Compliance</div>
              <div className="stat-value">
                {analytics.totals.slaComplianceRate ?? analytics.totals.resolutionRate}%
              </div>
              <div className="stat-subtext">Target ≥ 90%</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Resolution Rate</div>
              <div className="stat-value">{analytics.totals.resolutionRate}%</div>
              <div className="stat-subtext">{analytics.totals.resolved} closed</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Monitored Rooms</div>
              <div className="stat-value">{analytics.totals.monitoredRooms}</div>
              <div className="stat-subtext">Alpha · Beta · Gamma · Delta</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Affected Student Votes</div>
              <div className="stat-value">{analytics.totals.totalUpvotes ?? 0}</div>
              <div className="stat-subtext">Impact priority signal</div>
            </div>
          </div>
        </section>
      </div>

      <section className="issue-card">
        <h2 className="issue-title">
          {isVi
            ? `Nhật ký Kiểm toán Vận hành Bất biến (${analytics.recentAuditLogs.length})`
            : `Immutable Operational Audit Trail (${analytics.recentAuditLogs.length})`}
        </h2>
        {analytics.recentAuditLogs.length === 0 ? (
          <p className="issue-desc">No audit events recorded yet.</p>
        ) : (
          <div className="comment-list" style={{ margin: 0 }}>
            {analytics.recentAuditLogs.map((log) => (
              <div key={log.id} className="comment-item">
                <div className="comment-meta">
                  <span>
                    <span className="room-chip" style={{ marginRight: 8 }}>
                      {log.action}
                    </span>
                    <strong>{log.actorName}</strong>
                  </span>
                  <span>{new Date(log.createdAt).toLocaleString()}</span>
                </div>
                <div style={{ fontSize: '0.85rem' }}>{log.details}</div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
