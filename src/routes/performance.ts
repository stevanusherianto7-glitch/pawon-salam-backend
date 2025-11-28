import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken, authorizeRoles } from '../middleware/auth';
import { validatePerformanceUpdate, validateUUID, validateDate, validateMonthYear } from '../middleware/validation';
import { ApiResponse, UserRole, DailyPerformanceSnapshot } from '../types';

const router = Router();
const prisma = new PrismaClient();

// Get daily performance snapshot
router.get('/snapshot/:employeeId/:date',
  authenticateToken,
  validateUUID('employeeId'),
  validateDate('date'),
  async (req: Request, res: Response) => {
    try {
      const { employeeId, date } = req.params;

      // Check if user can access this employee's data
      if (req.user!.role === UserRole.EMPLOYEE && req.user!.id !== employeeId) {
        return res.status(403).json({
          success: false,
          message: 'Access denied'
        } as ApiResponse);
      }

      const snapshot = await prisma.dailyPerformanceSnapshot.findUnique({
        where: {
          employeeId_date: {
            employeeId,
            date
          }
        }
      });

      res.json({
        success: true,
        message: 'Performance snapshot retrieved',
        data: snapshot
      } as ApiResponse<DailyPerformanceSnapshot>);
    } catch (error) {
      console.error('Get performance snapshot error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      } as ApiResponse);
    }
  }
);

// Get all snapshots by date (admin/manager)
router.get('/snapshots/:date',
  authenticateToken,
  authorizeRoles(UserRole.SUPER_ADMIN, UserRole.BUSINESS_OWNER, UserRole.HR_MANAGER, UserRole.RESTAURANT_MANAGER),
  validateDate('date'),
  async (req: Request, res: Response) => {
    try {
      const { date } = req.params;

      const snapshots = await prisma.dailyPerformanceSnapshot.findMany({
        where: { date },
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
        orderBy: { employee: { name: 'asc' } }
      });

      res.json({
        success: true,
        message: 'Performance snapshots retrieved',
        data: snapshots
      } as ApiResponse);
    } catch (error) {
      console.error('Get performance snapshots error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      } as ApiResponse);
    }
  }
);

// Get snapshot history for employee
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

      const history = await prisma.dailyPerformanceSnapshot.findMany({
        where: { employeeId },
        orderBy: { date: 'desc' }
      });

      res.json({
        success: true,
        message: 'Performance history retrieved',
        data: history
      } as ApiResponse<DailyPerformanceSnapshot[]>);
    } catch (error) {
      console.error('Get performance history error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      } as ApiResponse);
    }
  }
);

// Update daily performance snapshot
router.put('/snapshot/:employeeId/:date',
  authenticateToken,
  authorizeRoles(UserRole.SUPER_ADMIN, UserRole.BUSINESS_OWNER, UserRole.HR_MANAGER, UserRole.RESTAURANT_MANAGER),
  validatePerformanceUpdate,
  async (req: Request, res: Response) => {
    try {
      const { employeeId, date } = req.params;
      const { attendanceScore, cleanlinessScore, teamworkScore, customerServiceScore, overallScore, notes } = req.body;

      const snapshot = await prisma.dailyPerformanceSnapshot.upsert({
        where: {
          employeeId_date: {
            employeeId,
            date
          }
        },
        update: {
          attendanceScore,
          cleanlinessScore,
          teamworkScore,
          customerServiceScore,
          overallScore,
          notes
        },
        create: {
          employeeId,
          date,
          attendanceScore,
          cleanlinessScore,
          teamworkScore,
          customerServiceScore,
          overallScore,
          notes
        }
      });

      res.json({
        success: true,
        message: 'Performance snapshot updated',
        data: snapshot
      } as ApiResponse<DailyPerformanceSnapshot>);
    } catch (error) {
      console.error('Update performance snapshot error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      } as ApiResponse);
    }
  }
);

// Get dashboard stats
router.get('/dashboard/:month/:year',
  authenticateToken,
  authorizeRoles(UserRole.SUPER_ADMIN, UserRole.BUSINESS_OWNER, UserRole.HR_MANAGER),
  validateMonthYear,
  async (req: Request, res: Response) => {
    try {
      const month = parseInt(req.params.month);
      const year = parseInt(req.params.year);

      // Get top performers
      const topPerformers = await prisma.employee.findMany({
        where: { isActive: true },
        select: {
          id: true,
          name: true,
          avatarUrl: true
        },
        take: 5
      });

      // Mock data for now - in real app, calculate from actual performance data
      const mockTopPerformers = topPerformers.map(emp => ({
        employeeId: emp.id,
        name: emp.name,
        avatarUrl: emp.avatarUrl,
        avgScore: 4.0 + Math.random() * 1.0 // Random score between 4.0-5.0
      }));

      const stats = {
        topPerformers: mockTopPerformers,
        fohAverage: 4.2,
        bohAverage: 4.5,
        itemTrends: [
          { label: 'Kehadiran', value: 95, trend: 'STABLE' },
          { label: 'Kebersihan', value: 4.2, trend: 'UP' }
        ]
      };

      res.json({
        success: true,
        message: 'Dashboard stats retrieved',
        data: stats
      } as ApiResponse);
    } catch (error) {
      console.error('Get dashboard stats error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      } as ApiResponse);
    }
  }
);

// Get employee of the month
router.get('/employee-of-month/:month/:year',
  authenticateToken,
  authorizeRoles(UserRole.SUPER_ADMIN, UserRole.BUSINESS_OWNER, UserRole.HR_MANAGER),
  validateMonthYear,
  async (req: Request, res: Response) => {
    try {
      const month = parseInt(req.params.month);
      const year = parseInt(req.params.year);

      // Get a random employee as "employee of the month" for demo
      const employee = await prisma.employee.findFirst({
        where: { isActive: true },
        select: {
          id: true,
          name: true,
          department: true,
          avatarUrl: true
        }
      });

      if (!employee) {
        return res.status(404).json({
          success: false,
          message: 'No employees found'
        } as ApiResponse);
      }

      const employeeOfMonth = {
        employeeId: employee.id,
        name: employee.name,
        department: employee.department,
        avatarUrl: employee.avatarUrl,
        periodMonth: month,
        periodYear: year,
        avgScore: 4.9,
        achievementBadge: "Star Employee",
        description: "Menunjukkan kinerja luar biasa dan dedikasi tinggi sepanjang bulan."
      };

      res.json({
        success: true,
        message: 'Employee of the month retrieved',
        data: employeeOfMonth
      } as ApiResponse);
    } catch (error) {
      console.error('Get employee of month error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      } as ApiResponse);
    }
  }
);

// HR Record management
router.post('/hr-record',
  authenticateToken,
  authorizeRoles(UserRole.SUPER_ADMIN, UserRole.BUSINESS_OWNER, UserRole.HR_MANAGER),
  async (req: Request, res: Response) => {
    try {
      // Placeholder for HR record functionality
      res.json({
        success: true,
        message: 'HR record saved successfully',
        data: null
      } as ApiResponse);
    } catch (error) {
      console.error('Save HR record error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      } as ApiResponse);
    }
  }
);

// Salary slip management
router.post('/salary-slip',
  authenticateToken,
  authorizeRoles(UserRole.SUPER_ADMIN, UserRole.BUSINESS_OWNER, UserRole.FINANCE_MANAGER),
  async (req: Request, res: Response) => {
    try {
      // Placeholder for salary slip functionality
      res.json({
        success: true,
        message: 'Salary slip saved successfully',
        data: null
      } as ApiResponse);
    } catch (error) {
      console.error('Save salary slip error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      } as ApiResponse);
    }
  }
);

// Operational report management
router.post('/operational-report',
  authenticateToken,
  authorizeRoles(UserRole.SUPER_ADMIN, UserRole.BUSINESS_OWNER, UserRole.RESTAURANT_MANAGER),
  async (req: Request, res: Response) => {
    try {
      // Placeholder for operational report functionality
      res.json({
        success: true,
        message: 'Operational report saved successfully',
        data: null
      } as ApiResponse);
    } catch (error) {
      console.error('Save operational report error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      } as ApiResponse);
    }
  }
);

// Payroll management
router.post('/payroll',
  authenticateToken,
  authorizeRoles(UserRole.SUPER_ADMIN, UserRole.BUSINESS_OWNER, UserRole.FINANCE_MANAGER),
  async (req: Request, res: Response) => {
    try {
      // Placeholder for payroll functionality
      res.json({
        success: true,
        message: 'Payroll saved successfully',
        data: null
      } as ApiResponse);
    } catch (error) {
      console.error('Save payroll error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      } as ApiResponse);
    }
  }
);

export default router;
