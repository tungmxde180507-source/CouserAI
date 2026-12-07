import { hashPassword } from './lib/auth';
import { prisma } from './lib/prisma';

async function seed() {
  const count = await prisma.issue.count();
  if (count > 0) {
    console.log(`[seed] Database already contains ${count} issues. Skipping seed.`);
    return;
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
      status: 'IN_PROGRESS',
      reporterId: student.id,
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
      status: 'RESOLVED',
      reporterId: staff.id,
    },
  });

  console.log('[seed] Seeded demo users (tungmx@fpt.edu.vn / staff@fpt.edu.vn, pw: 123456) and 3 campus issues.');
}

seed()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
