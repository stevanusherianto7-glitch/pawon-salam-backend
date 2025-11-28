import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken, authorizeRoles } from '../middleware/auth';
import { validateCheckIn, validateCheckOut, validateUUID, validateDate } from '../middleware/validation';
import { ApiResponse, UserRole, AttendanceLog } from '../types';

const router = Router();
const prisma = new PrismaClient();

// Get today's attendance log for an employee
router.get('/today/:employeeId',
  authenticateToken,
  validateUUID('employeeId'),
  async (req: Request, res: Response) => {
    try {
      const { employeeId } = req.params;
      const todayStr = new Date().toISOString().split('T')[0];

      // Check if user can access this employee's data
      if (req.user!.role === UserRole.EMPLOYEE && req.user!.id !== employeeId) {
        return res.status(403).json({
          success: false,
          message: 'Access denied'
        } as ApiResponse);
      }

      const log = await prisma.attendanceLog.findUnique({
        where: {
          employeeId_date: {
            employeeId,
            date: todayStr
          }
        }
      });

      res.json({
        success: true,
        message: 'Attendance log retrieved',
        data: log
      } as ApiResponse<AttendanceLog>);
    } catch (error) {
      console.error('Get today attendance error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      } as ApiResponse);
    }
  }
);

// Check in
router.post('/checkin',
  authenticateToken,
  validateCheckIn,
  async (req: Request, res: Response) => {
    try {
      const { employeeId, checkInLocation, checkInNotes } = req.body;
      const todayStr = new Date().toISOString().split('T')[0];

      // Check if user can check in for this employee
      if (req.user!.role === UserRole.EMPLOYEE && req.user!.id !== employeeId) {
        return res.status(403).json({
          success: false,
          message: 'Access denied'
        } as ApiResponse);
      }

      // Check if already checked in today
      const existingLog = await prisma.attendanceLog.findUnique({
        where: {
          employeeId_date: {
            employeeId,
            date: todayStr
          }
        }
      });

      if (existingLog && existingLog.checkInTime) {
        return res.status(400).json({
          success: false,
          message: 'Already checked in today'
        } as ApiResponse);
      }

      const log = await prisma.attendanceLog.upsert({
        where: {
          employeeId_date: {
            employeeId,
            date: todayStr
          }
        },
        update: {
          checkInTime: new Date().toISOString(),
          checkInLocation,
          checkInNotes
        },
        create: {
          employeeId,
          date: todayStr,
          checkInTime: new Date().toISOString(),
          checkInLocation,
          checkInNotes
        }
      });

      // Convert Date objects to strings for API response
      const responseData: AttendanceLog = {
        ...log,
        checkInTime: log.checkInTime?.toISOString() || null,
        checkOutTime: log.checkOutTime?.toISOString() || null
      };

      res.json({
        success: true,
        message: 'Check-in berhasil!',
        data: responseData
      } as ApiResponse<AttendanceLog>);
    } catch (error) {
      console.error('Check-in error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      } as ApiResponse);
    }
  }
);

// Check out
router.put('/checkout/:logId',
  authenticateToken,
  validateCheckOut,
  async (req: Request, res: Response) => {
    try {
      const { logId } = req.params;
      const { checkOutLocation, checkOutNotes } = req.body;

      const log = await prisma.attendanceLog.findUnique({
        where: { id: logId }
      });

      if (!log) {
        return res.status(404).json({
          success: false,
          message: 'Attendance log not found'
        } as ApiResponse);
      }

      // Check if user can check out for this employee
      if (req.user!.role === UserRole.EMPLOYEE && req.user!.id !== log.employeeId) {
        return res.status(403).json({
          success: false,
          message: 'Access denied'
        } as ApiResponse);
      }

      if (!log.checkInTime) {
        return res.status(400).json({
          success: false,
          message: 'Cannot check out without check in'
        } as ApiResponse);
      }

      if (log.checkOutTime) {
        return res.status(400).json({
          success: false,
          message: 'Already checked out'
        } as ApiResponse);
      }

      const updatedLog = await prisma.attendanceLog.update({
        where: { id: logId },
        data: {
          checkOutTime: new Date().toISOString(),
          checkOutLocation,
          checkOutNotes
        }
      });

      // Convert Date objects to strings for API response
      const responseData: AttendanceLog = {
        ...updatedLog,
        checkInTime: updatedLog.checkInTime?.toISOString() || null,
        checkOutTime: updatedLog.checkOutTime?.toISOString() || null
      };

      res.json({
        success: true,
        message: 'Check-out berhasil!',
        data: responseData
      } as ApiResponse<AttendanceLog>);
    } catch (error) {
      console.error('Check-out error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      } as ApiResponse);
    }
  }
);

// Get attendance history for an employee
router.get('/history/:employeeId',
  authenticateToken,
  validateUUID('employeeId'),
  async (req: Request, res: Response) => {
    try {
      const { employeeId } = req.params;

      // Check if user can access this employee's data
      if (req.user!.role === UserRole.EMPLOYEE && req.user!.id !== employeeId) {
        return res.status(403).json({
          success: false,
          message: 'Access denied'
        } as ApiResponse);
      }

      const history = await prisma.attendanceLog.findMany({
        where: { employeeId },
        orderBy: { date: 'desc' }
      });

      // Convert Date objects to strings for API response
      const responseData: AttendanceLog[] = history.map(log => ({
        ...log,
        checkInTime: log.checkInTime?.toISOString() || null,
        checkOutTime: log.checkOutTime?.toISOString() || null
      }));

      res.json({
        success: true,
        message: 'Attendance history retrieved',
        data: responseData
      } as ApiResponse<AttendanceLog[]>);
    } catch (error) {
      console.error('Get attendance history error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      } as ApiResponse);
    }
  }
);

// Get all today's attendance logs (admin/manager only)
router.get('/today-all',
  authenticateToken,
  authorizeRoles(UserRole.SUPER_ADMIN, UserRole.BUSINESS_OWNER, UserRole.HR_MANAGER, UserRole.RESTAURANT_MANAGER),
  async (req: Request, res: Response) => {
    try {
      const todayStr = new Date().toISOString().split('T')[0];

      const todayLogs = await prisma.attendanceLog.findMany({
        where: { date: todayStr },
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
        orderBy: { checkInTime: 'desc' }
      });

      res.json({
        success: true,
        message: 'Today\'s attendance retrieved',
        data: todayLogs
      } as ApiResponse);
    } catch (error) {
      console.error('Get today all attendance error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      } as ApiResponse);
    }
  }
);

// Update attendance log (admin only)
router.put('/log/:logId',
  authenticateToken,
  authorizeRoles(UserRole.SUPER_ADMIN, UserRole.BUSINESS_OWNER, UserRole.HR_MANAGER),
  validateUUID('logId'),
  async (req: Request, res: Response) => {
    try {
      const { logId } = req.params;
      const updates = req.body;

      // Remove fields that shouldn't be updated directly
      delete updates.id;
      delete updates.employeeId;
      delete updates.date;
      delete updates.createdAt;

      const updatedLog = await prisma.attendanceLog.update({
        where: { id: logId },
        data: updates
      });

      // Convert Date objects to strings for API response
      const responseData: AttendanceLog = {
        ...updatedLog,
        checkInTime: updatedLog.checkInTime?.toISOString() || null,
        checkOutTime: updatedLog.checkOutTime?.toISOString() || null
      };

      res.json({
        success: true,
        message: 'Attendance log updated',
        data: responseData
      } as ApiResponse<AttendanceLog>);
    } catch (error) {
      console.error('Update attendance log error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      } as ApiResponse);
    }
  }
);

// Get today's schedule for an employee
router.get('/schedule/:employeeId',
  authenticateToken,
  validateUUID('employeeId'),
  async (req: Request, res: Response) => {
    try {
      const { employeeId } = req.params;
      const today = new Date();
      const year = today.getFullYear();
      const month = today.getMonth() + 1;
      const day = today.getDate();
      const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

      // Check if user can access this employee's data
      if (req.user!.role === UserRole.EMPLOYEE && req.user!.id !== employeeId) {
        return res.status(403).json({
          success: false,
          message: 'Access denied'
        } as ApiResponse);
      }

      const shift = await prisma.shiftAssignment.findUnique({
        where: {
          employeeId_date: {
            employeeId,
            date: dateStr
          }
        }
      });

      if (shift) {
        const shiftName = `${shift.type.charAt(0).toUpperCase() + shift.type.slice(1).toLowerCase()} Shift`;
        res.json({
          success: true,
          message: 'Schedule retrieved',
          data: {
            shiftName,
            startTime: shift.startTime,
            endTime: shift.endTime
          }
        } as ApiResponse);
      } else {
        // Default schedule
        res.json({
          success: true,
          message: 'Schedule retrieved',
          data: {
            shiftName: 'Jadwal Reguler',
            startTime: '10:00',
            endTime: '21:00'
          }
        } as ApiResponse);
      }
    } catch (error) {
      console.error('Get schedule error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      } as ApiResponse);
    }
  }
);

export default router;
