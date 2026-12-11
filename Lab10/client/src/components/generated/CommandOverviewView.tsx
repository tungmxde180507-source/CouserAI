import { useI18n } from '../../i18n';
import {
  type AnalyticsOverview,
  type Issue,
  type IssueCategory,
} from '../../types';
import { ClockIcon, MapBlueprintIcon, PlusIcon, SparklesIcon } from '../Icons';

interface Props {
  analytics: AnalyticsOverview | null;
  issues: Issue[];
  onSelectIssue: (issue: Issue) => void;
  onJumpToBuilding: (building: string) => void;
  onOpenReportModal: () => void;
}

const CAT_COLORS: Record<IssueCategory, string> = {
  PROJECTOR: '#3b82f6',
  HVAC: '#06b6d4',
  ELECTRICAL: '#ef4444',
  NETWORK: '#8b5cf6',
  FURNITURE: '#f59e0b',
};

export function CommandOverviewView({
  analytics,
  issues,
  onSelectIssue,
  onJumpToBuilding,
  onOpenReportModal,
}: Props) {
  const { lang, t } = useI18n();
  const isVi = lang === 'vi';
  const urgentIssues = issues
    .filter((i) => i.status !== 'RESOLVED' && i.priority === 'HIGH')
    .slice(0, 4);

  const trend = analytics?.trend7d ?? [
    { label: 'D-6', reported: 2, resolved: 1 },
    { label: 'D-5', reported: 2, resolved: 2 },
    { label: 'D-4', reported: 1, resolved: 1 },
    { label: 'D-3', reported: 2, resolved: 1 },
    { label: 'D-2', reported: 2, resolved: 1 },
    { label: 'D-1', reported: 2, resolved: 0 },
    { label: 'Today', reported: 3, resolved: 0 },
  ];

  const maxTrend = Math.max(4, ...trend.map((d) => Math.max(d.reported, d.resolved)));
  const chartW = 500;
  const chartH = 148;
  const padX = 28;
  const padY = 18;
  const innerW = chartW - padX * 2;
  const innerH = chartH - padY * 2;

  const toCoords = (key: 'reported' | 'resolved') =>
    trend.map((pt, idx) => {
      const x = padX + (idx / Math.max(1, trend.length - 1)) * innerW;
      const y = padY + innerH - (pt[key] / maxTrend) * innerH;
      return { x, y, val: pt[key], label: pt.label };
    });

  const repPts = toCoords('reported');
  const resPts = toCoords('resolved');
  const repLine = repPts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ');
  const repArea = `${repLine} L${repPts[repPts.length - 1].x},${padY + innerH} L${repPts[0].x},${padY + innerH} Z`;
  const resLine = resPts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ');

  // SVG Donut calculation
  const categories = Object.keys(t.categories) as IssueCategory[];
  const totalCat = Math.max(
    1,
    categories.reduce((sum, c) => sum + (analytics?.byCategory[c] ?? 0), 0),
  );
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  let cumulativeFraction = 0;

  const buildings = analytics?.byBuilding ?? {
    Alpha: { total: 3, open: 1, resolved: 2 },
    Beta: { total: 4, open: 3, resolved: 1 },
    Gamma: { total: 3, open: 2, resolved: 1 },
    Delta: { total: 4, open: 2, resolved: 2 },
  };

  return (
    <div className="analytics-layout" role="region" aria-label="Campus operations command overview">
      <div className="analytics-two-col">
        {/* 7-DAY AREA SVG TELEMETRY CHART */}
        <section className="issue-card">
          <div className="issue-header">
            <div>
              <h2 className="issue-title">
                {isVi
                  ? 'Lưu lượng Sự cố Mới & Tốc độ Xử lý 7 Ngày'
                  : '7-Day Incident Intake vs. Resolution Velocity'}
              </h2>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                {isVi
                  ? 'Xanh dương: Sự cố báo mới · Xanh lá: Đã xử lý đúng hạn SLA'
                  : 'Blue: Reported tickets · Emerald: Verified resolved within SLA'}
              </span>
            </div>
            <button type="button" className="btn btn-sm btn-primary" onClick={onOpenReportModal}>
              <PlusIcon />
              {isVi ? 'Báo sự cố mới' : 'New Ticket'}
            </button>
          </div>

          <svg
            viewBox={`0 0 ${chartW} ${chartH}`}
            width="100%"
            height="165"
            role="img"
            aria-label="7-day incident intake and resolution trend chart"
          >
            <defs>
              <linearGradient id="intakeAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.02" />
              </linearGradient>
            </defs>
            {[0, 0.5, 1].map((step) => {
              const y = padY + innerH * step;
              return (
                <line
                  key={step}
                  x1={padX}
                  y1={y}
                  x2={chartW - padX}
                  y2={y}
                  stroke="var(--border-subtle)"
                  strokeDasharray="3 3"
                />
              );
            })}
            <path d={repArea} fill="url(#intakeAreaGrad)" />
            <path d={repLine} fill="none" stroke="#3b82f6" strokeWidth="2.5" strokeLinecap="round" />
            <path d={resLine} fill="none" stroke="#10b981" strokeWidth="2.2" strokeDasharray="5 3" strokeLinecap="round" />

            {repPts.map((p) => (
              <g key={p.label}>
                <circle cx={p.x} cy={p.y} r="3.6" fill="#3b82f6" />
                <text
                  x={p.x}
                  y={chartH - 3}
                  textAnchor="middle"
                  fontSize="10"
                  fill="var(--text-muted)"
                >
                  {p.label}
                </text>
              </g>
            ))}
          </svg>
        </section>

        {/* EQUIPMENT CATEGORY SVG DONUT RING */}
        <section className="issue-card">
          <h2 className="issue-title">
            {isVi ? 'Phân bổ Sự cố theo Thiết bị' : 'Equipment Fault Distribution'}
          </h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap', marginTop: 4 }}>
            <svg width="132" height="132" viewBox="0 0 132 132" role="img" aria-label="Category breakdown donut chart">
              <circle
                cx="66"
                cy="66"
                r={radius}
                fill="none"
                stroke="var(--bg-elevated)"
                strokeWidth="16"
              />
              {categories.map((cat) => {
                const count = analytics?.byCategory[cat] ?? 0;
                const frac = count / totalCat;
                const dash = frac * circumference;
                const offset = -cumulativeFraction * circumference;
                cumulativeFraction += frac;
                return (
                  <circle
                    key={cat}
                    cx="66"
                    cy="66"
                    r={radius}
                    fill="none"
                    stroke={CAT_COLORS[cat]}
                    strokeWidth="16"
                    strokeDasharray={`${dash} ${circumference - dash}`}
                    strokeDashoffset={offset}
                    transform="rotate(-90 66 66)"
                  />
                );
              })}
              <text
                x="66"
                y="63"
                textAnchor="middle"
                fontSize="18"
                fontWeight="700"
                fill="var(--text-primary)"
              >
                {analytics?.totals.issues ?? issues.length}
              </text>
              <text
                x="66"
                y="79"
                textAnchor="middle"
                fontSize="9.5"
                fill="var(--text-muted)"
              >
                TOTAL
              </text>
            </svg>

            <div style={{ display: 'grid', gap: 6, flex: 1, minWidth: 160 }}>
              {categories.map((cat) => {
                const count = analytics?.byCategory[cat] ?? 0;
                const pct = Math.round((count / totalCat) * 100);
                return (
                  <div
                    key={cat}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      fontSize: '0.8rem',
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                      <span
                        style={{
                          width: 9,
                          height: 9,
                          borderRadius: 2,
                          background: CAT_COLORS[cat],
                          display: 'inline-block',
                        }}
                      />
                      {t.categories[cat]}
                    </span>
                    <strong style={{ fontVariantNumeric: 'tabular-nums' }}>
                      {count} ({pct}%)
                    </strong>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {/* 4-BUILDING HEALTH HEATMAP MATRIX */}
      <section className="issue-card">
        <div className="issue-header">
          <h2 className="issue-title">
            {isVi
              ? 'Ma trận Sức khỏe 4 Tòa nhà Học thuật'
              : 'Campus Building Readiness Matrix (4 Academic Complexes)'}
          </h2>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            {isVi
              ? 'Nhấn vào từng tòa nhà để mở Bản vẽ mặt bằng CAD SVG 4 tầng'
              : 'Click any building to open its Interactive 4-Floor SVG Blueprint'}
          </span>
        </div>
        <div className="stats-grid" style={{ marginBottom: 0 }}>
          {Object.entries(buildings).map(([bldg, stat]) => {
            const healthy = stat.open === 0;
            return (
              <div key={bldg} className="stat-card" style={{ gap: 10 }}>
                <div className="stat-card-top">
                  <strong>{isVi ? `Tòa ${bldg}` : `${bldg} Building`}</strong>
                  <span className={`badge ${healthy ? 'badge-RESOLVED' : 'badge-IN_PROGRESS'}`}>
                    {healthy
                      ? isVi
                        ? 'Ổn định'
                        : 'Optimal'
                      : isVi
                        ? `${stat.open} Đang mở`
                        : `${stat.open} Active`}
                  </span>
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  {isVi ? 'Tổng ghi nhận' : 'Total logged'}: <strong>{stat.total}</strong> ·{' '}
                  {isVi ? 'Đã xong' : 'Resolved'}: <strong>{stat.resolved}</strong>
                </div>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => onJumpToBuilding(bldg)}
                >
                  <MapBlueprintIcon />
                  {isVi ? `Mở bản vẽ tòa ${bldg}` : `Open ${bldg} Floor Blueprint`}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      <div className="analytics-two-col">
        {/* URGENT 4H SLA DISPATCH QUEUE */}
        <section className="issue-card">
          <div className="issue-header">
            <h2 className="issue-title">
              {isVi ? 'Hàng đợi Khẩn cấp SLA 4 Giờ' : 'Critical 4h-SLA Escalation Queue'}
            </h2>
            <span className="badge badge-OPEN">
              {urgentIssues.length} {isVi ? 'Ưu tiên Cao' : 'High Priority'}
            </span>
          </div>
          {urgentIssues.length === 0 ? (
            <p className="issue-desc">Zero unresolved high-priority tickets across campus.</p>
          ) : (
            <div className="comment-list" style={{ margin: 0 }}>
              {urgentIssues.map((item) => (
                <div
                  key={item.id}
                  className="comment-item"
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 10,
                  }}
                >
                  <div>
                    <div className="issue-title-group" style={{ marginBottom: 3 }}>
                      <span className="room-chip">{item.room}</span>
                      {item.assetCode && <span className="asset-chip">{item.assetCode}</span>}
                      <span className={`badge badge-${item.status}`}>
                        {t.statuses[item.status]}
                      </span>
                    </div>
                    <strong style={{ fontSize: '0.86rem' }}>{item.title}</strong>
                    {item.aiTriageNote && (
                      <div
                        style={{
                          fontSize: '0.76rem',
                          color: 'var(--accent-primary)',
                          marginTop: 2,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 5,
                        }}
                      >
                        <SparklesIcon />
                        <span>{item.aiTriageNote}</span>
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => onSelectIssue(item)}
                  >
                    <ClockIcon /> Inspect
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* TECHNICIAN WORKLOAD LEADERBOARD */}
        <section className="issue-card">
          <h2 className="issue-title">
            {isVi ? 'Khối lượng Điều phối Kỹ thuật viên' : 'Technician Dispatch & SLA Workload'}
          </h2>
          {!analytics?.technicianWorkload?.length ? (
            <p className="issue-desc">No technician assignments recorded yet.</p>
          ) : (
            <div className="comment-list" style={{ margin: 0 }}>
              {analytics.technicianWorkload.map((tech) => {
                const initials = tech.name
                  .split(' ')
                  .slice(-2)
                  .map((w) => w[0])
                  .join('')
                  .toUpperCase();
                return (
                  <div
                    key={tech.name}
                    className="comment-item"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span className="avatar-circle">{initials}</span>
                      <div>
                        <strong style={{ fontSize: '0.86rem' }}>{tech.name}</strong>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          Active: {tech.active} · Resolved: {tech.resolved}
                        </div>
                      </div>
                    </div>
                    <span className="badge badge-meta">{tech.total} Assigned</span>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
