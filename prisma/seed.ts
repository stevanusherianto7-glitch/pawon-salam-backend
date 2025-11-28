import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create employees with real Pawon Salam data
  const employees = [
    {
      name: 'Super Admin',
      phone: '081234567890',
      email: 'admin@pawonsalam.com',
      pin: await bcrypt.hash('1234', 10),
      role: 'SUPER_ADMIN',
      department: 'Management',
      isActive: true,
    },
    {
      name: 'Dr. Veronica Dhian Rusnasari SpPD, M.MRS',
      phone: '081325736911',
      email: 'owner@pawonsalam.com',
      pin: await bcrypt.hash('1111', 10),
      role: 'BUSINESS_OWNER',
      department: 'Management',
      isActive: true,
    },
    {
      name: 'Ana Jumnanik',
      phone: '085640028589',
      email: 'hr@pawonsalam.com',
      pin: await bcrypt.hash('2222', 10),
      role: 'HR_MANAGER',
      department: 'Human Resources',
      isActive: true,
    },
    {
      name: 'Wawan',
      phone: '085219481806',
      pin: await bcrypt.hash('3333', 10),
      role: 'RESTAURANT_MANAGER',
      department: 'Operations',
      isActive: true,
    },
    {
      name: 'Boston Endi Sitompul',
      phone: '082312398289',
      pin: await bcrypt.hash('4444', 10),
      role: 'FINANCE_MANAGER',
      department: 'Finance',
      isActive: true,
    },
    {
      name: 'Anto',
      phone: '082125265827',
      email: 'marketing@pawonsalam.com',
      pin: await bcrypt.hash('5555', 10),
      role: 'MARKETING_MANAGER',
      department: 'Marketing',
      isActive: true,
    },
    // Real Pawon Salam Staff
    {
      name: 'Ardian',
      phone: '081313042461',
      pin: await bcrypt.hash('6666', 10),
      role: 'EMPLOYEE',
      department: 'Kitchen',
      area: 'BOH',
      isActive: true,
    },
    {
      name: 'Farhan',
      phone: '082117055306',
      pin: await bcrypt.hash('7777', 10),
      role: 'EMPLOYEE',
      department: 'Service',
      area: 'FOH',
      isActive: true,
    },
    {
      name: 'Imam',
      phone: '083872098579',
      pin: await bcrypt.hash('8888', 10),
      role: 'EMPLOYEE',
      department: 'Kitchen',
      area: 'BOH',
      isActive: true,
    },
    {
      name: 'Fauzan',
      phone: '088802116155',
      pin: await bcrypt.hash('9999', 10),
      role: 'EMPLOYEE',
      department: 'Service',
      area: 'FOH',
      isActive: true,
    },
    {
      name: 'Andi',
      phone: '083116714646',
      pin: await bcrypt.hash('0000', 10),
      role: 'EMPLOYEE',
      department: 'Service',
      area: 'FOH',
      isActive: true,
    },
  ];

  const createdEmployees = [];
  for (const employee of employees) {
    const created = await prisma.employee.upsert({
      where: { phone: employee.phone },
      update: employee,
      create: employee,
    });
    createdEmployees.push(created);
  }

  console.log('✅ Employees seeded');

  // Create some attendance logs
  const attendanceLogs = [
    {
      employeeId: createdEmployees[6].id, // Ardian (Assisten Chef)
      date: '2024-12-01',
      checkInTime: '2024-12-01T10:05:00.000Z',
      checkOutTime: '2024-12-01T20:30:00.000Z',
    },
    {
      employeeId: createdEmployees[7].id, // Farhan (Waiter)
      date: '2024-12-01',
      checkInTime: '2024-12-01T09:50:00.000Z',
      checkOutTime: '2024-12-01T19:45:00.000Z',
    },
    {
      employeeId: createdEmployees[8].id, // Imam (Cook Helper)
      date: '2024-12-01',
      checkInTime: '2024-12-01T10:15:00.000Z',
      checkOutTime: '2024-12-01T20:00:00.000Z',
    },
  ];

  for (const log of attendanceLogs) {
    await prisma.attendanceLog.upsert({
      where: {
        employeeId_date: {
          employeeId: log.employeeId,
          date: log.date,
        },
      },
      update: log,
      create: log,
    });
  }

  console.log('✅ Attendance logs seeded');

  // Create some shifts for current month
  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth() + 1;
  const daysInMonth = new Date(currentYear, currentMonth, 0).getDate();

  const employeeIds = createdEmployees.slice(6).map(emp => emp.id); // Get employee IDs starting from index 6 (staff onwards)

  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${currentYear}-${String(currentMonth).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

    for (const employeeId of employeeIds) {
      let shiftType = 'OFF';
      const dayOfWeek = new Date(currentYear, currentMonth - 1, day).getDay();

      // Simple shift assignment logic
      if (dayOfWeek === 0 || dayOfWeek === 6) { // Weekend
        shiftType = Math.random() > 0.7 ? 'MORNING' : 'OFF';
      } else {
        const dayIndex = day % 3;
        if (dayIndex === 0) shiftType = 'MORNING';
        else if (dayIndex === 1) shiftType = 'MIDDLE';
        else shiftType = 'NIGHT';
      }

      if (shiftType !== 'OFF') {
        const startTime = shiftType === 'MORNING' ? '10:00' :
                         shiftType === 'MIDDLE' ? '11:00' : '09:00';
        const endTime = shiftType === 'MORNING' ? '20:00' :
                       shiftType === 'MIDDLE' ? '21:00' : '18:00';
        const color = shiftType === 'MORNING' ? '#10B981' :
                     shiftType === 'MIDDLE' ? '#F59E0B' : '#8B5CF6';

        await prisma.shiftAssignment.upsert({
          where: {
            employeeId_date: {
              employeeId,
              date: dateStr,
            },
          },
          update: {
            type: shiftType,
            startTime,
            endTime,
            color,
            isPublished: true,
          },
          create: {
            employeeId,
            date: dateStr,
            type: shiftType,
            startTime,
            endTime,
            color,
            isPublished: true,
          },
        });
      }
    }
  }

  console.log('✅ Shifts seeded');

  // Create some performance snapshots
  const performanceSnapshots = [
    {
      employeeId: createdEmployees[6].id, // Ardian (Assisten Chef)
      date: '2024-12-01',
      attendanceScore: 5.0,
      cleanlinessScore: 4.5,
      teamworkScore: 4.8,
      customerServiceScore: 4.2,
      overallScore: 4.6,
      notes: 'Kerja bagus hari ini, Ardian! Terus pertahankan kebersihan area kitchen.',
    },
    {
      employeeId: createdEmployees[7].id, // Farhan (Waiter)
      date: '2024-12-01',
      attendanceScore: 5.0,
      cleanlinessScore: 4.7,
      teamworkScore: 4.5,
      customerServiceScore: 4.9,
      overallScore: 4.8,
      notes: 'Pelayanan prima hari ini, Farhan! Customer sangat puas dengan service Anda.',
    },
  ];

  for (const snapshot of performanceSnapshots) {
    await prisma.dailyPerformanceSnapshot.upsert({
      where: {
        employeeId_date: {
          employeeId: snapshot.employeeId,
          date: snapshot.date,
        },
      },
      update: snapshot,
      create: snapshot,
    });
  }

  console.log('✅ Performance snapshots seeded');

  // Create some sample messages
  const messages = [
    {
      senderId: createdEmployees[0].id, // Super Admin
      content: 'Selamat datang di sistem manajemen karyawan Pawon Salam! Pastikan untuk check-in dan check-out tepat waktu.',
      audience: 'ALL_STAFF',
      readBy: JSON.stringify([createdEmployees[0].id]),
    },
    {
      senderId: createdEmployees[1].id, // Business Owner
      content: 'Meeting bulanan akan dilaksanakan hari Jumat pukul 10:00. Kehadiran wajib untuk semua manager.',
      audience: 'ALL_MANAGERS',
      readBy: JSON.stringify([createdEmployees[1].id]),
    },
  ];

  for (const message of messages) {
    await prisma.message.create({
      data: message,
    });
  }

  console.log('✅ Messages seeded');

  console.log('🎉 Database seeding completed!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
