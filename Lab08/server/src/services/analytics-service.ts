import { prisma } from '../lib/prisma';

export async function getAnalyticsOverview() {
  const [issues, roomsCount, recentAuditLogs] = await Promise.all([
    prisma.issue.findMany({
      select: {
        id: true,
        room: true,
        category: true,
        priority: true,
        status: true,
        slaHours: true,
        upvotes: true,
        createdAt: true,
        updatedAt: true,
      },
    }),
    prisma.room.count(),
    prisma.auditLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 15,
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

  let overdueCount = 0;
  const now = Date.now();

  for (const issue of issues) {
    byCategory[issue.category] = (byCategory[issue.category] ?? 0) + 1;
    byStatus[issue.status] = (byStatus[issue.status] ?? 0) + 1;
    byPriority[issue.priority] = (byPriority[issue.priority] ?? 0) + 1;

    if (issue.status !== 'RESOLVED') {
      const deadlineMs = issue.createdAt.getTime() + issue.slaHours * 3600 * 1000;
      if (now > deadlineMs) {
        overdueCount += 1;
      }
    }
  }

  const total = issues.length;
  const resolved = byStatus.RESOLVED ?? 0;
  const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : 100;

  return {
    totals: {
      issues: total,
      open: byStatus.OPEN ?? 0,
      inProgress: byStatus.IN_PROGRESS ?? 0,
      resolved,
      overdueSla: overdueCount,
      resolutionRate,
      monitoredRooms: roomsCount,
    },
    byCategory,
    byStatus,
    byPriority,
    recentAuditLogs,
  };
}
