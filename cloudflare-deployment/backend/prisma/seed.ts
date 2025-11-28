import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create employees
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
      name: 'Ahmad Rahman',
      phone: '081234567891',
      email: 'owner@pawonsalam.com',
      pin: await bcrypt.hash('1111', 10),
      role: 'BUSINESS_OWNER',
      department: 'Management',
      isActive: true,
    },
    {
      name: 'Siti Nurhaliza',
      phone: '081234567892',
      email: 'hr@pawonsalam.com',
      pin: await bcrypt.hash('2222', 10),
      role: 'HR_MANAGER',
      department: 'Human Resources',
      isActive: true,
    },
    {
      name: 'Budi Santoso',
      phone: '081234567893',
      pin: await bcrypt.hash('3333', 10),
      role: 'RESTAURANT_MANAGER',
      department: 'Operations',
      isActive: true,
    },
    {
      name: 'Rina Kartika',
      phone: '081234567894',
      pin: await bcrypt.hash('4444', 10),
      role: 'FINANCE_MANAGER',
      department: 'Finance',
      isActive: true,
    },
    {
      name: 'Ardian Putra',
      phone: '081234567895',
      pin: await bcrypt.hash('5555', 10),
      role: 'EMPLOYEE',
      department: 'Kitchen',
      area: 'BOH',
      birthDate: new Date('1995-06-15'),
      isActive: true,
    },
    {
      name: 'Maya Sari',
      phone: '081234567896',
      pin: await bcrypt.hash('6666', 10),
      role: 'EMPLOYEE',
      department: 'Service',
      area: 'FOH',
      birthDate: new Date('1998-03-22'),
      isActive: true,
    },
    {
      name: 'Dika Prasetyo',
      phone: '081234567897',
      pin: await bcrypt.hash('7777', 10),
      role: 'EMPLOYEE',
      department: 'Service',
      area: 'FOH',
      birthDate: new Date('1997-11-08'),
      isActive: true,
    },
    {
      name: 'Lina Permata',
      phone: '081234567898',
      pin: await bcrypt.hash('8888', 10),
      role: 'EMPLOYEE',
      department: 'Kitchen',
      area: 'BOH',
      birthDate: new Date('1996-09-30'),
      isActive: true,
    },
    {
      name: 'Rizki Ramadhan',
      phone: '081234567899',
      pin: await bcrypt.hash('9999', 10),
      role: 'EMPLOYEE',
      department: 'Cleaning',
      area: 'BOH',
      birthDate: new Date('1999-12-25'),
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
      employeeId: createdEmployees[5].id, // Ardian
      date: '2024-12-01',
      checkInTime: '2024-12-01T10:05:00.000Z',
      checkOutTime: '2024-12-01T20:30:00.000Z',
    },
    {
      employeeId: createdEmployees[6].id, // Maya
      date: '2024-12-01',
      checkInTime: '2024-12-01T09:50:00.000Z',
      checkOutTime: '2024-12-01T19:45:00.000Z',
    },
    {
      employeeId: createdEmployees[7].id, // Dika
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

  const employeeIds = createdEmployees.slice(5).map(emp => emp.id); // Get employee IDs starting from index 5 (Ardian onwards)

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
      employeeId: createdEmployees[5].id, // Ardian
      date: '2024-12-01',
      attendanceScore: 5.0,
      cleanlinessScore: 4.5,
      teamworkScore: 4.8,
      customerServiceScore: 4.2,
      overallScore: 4.6,
      notes: 'Kerja bagus hari ini, Ardian! Terus pertahankan kebersihan area kitchen.',
    },
    {
      employeeId: createdEmployees[6].id, // Maya
      date: '2024-12-01',
      attendanceScore: 5.0,
      cleanlinessScore: 4.7,
      teamworkScore: 4.5,
      customerServiceScore: 4.9,
      overallScore: 4.8,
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
