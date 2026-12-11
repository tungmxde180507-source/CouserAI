import { prisma } from '../lib/prisma';

function inferBuildingFromCode(roomCode: string): string {
  const prefix = roomCode.trim().toUpperCase().slice(0, 2);
  if (prefix === 'AL') return 'Alpha';
  if (prefix === 'BE') return 'Beta';
  if (prefix === 'GA') return 'Gamma';
  if (prefix === 'DE') return 'Delta';
  return 'Campus';
}

export async function getAnalyticsOverview() {
  const [issues, rooms, maintenanceCount, recentAuditLogs] = await Promise.all([
    prisma.issue.findMany({
      include: {
        assignee: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.room.findMany(),
    prisma.maintenanceTask.count(),
    prisma.auditLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 20,
    }),
  ]);

  const byCategory: Record<string, number> = {
    ELECTRICAL: 0,
    HVAC: 0,
    PROJECTOR: 0,
    NETWORK: 0,
    FURNITURE: 0,
  };
  const byStatus: Record<string, number> = {
    OPEN: 0,
    IN_PROGRESS: 0,
    RESOLVED: 0,
  };
  const byPriority: Record<string, number> = {
    HIGH: 0,
    MEDIUM: 0,
    LOW: 0,
  };
  const byBuilding: Record<string, { total: number; open: number; resolved: number }> = {
    Alpha: { total: 0, open: 0, resolved: 0 },
    Beta: { total: 0, open: 0, resolved: 0 },
    Gamma: { total: 0, open: 0, resolved: 0 },
    Delta: { total: 0, open: 0, resolved: 0 },
  };
  const technicianLoadMap = new Map<
    string,
    { name: string; active: number; resolved: number; total: number }
  >();

  const roomBuildingLookup = new Map(
    rooms.map((r) => [r.code.toUpperCase(), r.building]),
  );

  let overdueCount = 0;
  let totalUpvotes = 0;
  const now = Date.now();

  for (const issue of issues) {
    byCategory[issue.category] = (byCategory[issue.category] ?? 0) + 1;
    byStatus[issue.status] = (byStatus[issue.status] ?? 0) + 1;
    byPriority[issue.priority] = (byPriority[issue.priority] ?? 0) + 1;
    totalUpvotes += issue.upvotes ?? 0;

    const bldg =
      roomBuildingLookup.get(issue.room.toUpperCase()) ||
      inferBuildingFromCode(issue.room);
    if (!byBuilding[bldg]) {
      byBuilding[bldg] = { total: 0, open: 0, resolved: 0 };
    }
    byBuilding[bldg].total += 1;
    if (issue.status === 'RESOLVED') {
      byBuilding[bldg].resolved += 1;
    } else {
      byBuilding[bldg].open += 1;
    }

    if (issue.assignee) {
      const key = issue.assignee.email;
      const prev = technicianLoadMap.get(key) || {
        name: issue.assignee.name,
        active: 0,
        resolved: 0,
        total: 0,
      };
      prev.total += 1;
      if (issue.status === 'RESOLVED') prev.resolved += 1;
      else prev.active += 1;
      technicianLoadMap.set(key, prev);
    }

    if (issue.status !== 'RESOLVED') {
      const deadlineMs = issue.createdAt.getTime() + issue.slaHours * 3600 * 1000;
      if (now > deadlineMs) {
        overdueCount += 1;
      }
    }
  }

  // 7-day daily intake & resolution trend
  const trend7d: Array<{ label: string; reported: number; resolved: number }> = [];
  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date(now - offset * 86400 * 1000);
    const dayKey = d.toISOString().slice(0, 10);
    const shortLabel = `${d.getMonth() + 1}/${d.getDate()}`;
    const reported = issues.filter(
      (i) => i.createdAt.toISOString().slice(0, 10) === dayKey,
    ).length;
    const resolvedDay = issues.filter(
      (i) =>
        i.status === 'RESOLVED' && i.updatedAt.toISOString().slice(0, 10) === dayKey,
    ).length;
    trend7d.push({ label: shortLabel, reported, resolved: resolvedDay });
  }

  const total = issues.length;
  const resolved = byStatus.RESOLVED ?? 0;
  const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : 100;
  const slaComplianceRate =
    total > 0 ? Math.max(0, Math.round(((total - overdueCount) / total) * 100)) : 100;

  return {
    totals: {
      issues: total,
      open: byStatus.OPEN ?? 0,
      inProgress: byStatus.IN_PROGRESS ?? 0,
      resolved,
      overdueSla: overdueCount,
      resolutionRate,
      slaComplianceRate,
      monitoredRooms: rooms.length,
      maintenanceScheduled: maintenanceCount,
      totalUpvotes,
    },
    byCategory,
    byStatus,
    byPriority,
    byBuilding,
    technicianWorkload: Array.from(technicianLoadMap.values()).sort(
      (a, b) => b.total - a.total,
    ),
    trend7d,
    recentAuditLogs,
  };
}
