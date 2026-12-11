import { hashPassword } from './lib/auth';
import { prisma } from './lib/prisma';

async function seed() {
  const forceReset = process.argv.includes('--reset');
  if (forceReset) {
    await prisma.auditLog.deleteMany();
    await prisma.maintenanceTask.deleteMany();
    await prisma.comment.deleteMany();
    await prisma.issue.deleteMany();
    await prisma.room.deleteMany();
    await prisma.user.deleteMany();
  }

  const count = await prisma.issue.count();
  if (count >= 10 && !forceReset) {
    console.log(`[seed] CampusFix Enterprise DB already populated (${count} issues).`);
    return;
  }

  if (count > 0 && count < 10) {
    // Upgrade small demo DB to full CampusFix Enterprise dataset
    await prisma.auditLog.deleteMany();
    await prisma.maintenanceTask.deleteMany();
    await prisma.comment.deleteMany();
    await prisma.issue.deleteMany();
    await prisma.room.deleteMany();
  }

  // 1. Seed 16 Classrooms & Labs across 4 Campus Buildings (Floors 1-4)
  const rooms = [
    { code: 'AL-101', building: 'Alpha', floor: 1, capacity: 80, roomType: 'Auditorium', equipment: 'Dual 4K Laser Projectors · 4x Daikin Cassette AC · Shure Wireless Mic · 80 Outlets', status: 'OPERATIONAL' },
    { code: 'AL-204', building: 'Alpha', floor: 2, capacity: 36, roomType: 'Lecture Hall', equipment: 'BenQ HDMI Projector · 2x Panasonic Inverter AC · Cisco Wi-Fi 6 AP · 36 Outlets', status: 'MAINTENANCE' },
    { code: 'AL-302', building: 'Alpha', floor: 3, capacity: 40, roomType: 'Seminar Room', equipment: 'Epson Laser Projector · 2x Daikin AC · Smart Glassboard · 40 Outlets', status: 'OPERATIONAL' },
    { code: 'AL-405', building: 'Alpha', floor: 4, capacity: 32, roomType: 'Language Lab', equipment: '75" Interactive Touch Display · Audio Console · 2x AC · 32 Headphone Stations', status: 'OPERATIONAL' },

    { code: 'BE-105', building: 'Beta', floor: 1, capacity: 45, roomType: 'Electronics Lab', equipment: 'Oscilloscope Benches · Isolated 3-Phase Breaker · 2x Daikin AC · Soldering Exhaust', status: 'OPERATIONAL' },
    { code: 'BE-205', building: 'Beta', floor: 2, capacity: 40, roomType: 'Lecture Hall', equipment: 'Epson Laser Projector · 2x Daikin Inverter AC · Aruba Wi-Fi 6 AP · 40 Outlets', status: 'OPERATIONAL' },
    { code: 'BE-301', building: 'Beta', floor: 3, capacity: 42, roomType: 'AI & Software Lab', equipment: 'Epson 4K Projector · 2x Daikin Inverter AC · Aruba Wi-Fi 6E AP · 44 UPS Outlets', status: 'MAINTENANCE' },
    { code: 'BE-403', building: 'Beta', floor: 4, capacity: 38, roomType: 'Cloud Systems Lab', equipment: 'Rack Lab Switch 10GbE · 2x Precision AC · Laser Projector · 40 Floor Sockets', status: 'OPERATIONAL' },

    { code: 'GA-108', building: 'Gamma', floor: 1, capacity: 120, roomType: 'Main Lecture Theater', equipment: 'Dual Christie Projectors · 6x Central HVAC Zones · 3x Aruba AP · 120 Sockets', status: 'OPERATIONAL' },
    { code: 'GA-202', building: 'Gamma', floor: 2, capacity: 45, roomType: 'Lecture Hall', equipment: 'Sony Laser Projector · 2x Mitsubishi AC · Wi-Fi 6 AP · Motorized Screen', status: 'OPERATIONAL' },
    { code: 'GA-306', building: 'Gamma', floor: 3, capacity: 40, roomType: 'Design Studio', equipment: 'Color-Calibrated 85" Display · Track Lighting · 2x Daikin AC · Drafting Tables', status: 'OPERATIONAL' },
    { code: 'GA-401', building: 'Gamma', floor: 4, capacity: 36, roomType: 'Lecture Hall', equipment: 'Epson HDMI Projector · 2x Panasonic AC · Aruba Wi-Fi 6 AP · 36 Outlets', status: 'MAINTENANCE' },

    { code: 'DE-102', building: 'Delta', floor: 1, capacity: 50, roomType: 'Maker & Robotics Hub', equipment: '3D Printer Array · Compressed Air Line · Industrial Exhaust · 3x Heavy AC', status: 'OPERATIONAL' },
    { code: 'DE-208', building: 'Delta', floor: 2, capacity: 34, roomType: 'Cybersecurity Lab', equipment: 'Isolated VLAN Rack · Dual Projectors · 2x Daikin AC · 34 UPS Workstations', status: 'OPERATIONAL' },
    { code: 'DE-304', building: 'Delta', floor: 3, capacity: 36, roomType: 'Startup Incubator', equipment: '86" Conference Board · Video Bar · 2x Inverter AC · Modular Pod Desks', status: 'OPERATIONAL' },
    { code: 'DE-402', building: 'Delta', floor: 4, capacity: 32, roomType: 'IoT & Embedded Lab', equipment: '75" Smart Display · Bench Power Supplies · Dedicated PoE Switch · 32 UPS Outlets', status: 'OPERATIONAL' },
  ];

  for (const r of rooms) {
    await prisma.room.upsert({
      where: { code: r.code },
      update: r,
      create: r,
    });
  }

  // 2. Seed 6 Realistic Campus Users (Students, Lecturers, Zone Technicians)
  const tung = await prisma.user.upsert({
    where: { email: 'tungmx@fpt.edu.vn' },
    update: {},
    create: {
      email: 'tungmx@fpt.edu.vn',
      name: 'Mai Xuân Tùng',
      passwordHash: hashPassword('123456'),
      role: 'STUDENT',
      department: 'Software Engineering K18',
    },
  });

  const lan = await prisma.user.upsert({
    where: { email: 'lantt@fpt.edu.vn' },
    update: {},
    create: {
      email: 'lantt@fpt.edu.vn',
      name: 'Trần Thảo Lan',
      passwordHash: hashPassword('123456'),
      role: 'STUDENT',
      department: 'AI & Data Science K18',
    },
  });

  const lecturer = await prisma.user.upsert({
    where: { email: 'khoanm.lecturer@fpt.edu.vn' },
    update: {},
    create: {
      email: 'khoanm.lecturer@fpt.edu.vn',
      name: 'TS. Nguyễn Minh Khoa',
      passwordHash: hashPassword('123456'),
      role: 'STUDENT',
      department: 'Faculty of Computing',
    },
  });

  const staffBao = await prisma.user.upsert({
    where: { email: 'staff@fpt.edu.vn' },
    update: {},
    create: {
      email: 'staff@fpt.edu.vn',
      name: 'Lê Quốc Bảo',
      passwordHash: hashPassword('123456'),
      role: 'STAFF',
      department: 'AV & Electrical Operations',
    },
  });

  const staffPhuc = await prisma.user.upsert({
    where: { email: 'phucnh.tech@fpt.edu.vn' },
    update: {},
    create: {
      email: 'phucnh.tech@fpt.edu.vn',
      name: 'Nguyễn Hoàng Phúc',
      passwordHash: hashPassword('123456'),
      role: 'STAFF',
      department: 'HVAC & Mechanical Zone',
    },
  });

  const staffHuy = await prisma.user.upsert({
    where: { email: 'huypg.net@fpt.edu.vn' },
    update: {},
    create: {
      email: 'huypg.net@fpt.edu.vn',
      name: 'Phạm Gia Huy',
      passwordHash: hashPassword('123456'),
      role: 'STAFF',
      department: 'Campus Network & IT Infra',
    },
  });

  const now = Date.now();
  const hoursAgo = (h: number) => new Date(now - h * 3600 * 1000);
  const daysAgo = (d: number) => new Date(now - d * 86400 * 1000);

  // 3. Seed 14 Rich Bilingual Campus Facility Tickets across 7 days
  const issuesSeed = [
    {
      title: 'Máy chiếu Epson 4K mất tín hiệu HDMI liên tục mỗi 3 phút',
      description: 'Cổng HDMI âm tường tại bục giảng phòng BE-301 bị lỏng hoặc bộ kéo dài cáp quang HDMI suy hao khi cắm MacBook / ThinkPad.',
      room: 'BE-301',
      assetCode: 'PRJ-BE301-01',
      category: 'PROJECTOR',
      priority: 'HIGH',
      slaHours: 4,
      upvotes: 14,
      aiTriageNote: 'AI Triage (92%): Class-blocking AV fault in AI Lab; inspect HDBaseT wall transmitter & test 2m bypass HDMI.',
      status: 'IN_PROGRESS',
      reporterId: tung.id,
      assigneeId: staffBao.id,
      createdAt: hoursAgo(2),
      updatedAt: hoursAgo(1),
    },
    {
      title: 'Điều hòa âm trần rò nước xuống dãy bàn đầu gần bục giảng',
      description: 'Dàn lạnh số 2 phòng AL-204 chảy nước thành giọt xuống ổ cắm bàn học sinh, nguy cơ chập điện nếu không xử lý sớm.',
      room: 'AL-204',
      assetCode: 'HVAC-AL204-02',
      category: 'HVAC',
      priority: 'HIGH',
      slaHours: 4,
      upvotes: 11,
      aiTriageNote: 'AI Triage (95%): Water leak near electrical desk zone; escalated HIGH (4h SLA). Clear condensate drain pump.',
      status: 'OPEN',
      reporterId: lecturer.id,
      assigneeId: null,
      createdAt: hoursAgo(1.5),
      updatedAt: hoursAgo(1.5),
    },
    {
      title: 'Ổ cắm âm sàn dãy bàn 4 phát tia lửa nhẹ khi cắm sạc laptop',
      description: 'Hộp điện âm sàn vị trí 4B phòng GA-401 bị lỏng lá đồng tiếp xúc, đã tạm dán giấy cảnh báo sinh viên không sử dụng.',
      room: 'GA-401',
      assetCode: 'ELC-GA401-FB4',
      category: 'ELECTRICAL',
      priority: 'HIGH',
      slaHours: 4,
      upvotes: 9,
      aiTriageNote: 'AI Triage (96%): Electrical arcing hazard; isolate sub-breaker MCB-4B immediately before socket replacement.',
      status: 'IN_PROGRESS',
      reporterId: lan.id,
      assigneeId: staffBao.id,
      createdAt: hoursAgo(3),
      updatedAt: hoursAgo(0.5),
    },
    {
      title: 'Wi-Fi 6E Access Point mất kết nối DHCP khi lớp đông trên 35 máy',
      description: 'Đèn LED trên Aruba AP phòng BE-403 chuyển màu cam nhấp nháy trong giờ thực hành Cloud, ping gateway timeout 40%.',
      room: 'BE-403',
      assetCode: 'NET-BE403-AP1',
      category: 'NETWORK',
      priority: 'HIGH',
      slaHours: 4,
      upvotes: 16,
      aiTriageNote: 'AI Triage (91%): High-density lab connectivity drop; verify VLAN DHCP pool exhaustion and PoE+ switch wattage.',
      status: 'OPEN',
      reporterId: tung.id,
      assigneeId: staffHuy.id,
      createdAt: daysAgo(1),
      updatedAt: hoursAgo(5),
    },
    {
      title: 'Màn chiếu điện tự động kẹt ở 1/2 hành trình không kéo hết xuống',
      description: 'Rơ-le công tắc màn chiếu phòng GA-202 kêu tạch nhưng mô-tơ dừng giữa chừng khiến slide bị cắt nửa dưới.',
      room: 'GA-202',
      assetCode: 'AV-GA202-SCR',
      category: 'PROJECTOR',
      priority: 'MEDIUM',
      slaHours: 24,
      upvotes: 5,
      aiTriageNote: 'AI Triage (87%): Motorized screen limit-switch drift; recalibrate lower limit screw.',
      status: 'IN_PROGRESS',
      reporterId: lecturer.id,
      assigneeId: staffBao.id,
      createdAt: daysAgo(1),
      updatedAt: hoursAgo(8),
    },
    {
      title: 'Hai máy lạnh trung tâm hội trường GA-108 không mát (báo lỗi U4)',
      description: 'Nhiệt độ phòng tăng lên 30°C vào ca chiều dù remote đặt 20°C; màn hình điều khiển gắn tường nháy mã U4.',
      room: 'GA-108',
      assetCode: 'HVAC-GA108-Z3',
      category: 'HVAC',
      priority: 'HIGH',
      slaHours: 4,
      upvotes: 22,
      aiTriageNote: 'AI Triage (94%): Daikin U4 inter-unit communication fault in 120-seat hall; inspect outdoor VRV control bus.',
      status: 'RESOLVED',
      reporterId: tung.id,
      assigneeId: staffPhuc.id,
      createdAt: daysAgo(2),
      updatedAt: daysAgo(1),
    },
    {
      title: 'Bản lề cửa chính phòng Lab DE-208 bị xệ, khóa từ không tự sập',
      description: 'Cửa kính thủy lực đóng chậm và lệch chốt khóa từ kiểm soát ra vào phòng Cybersecurity Lab.',
      room: 'DE-208',
      assetCode: 'FUR-DE208-DR1',
      category: 'FURNITURE',
      priority: 'MEDIUM',
      slaHours: 24,
      upvotes: 4,
      aiTriageNote: 'AI Triage (85%): Floor-spring hydraulic hinge alignment needed to restore magnetic access lock.',
      status: 'OPEN',
      reporterId: lan.id,
      assigneeId: null,
      createdAt: daysAgo(2),
      updatedAt: daysAgo(2),
    },
    {
      title: 'Dàn đèn LED panel dãy giữa phòng AL-302 nhấp nháy gây mỏi mắt',
      description: '3 máng đèn LED 600x600 ở giữa lớp chớp liên tục sau 15 phút bật công tắc.',
      room: 'AL-302',
      assetCode: 'ELC-AL302-L04',
      category: 'ELECTRICAL',
      priority: 'MEDIUM',
      slaHours: 24,
      upvotes: 7,
      aiTriageNote: 'AI Triage (89%): Failing constant-current LED driver; swap 40W driver module.',
      status: 'RESOLVED',
      reporterId: lan.id,
      assigneeId: staffBao.id,
      createdAt: daysAgo(3),
      updatedAt: daysAgo(2),
    },
    {
      title: 'Switch mạng bàn thực hành hàng 2 mất nguồn PoE cho bộ kit IoT',
      description: '8 cổng RJ45 trên sub-switch bàn thực hành số 2 phòng DE-402 không cấp nguồn cho board Raspberry Pi PoE.',
      room: 'DE-402',
      assetCode: 'NET-DE402-SW2',
      category: 'NETWORK',
      priority: 'MEDIUM',
      slaHours: 24,
      upvotes: 6,
      aiTriageNote: 'AI Triage (90%): Lab bench PoE budget exceeded or PSU fault; test 54V DC rail.',
      status: 'IN_PROGRESS',
      reporterId: tung.id,
      assigneeId: staffHuy.id,
      createdAt: daysAgo(3),
      updatedAt: daysAgo(1),
    },
    {
      title: '4 ghế xoay sinh viên gãy tay vịn và kẹt bánh xe ở hàng cuối',
      description: 'Ghế lưới xoay tại dãy cuối phòng BE-301 bị sụt ben hơi và gãy ốc tay vịn bên phải.',
      room: 'BE-301',
      assetCode: 'FUR-BE301-CH9',
      category: 'FURNITURE',
      priority: 'LOW',
      slaHours: 72,
      upvotes: 3,
      status: 'OPEN',
      reporterId: tung.id,
      assigneeId: null,
      createdAt: daysAgo(4),
      updatedAt: daysAgo(4),
    },
    {
      title: 'Micro không dây hội trường AL-101 bị hú và sụt pin sau 20 phút',
      description: 'Bộ thu Shure kênh B báo sóng RF yếu và pin sạc AA bên trong không giữ điện.',
      room: 'AL-101',
      assetCode: 'AV-AL101-MIC2',
      category: 'PROJECTOR',
      priority: 'MEDIUM',
      slaHours: 24,
      upvotes: 8,
      status: 'RESOLVED',
      reporterId: lecturer.id,
      assigneeId: staffBao.id,
      createdAt: daysAgo(5),
      updatedAt: daysAgo(4),
    },
    {
      title: 'Hệ thống hút khói hàn phòng thực hành điện tử BE-105 kêu to bất thường',
      description: 'Quạt hút khí bàn hàn thiếc rung mạnh do bám bụi cánh quạt hoặc mòn bạc đạn.',
      room: 'BE-105',
      assetCode: 'HVAC-BE105-EX1',
      category: 'HVAC',
      priority: 'MEDIUM',
      slaHours: 24,
      upvotes: 5,
      status: 'RESOLVED',
      reporterId: lecturer.id,
      assigneeId: staffPhuc.id,
      createdAt: daysAgo(5),
      updatedAt: daysAgo(3),
    },
    {
      title: 'Mặt bảng kính từ phòng Startup Incubator DE-304 bị bung keo góc dưới',
      description: 'Trụ inox đỡ góc dưới bên trái bảng kính bị lỏng ốc âm tường.',
      room: 'DE-304',
      assetCode: 'FUR-DE304-WB1',
      category: 'FURNITURE',
      priority: 'LOW',
      slaHours: 72,
      upvotes: 2,
      status: 'RESOLVED',
      reporterId: lan.id,
      assigneeId: staffPhuc.id,
      createdAt: daysAgo(6),
      updatedAt: daysAgo(5),
    },
    {
      title: 'Mất điện toàn bộ cụm ổ cắm bàn máy in 3D sau khi bật 4 máy cùng lúc',
      description: 'Aptomat nhánh C20 tại tủ điện phụ phòng DE-102 nhảy liên tục khi gia nhiệt bàn in.',
      room: 'DE-102',
      assetCode: 'ELC-DE102-MCB2',
      category: 'ELECTRICAL',
      priority: 'HIGH',
      slaHours: 4,
      upvotes: 10,
      status: 'RESOLVED',
      reporterId: tung.id,
      assigneeId: staffBao.id,
      createdAt: daysAgo(6),
      updatedAt: daysAgo(6),
    },
  ];

  const createdIssues = [];
  for (const item of issuesSeed) {
    const created = await prisma.issue.create({ data: item });
    createdIssues.push(created);
  }

  // 4. Seed Realistic Technician & Reporter Resolution Threads
  await prisma.comment.createMany({
    data: [
      {
        issueId: createdIssues[0].id,
        authorId: staffBao.id,
        content: 'Đã đo suy hao cáp âm tường BE-301: đầu bấm HDBaseT bị oxy hóa. Đang thay bộ extender mới trong giờ nghỉ trưa 12:15.',
      },
      {
        issueId: createdIssues[0].id,
        authorId: tung.id,
        content: 'Cảm ơn anh Bảo! Tạm thời lớp em dùng dây HDMI 3m dự phòng nối trực tiếp thì lên hình ổn định.',
      },
      {
        issueId: createdIssues[1].id,
        authorId: lecturer.id,
        content: 'Nhờ đội kỹ thuật ưu tiên xử lý trước ca học 13:30 vì nước nhỏ gần ổ điện bàn đầu.',
      },
      {
        issueId: createdIssues[2].id,
        authorId: staffBao.id,
        content: 'Đã ngắt MCB nhánh 4B tại tủ điện tầng 4 tòa Gamma để đảm bảo an toàn; chuẩn bị thay đế ổ cắm Sino/Panasonic mới.',
      },
      {
        issueId: createdIssues[3].id,
        authorId: staffHuy.id,
        content: 'Kiểm tra controller Aruba thấy subnet /25 bị đầy lease time 8h; đang mở rộng pool lên /24 và giảm lease xuống 2h.',
      },
      {
        issueId: createdIssues[5].id,
        authorId: staffPhuc.id,
        content: 'Đã reset nguồn bus điều khiển dàn nóng VRV sân thượng Gamma và thay cầu chì tín hiệu F2. Nhiệt độ phòng đã đạt 23°C ổn định.',
      },
    ],
  });

  // 5. Seed 6 Preventive Maintenance & Equipment Asset Schedules
  await prisma.maintenanceTask.createMany({
    data: [
      {
        title: 'Vệ sinh lưới lọc & thông đường ống thoát nước 24 máy lạnh tòa Alpha',
        room: 'AL-204',
        assetCode: 'PM-HVAC-ALPHA-Q4',
        category: 'HVAC',
        technician: 'Nguyễn Hoàng Phúc',
        scheduledDate: '2026-12-12 · 07:30',
        status: 'IN_PROGRESS',
        notes: 'Ưu tiên tầng 2 và tầng 3 trước đợt thi cuối kỳ.',
      },
      {
        title: 'Đo kiểm tuổi thọ bóng Laser & cân chỉnh hội tụ máy chiếu tòa Beta',
        room: 'BE-301',
        assetCode: 'PM-AV-BETA-12',
        category: 'PROJECTOR',
        technician: 'Lê Quốc Bảo',
        scheduledDate: '2026-12-13 · 13:00',
        status: 'SCHEDULED',
        notes: 'Thay cáp HDMI 2.1 chống nhiễu cho các phòng AI Lab.',
      },
      {
        title: 'Siết đầu cốt & đo nhiệt ảnh hồng ngoại tủ điện tầng 1–4 tòa Gamma',
        room: 'GA-401',
        assetCode: 'PM-ELC-GAMMA-09',
        category: 'ELECTRICAL',
        technician: 'Lê Quốc Bảo',
        scheduledDate: '2026-12-14 · 08:00',
        status: 'SCHEDULED',
        notes: 'Kiểm tra toàn bộ hộp điện âm sàn giảng đường lớn.',
      },
      {
        title: 'Nâng cấp firmware ArubaOS & tối ưu kênh sóng 6GHz cho 16 phòng Lab',
        room: 'BE-403',
        assetCode: 'PM-NET-CAMPUS-W50',
        category: 'NETWORK',
        technician: 'Phạm Gia Huy',
        scheduledDate: '2026-12-15 · 21:00',
        status: 'SCHEDULED',
        notes: 'Thực hiện ngoài giờ học để không gián đoạn truy cập LMS.',
      },
      {
        title: 'Bảo dưỡng bản lề thủy lực & hệ thống khóa từ phòng Lab tòa Delta',
        room: 'DE-208',
        assetCode: 'PM-FUR-DELTA-04',
        category: 'FURNITURE',
        technician: 'Nguyễn Hoàng Phúc',
        scheduledDate: '2026-12-11 · 16:30',
        status: 'SCHEDULED',
        notes: 'Tra dầu cơ cấu đóng tự động và căn chỉnh nam châm điện.',
      },
      {
        title: 'Tách lộ điện riêng C32 cho cụm máy in 3D Maker Hub DE-102',
        room: 'DE-102',
        assetCode: 'PM-ELC-DE102-DONE',
        category: 'ELECTRICAL',
        technician: 'Lê Quốc Bảo',
        scheduledDate: '2026-12-08 · 09:00',
        status: 'COMPLETED',
        notes: 'Đã nghiệm thu tải thực tế 4.8kW liên tục trong 3 giờ.',
      },
    ],
  });

  // 6. Seed Rich Operational Audit Trail
  await prisma.auditLog.createMany({
    data: [
      {
        action: 'ISSUE_CREATED',
        entityType: 'Issue',
        entityId: createdIssues[0].id,
        actorName: tung.name,
        details: '[BE-301] Reported Projector HDMI signal drop (PRJ-BE301-01 · HIGH · SLA 4h)',
      },
      {
        action: 'TECHNICIAN_ASSIGNED',
        entityType: 'Issue',
        entityId: createdIssues[0].id,
        actorName: staffBao.name,
        details: 'Lê Quốc Bảo claimed [BE-301] PRJ-BE301-01 -> transitioned to IN_PROGRESS',
      },
      {
        action: 'AI_TRIAGE_ESCALATION',
        entityType: 'Issue',
        entityId: createdIssues[1].id,
        actorName: 'Smart Triage Engine',
        details: '[AL-204] Escalated water leak near desk outlets to HIGH priority (4h SLA)',
      },
      {
        action: 'TECHNICIAN_ASSIGNED',
        entityType: 'Issue',
        entityId: createdIssues[2].id,
        actorName: staffBao.name,
        details: 'Lê Quốc Bảo isolated floor sub-breaker MCB-4B in room GA-401',
      },
      {
        action: 'MAINTENANCE_SCHEDULED',
        entityType: 'MaintenanceTask',
        entityId: 1,
        actorName: staffPhuc.name,
        details: 'Scheduled Q4 HVAC Drain & Filter Preventive Maintenance across Alpha Building',
      },
      {
        action: 'STATUS_CHANGED',
        entityType: 'Issue',
        entityId: createdIssues[5].id,
        actorName: staffPhuc.name,
        details: '[GA-108] Central HVAC VRV U4 fault verified RESOLVED within 4h SLA',
      },
      {
        action: 'SECURITY_POLICY_ACTIVE',
        entityType: 'System',
        entityId: 1,
        actorName: 'Mai Xuân Tùng (DevOps)',
        details: 'Enforced CSP/nosniff headers, scrypt+timingSafeEqual auth & sliding-window login throttle',
      },
    ],
  });

  console.log('[seed] Populated CampusFix Enterprise dataset: 16 classrooms, 6 users, 14 issues, 6 maintenance tasks & audit trail.');
}

seed()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
