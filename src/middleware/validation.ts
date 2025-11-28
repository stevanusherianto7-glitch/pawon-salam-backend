import { body, param, query, validationResult } from 'express-validator';
import { Request, Response, NextFunction } from 'express';

export const handleValidationErrors = (req: Request, res: Response, next: NextFunction) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }
  next();
};

// Authentication validation
export const validateLogin = [
  body('phone').isMobilePhone('any').withMessage('Valid phone number required'),
  body('pin').isLength({ min: 4, max: 6 }).withMessage('PIN must be 4-6 digits'),
  handleValidationErrors
];

export const validateSuperAdminLogin = [
  body('email').isEmail().withMessage('Valid email required'),
  body('password').notEmpty().withMessage('Password required'),
  handleValidationErrors
];

// Employee validation
export const validateEmployeeCreate = [
  body('name').trim().notEmpty().withMessage('Name required'),
  body('phone').isMobilePhone('any').withMessage('Valid phone number required'),
  body('email').optional().isEmail().withMessage('Valid email required'),
  body('pin').isLength({ min: 4, max: 6 }).withMessage('PIN must be 4-6 digits'),
  body('role').isIn(['SUPER_ADMIN', 'BUSINESS_OWNER', 'RESTAURANT_MANAGER', 'HR_MANAGER', 'FINANCE_MANAGER', 'MARKETING_MANAGER', 'EMPLOYEE']).withMessage('Invalid role'),
  body('area').optional().isIn(['FOH', 'BOH']).withMessage('Invalid area'),
  handleValidationErrors
];

export const validateEmployeeUpdate = [
  param('id').isUUID().withMessage('Valid employee ID required'),
  body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
  body('phone').optional().isMobilePhone('any').withMessage('Valid phone number required'),
  body('email').optional().isEmail().withMessage('Valid email required'),
  body('pin').optional().isLength({ min: 4, max: 6 }).withMessage('PIN must be 4-6 digits'),
  body('role').optional().isIn(['SUPER_ADMIN', 'BUSINESS_OWNER', 'RESTAURANT_MANAGER', 'HR_MANAGER', 'FINANCE_MANAGER', 'MARKETING_MANAGER', 'EMPLOYEE']).withMessage('Invalid role'),
  body('area').optional().isIn(['FOH', 'BOH']).withMessage('Invalid area'),
  handleValidationErrors
];

// Attendance validation
export const validateCheckIn = [
  body('employeeId').isUUID().withMessage('Valid employee ID required'),
  body('checkInLocation').optional().isString(),
  body('checkInNotes').optional().isString(),
  handleValidationErrors
];

export const validateCheckOut = [
  param('logId').isUUID().withMessage('Valid attendance log ID required'),
  body('checkOutLocation').optional().isString(),
  body('checkOutNotes').optional().isString(),
  handleValidationErrors
];

// Shift validation
export const validateShiftUpdate = [
  param('id').isUUID().withMessage('Valid shift ID required'),
  body('type').isIn(['MORNING', 'MIDDLE', 'NIGHT', 'OFF']).withMessage('Invalid shift type'),
  handleValidationErrors
];

// Performance validation
export const validatePerformanceUpdate = [
  param('employeeId').isUUID().withMessage('Valid employee ID required'),
  param('date').isISO8601().withMessage('Valid date required'),
  body('attendanceScore').optional().isFloat({ min: 0, max: 5 }),
  body('cleanlinessScore').optional().isFloat({ min: 0, max: 5 }),
  body('teamworkScore').optional().isFloat({ min: 0, max: 5 }),
  body('customerServiceScore').optional().isFloat({ min: 0, max: 5 }),
  body('overallScore').optional().isFloat({ min: 0, max: 5 }),
  body('notes').optional().isString(),
  handleValidationErrors
];

// Payroll validation
export const validatePayslipCreate = [
  body('employeeId').isUUID().withMessage('Valid employee ID required'),
  body('periodMonth').isInt({ min: 1, max: 12 }).withMessage('Valid month required'),
  body('periodYear').isInt({ min: 2020, max: 2030 }).withMessage('Valid year required'),
  body('basicSalary').isFloat({ min: 0 }).withMessage('Valid basic salary required'),
  body('allowances').optional().isFloat({ min: 0 }),
  body('deductions').optional().isFloat({ min: 0 }),
  body('overtimePay').optional().isFloat({ min: 0 }),
  body('totalAmount').isFloat({ min: 0 }).withMessage('Valid total amount required'),
  handleValidationErrors
];

// Leave validation
export const validateLeaveRequest = [
  body('employeeId').isUUID().withMessage('Valid employee ID required'),
  body('startDate').isISO8601().withMessage('Valid start date required'),
  body('endDate').isISO8601().withMessage('Valid end date required'),
  body('reason').trim().notEmpty().withMessage('Reason required'),
  handleValidationErrors
];

// Message validation
export const validateMessageSend = [
  body('content').trim().notEmpty().withMessage('Message content required'),
  body('audience').isIn(['ALL_STAFF', 'ALL_MANAGERS', 'BUSINESS_OWNER', 'HR_MANAGER']).withMessage('Invalid audience'),
  handleValidationErrors
];

// Parameter validation helpers
export const validateUUID = (paramName: string) => [
  param(paramName).isUUID().withMessage(`Valid ${paramName} required`),
  handleValidationErrors
];

export const validateDate = (paramName: string) => [
  param(paramName).isISO8601().withMessage(`Valid ${paramName} required`),
  handleValidationErrors
];

export const validateMonthYear = [
  param('month').isInt({ min: 1, max: 12 }).withMessage('Valid month required'),
  param('year').isInt({ min: 2020, max: 2030 }).withMessage('Valid year required'),
  handleValidationErrors
];
