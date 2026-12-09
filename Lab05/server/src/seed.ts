import { hashPassword } from './lib/auth';
import { prisma } from './lib/prisma';

async function seed() {
  const count = await prisma.issue.count();
  if (count > 0) {
    console.log(`[seed] Database already contains ${count} issues. Skipping seed.`);
    return;
  }

  const rooms = [
    {
      code: 'BE-301',
      building: 'Beta',
      floor: 3,
      capacity: 40,
      equipment: 'Epson Laser Projector · 2x Daikin Inverter AC · Aruba Wi-Fi 6 AP · 36 Outlets',
      status: 'OPERATIONAL',
    },
    {
      code: 'AL-204',
      building: 'Alpha',
      floor: 2,
      capacity: 35,
      equipment: 'BenQ HDMI Projector · 2x Panasonic AC · Cisco Wi-Fi 6 AP · 30 Outlets',
      status: 'MAINTENANCE',
    },
    {
      code: 'GA-108',
      building: 'Gamma',
      floor: 1,
      capacity: 60,
      equipment: 'Dual Lecture Projectors · 4x Cassette AC · 2x Wi-Fi 6 AP · 60 Floor Sockets',
      status: 'OPERATIONAL',
    },
    {
      code: 'DE-402',
      building: 'Delta',
      floor: 4,
      capacity: 32,
      equipment: '75-inch Smart Display · 2x Daikin AC · Dedicated Lab Switch · 32 UPS Outlets',
      status: 'OPERATIONAL',
    },
  ];

  for (const r of rooms) {
    await prisma.room.upsert({
      where: { code: r.code },
      update: {},
      create: r,
    });
  }

  const student = await prisma.user.upsert({
    where: { email: 'tungmx@fpt.edu.vn' },
    update: {},
    create: {
      email: 'tungmx@fpt.edu.vn',
      name: 'Mai Xuân Tùng',
      passwordHash: hashPassword('123456'),
      role: 'STUDENT',
    },
  });

  const staff = await prisma.user.upsert({
    where: { email: 'staff@fpt.edu.vn' },
    update: {},
    create: {
      email: 'staff@fpt.edu.vn',
      name: 'Lê Quốc Bảo (Facility Tech)',
      passwordHash: hashPassword('123456'),
      role: 'STAFF',
    },
  });

  const issue1 = await prisma.issue.create({
    data: {
      title: 'Projector HDMI loses signal every 5 minutes',
      description: 'Ceiling projector in BE-301 flickers and drops HDMI connection when connected to USB-C adapters.',
      room: 'BE-301',
      category: 'PROJECTOR',
      priority: 'HIGH',
      slaHours: 4,
      upvotes: 6,
      aiTriageNote: 'Matched PROJECTOR keywords; verify podium HDMI transmitter & spare 2m cable.',
      status: 'IN_PROGRESS',
      reporterId: student.id,
      assigneeId: staff.id,
    },
  });

  await prisma.comment.create({
    data: {
      content: 'Checked wall plate; replacing 10m HDMI cable at 13:30 break.',
      issueId: issue1.id,
      authorId: staff.id,
    },
  });

  await prisma.issue.create({
    data: {
      title: 'Front air conditioner dripping water near podium',
      description: 'Condensation drain appears clogged; front-left desk is wet.',
      room: 'AL-204',
      category: 'HVAC',
      priority: 'HIGH',
      slaHours: 4,
      upvotes: 4,
      aiTriageNote: 'Detected water leak risk; escalated to HIGH priority (4h SLA).',
      status: 'OPEN',
      reporterId: student.id,
    },
  });

  await prisma.issue.create({
    data: {
      title: 'Row 4 floor power socket has no power',
      description: 'Breaker for floor box 4B may have tripped.',
      room: 'GA-108',
      category: 'ELECTRICAL',
      priority: 'MEDIUM',
      slaHours: 24,
      upvotes: 2,
      status: 'RESOLVED',
      reporterId: staff.id,
      assigneeId: staff.id,
    },
  });

  await prisma.auditLog.createMany({
    data: [
      {
        action: 'ISSUE_CREATED',
        entityType: 'Issue',
        entityId: issue1.id,
        actorName: student.name,
        details: '[BE-301] Projector HDMI loses signal every 5 minutes (HIGH, SLA 4h)',
      },
      {
        action: 'TECHNICIAN_ASSIGNED',
        entityType: 'Issue',
        entityId: issue1.id,
        actorName: staff.name,
        details: 'Lê Quốc Bảo claimed ticket #1 in BE-301',
      },
    ],
  });

  console.log('[seed] Seeded 4 campus rooms, demo users, 3 issues, and audit logs.');
}

seed()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
