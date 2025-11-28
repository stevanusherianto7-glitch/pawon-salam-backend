import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken, authorizeRoles } from '../middleware/auth';
import { validateShiftUpdate, validateMonthYear } from '../middleware/validation';
import { ApiResponse, UserRole, ShiftAssignment, ShiftType } from '../types';

const router = Router();
const prisma = new PrismaClient();

// Get monthly shifts
router.get('/monthly/:month/:year',
  authenticateToken,
  authorizeRoles(UserRole.SUPER_ADMIN, UserRole.BUSINESS_OWNER, UserRole.HR_MANAGER, UserRole.RESTAURANT_MANAGER),
  validateMonthYear,
  async (req: Request, res: Response) => {
    try {
      const month = parseInt(req.params.month);
      const year = parseInt(req.params.year);

      const shifts = await prisma.shiftAssignment.findMany({
        where: {
          date: {
            startsWith: `${year}-${String(month).padStart(2, '0')}`
          }
        },
        include: {
          employee: {
            select: {
              id: true,
              name: true,
              department: true,
              area: true,
              avatarUrl: true
            }
          }
        },
        orderBy: [
          { date: 'asc' },
          { employee: { name: 'asc' } }
        ]
      });

      res.json({
        success: true,
        message: 'Monthly shifts retrieved',
        data: shifts
      } as ApiResponse<ShiftAssignment[]>);
    } catch (error) {
      console.error('Get monthly shifts error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      } as ApiResponse);
    }
  }
);

// Generate default shifts for month
router.post('/generate/:month/:year',
  authenticateToken,
  authorizeRoles(UserRole.SUPER_ADMIN, UserRole.BUSINESS_OWNER, UserRole.HR_MANAGER),
  validateMonthYear,
  async (req: Request, res: Response) => {
    try {
      const month = parseInt(req.params.month);
      const year = parseInt(req.params.year);

      // Get all active employees
      const employees = await prisma.employee.findMany({
        where: { isActive: true },
        select: { id: true, name: true, area: true }
      });

      const shifts: ShiftAssignment[] = [];
      const daysInMonth = new Date(year, month, 0).getDate();

      // Simple shift generation logic - can be enhanced
      for (let day = 1; day <= daysInMonth; day++) {
        const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const dayOfWeek = new Date(year, month - 1, day).getDay(); // 0 = Sunday, 6 = Saturday

        employees.forEach(employee => {
          let shiftType = ShiftType.OFF;

          // Simple logic: rotate shifts, weekends off for some
          if (dayOfWeek === 0 || dayOfWeek === 6) { // Weekend
            shiftType = Math.random() > 0.7 ? ShiftType.MORNING : ShiftType.OFF;
          } else {
            // Weekday rotation
            const dayIndex = day % 3;
            if (dayIndex === 0) shiftType = ShiftType.MORNING;
            else if (dayIndex === 1) shiftType = ShiftType.MIDDLE;
            else shiftType = ShiftType.NIGHT;
          }

          if (shiftType !== ShiftType.OFF) {
            shifts.push({
              id: '',
              employeeId: employee.id,
              date: dateStr,
              type: shiftType,
              startTime: getShiftTimes(shiftType).start,
              endTime: getShiftTimes(shiftType).end,
              color: getShiftColor(shiftType),
              isPublished: false
            });
          }
        });
      }

      // Clear existing shifts for the month
      await prisma.shiftAssignment.deleteMany({
        where: {
          date: {
            startsWith: `${year}-${String(month).padStart(2, '0')}`
          }
        }
      });

      // Create new shifts
      const createdShifts = await prisma.shiftAssignment.createMany({
        data: shifts.map(({ id, ...shift }) => shift)
      });

      res.json({
        success: true,
        message: 'Draft jadwal berhasil dibuat',
        data: shifts
      } as ApiResponse<ShiftAssignment[]>);
    } catch (error) {
      console.error('Generate shifts error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      } as ApiResponse);
    }
  }
);

// Update shift assignment
router.put('/:id',
  authenticateToken,
  authorizeRoles(UserRole.SUPER_ADMIN, UserRole.BUSINESS_OWNER, UserRole.HR_MANAGER, UserRole.RESTAURANT_MANAGER),
  validateShiftUpdate,
  async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { type } = req.body;

      const shift = await prisma.shiftAssignment.findUnique({
        where: { id }
      });

      if (!shift) {
        return res.status(404).json({
          success: false,
          message: 'Shift tidak ditemukan'
        } as ApiResponse);
      }

      const times = getShiftTimes(type);
      const color = getShiftColor(type);

      const updatedShift = await prisma.shiftAssignment.update({
        where: { id },
        data: {
          type,
          startTime: times.start,
          endTime: times.end,
          color
        },
        include: {
          employee: {
            select: {
              id: true,
              name: true,
              department: true,
              area: true,
              avatarUrl: true
            }
          }
        }
      });

      res.json({
        success: true,
        message: 'Shift diupdate',
        data: updatedShift
      } as ApiResponse<ShiftAssignment>);
    } catch (error) {
      console.error('Update shift error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      } as ApiResponse);
    }
  }
);

// Publish shifts for month
router.post('/publish/:month/:year',
  authenticateToken,
  authorizeRoles(UserRole.SUPER_ADMIN, UserRole.BUSINESS_OWNER, UserRole.HR_MANAGER),
  validateMonthYear,
  async (req: Request, res: Response) => {
    try {
      const month = parseInt(req.params.month);
      const year = parseInt(req.params.year);

      await prisma.shiftAssignment.updateMany({
        where: {
          date: {
            startsWith: `${year}-${String(month).padStart(2, '0')}`
          }
        },
        data: {
          isPublished: true
        }
      });

      res.json({
        success: true,
        message: 'Jadwal berhasil dipublikasikan'
      } as ApiResponse<boolean>);
    } catch (error) {
      console.error('Publish shifts error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      } as ApiResponse);
    }
  }
);

// Helper functions
function getShiftTimes(type: ShiftType) {
  if (type === ShiftType.OFF) return { start: '', end: '' };
  if (type === ShiftType.MORNING) return { start: '10:00', end: '20:00' };
  if (type === ShiftType.MIDDLE) return { start: '11:00', end: '21:00' };
  return { start: '09:00', end: '18:00' };
}

function getShiftColor(type: ShiftType) {
  const colors: Record<ShiftType, string> = {
    [ShiftType.MORNING]: '#10B981', // green
    [ShiftType.MIDDLE]: '#F59E0B',  // amber
    [ShiftType.NIGHT]: '#8B5CF6',   // purple
    [ShiftType.OFF]: '#6B7280',     // gray
  };
  return colors[type];
}

export default router;
