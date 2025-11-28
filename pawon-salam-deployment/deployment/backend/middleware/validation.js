"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateMonthYear = exports.validateDate = exports.validateUUID = exports.validateMessageSend = exports.validateLeaveRequest = exports.validatePayslipCreate = exports.validatePerformanceUpdate = exports.validateShiftUpdate = exports.validateCheckOut = exports.validateCheckIn = exports.validateEmployeeUpdate = exports.validateEmployeeCreate = exports.validateSuperAdminLogin = exports.validateLogin = exports.handleValidationErrors = void 0;
const express_validator_1 = require("express-validator");
const handleValidationErrors = (req, res, next) => {
    const errors = (0, express_validator_1.validationResult)(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            message: 'Validation failed',
            errors: errors.array()
        });
    }
    next();
};
exports.handleValidationErrors = handleValidationErrors;
// Authentication validation
exports.validateLogin = [
    (0, express_validator_1.body)('phone').isMobilePhone('any').withMessage('Valid phone number required'),
    (0, express_validator_1.body)('pin').isLength({ min: 4, max: 6 }).withMessage('PIN must be 4-6 digits'),
    exports.handleValidationErrors
];
exports.validateSuperAdminLogin = [
    (0, express_validator_1.body)('email').isEmail().withMessage('Valid email required'),
    (0, express_validator_1.body)('password').notEmpty().withMessage('Password required'),
    exports.handleValidationErrors
];
// Employee validation
exports.validateEmployeeCreate = [
    (0, express_validator_1.body)('name').trim().notEmpty().withMessage('Name required'),
    (0, express_validator_1.body)('phone').isMobilePhone('any').withMessage('Valid phone number required'),
    (0, express_validator_1.body)('email').optional().isEmail().withMessage('Valid email required'),
    (0, express_validator_1.body)('pin').isLength({ min: 4, max: 6 }).withMessage('PIN must be 4-6 digits'),
    (0, express_validator_1.body)('role').isIn(['SUPER_ADMIN', 'BUSINESS_OWNER', 'RESTAURANT_MANAGER', 'HR_MANAGER', 'FINANCE_MANAGER', 'MARKETING_MANAGER', 'EMPLOYEE']).withMessage('Invalid role'),
    (0, express_validator_1.body)('area').optional().isIn(['FOH', 'BOH']).withMessage('Invalid area'),
    exports.handleValidationErrors
];
exports.validateEmployeeUpdate = [
    (0, express_validator_1.param)('id').isUUID().withMessage('Valid employee ID required'),
    (0, express_validator_1.body)('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
    (0, express_validator_1.body)('phone').optional().isMobilePhone('any').withMessage('Valid phone number required'),
    (0, express_validator_1.body)('email').optional().isEmail().withMessage('Valid email required'),
    (0, express_validator_1.body)('pin').optional().isLength({ min: 4, max: 6 }).withMessage('PIN must be 4-6 digits'),
    (0, express_validator_1.body)('role').optional().isIn(['SUPER_ADMIN', 'BUSINESS_OWNER', 'RESTAURANT_MANAGER', 'HR_MANAGER', 'FINANCE_MANAGER', 'MARKETING_MANAGER', 'EMPLOYEE']).withMessage('Invalid role'),
    (0, express_validator_1.body)('area').optional().isIn(['FOH', 'BOH']).withMessage('Invalid area'),
    exports.handleValidationErrors
];
// Attendance validation
exports.validateCheckIn = [
    (0, express_validator_1.body)('employeeId').isUUID().withMessage('Valid employee ID required'),
    (0, express_validator_1.body)('checkInLocation').optional().isString(),
    (0, express_validator_1.body)('checkInNotes').optional().isString(),
    exports.handleValidationErrors
];
exports.validateCheckOut = [
    (0, express_validator_1.param)('logId').isUUID().withMessage('Valid attendance log ID required'),
    (0, express_validator_1.body)('checkOutLocation').optional().isString(),
    (0, express_validator_1.body)('checkOutNotes').optional().isString(),
    exports.handleValidationErrors
];
// Shift validation
exports.validateShiftUpdate = [
    (0, express_validator_1.param)('id').isUUID().withMessage('Valid shift ID required'),
    (0, express_validator_1.body)('type').isIn(['MORNING', 'MIDDLE', 'NIGHT', 'OFF']).withMessage('Invalid shift type'),
    exports.handleValidationErrors
];
// Performance validation
exports.validatePerformanceUpdate = [
    (0, express_validator_1.param)('employeeId').isUUID().withMessage('Valid employee ID required'),
    (0, express_validator_1.param)('date').isISO8601().withMessage('Valid date required'),
    (0, express_validator_1.body)('attendanceScore').optional().isFloat({ min: 0, max: 5 }),
    (0, express_validator_1.body)('cleanlinessScore').optional().isFloat({ min: 0, max: 5 }),
    (0, express_validator_1.body)('teamworkScore').optional().isFloat({ min: 0, max: 5 }),
    (0, express_validator_1.body)('customerServiceScore').optional().isFloat({ min: 0, max: 5 }),
    (0, express_validator_1.body)('overallScore').optional().isFloat({ min: 0, max: 5 }),
    (0, express_validator_1.body)('notes').optional().isString(),
    exports.handleValidationErrors
];
// Payroll validation
exports.validatePayslipCreate = [
    (0, express_validator_1.body)('employeeId').isUUID().withMessage('Valid employee ID required'),
    (0, express_validator_1.body)('periodMonth').isInt({ min: 1, max: 12 }).withMessage('Valid month required'),
    (0, express_validator_1.body)('periodYear').isInt({ min: 2020, max: 2030 }).withMessage('Valid year required'),
    (0, express_validator_1.body)('basicSalary').isFloat({ min: 0 }).withMessage('Valid basic salary required'),
    (0, express_validator_1.body)('allowances').optional().isFloat({ min: 0 }),
    (0, express_validator_1.body)('deductions').optional().isFloat({ min: 0 }),
    (0, express_validator_1.body)('overtimePay').optional().isFloat({ min: 0 }),
    (0, express_validator_1.body)('totalAmount').isFloat({ min: 0 }).withMessage('Valid total amount required'),
    exports.handleValidationErrors
];
// Leave validation
exports.validateLeaveRequest = [
    (0, express_validator_1.body)('employeeId').isUUID().withMessage('Valid employee ID required'),
    (0, express_validator_1.body)('startDate').isISO8601().withMessage('Valid start date required'),
    (0, express_validator_1.body)('endDate').isISO8601().withMessage('Valid end date required'),
    (0, express_validator_1.body)('reason').trim().notEmpty().withMessage('Reason required'),
    exports.handleValidationErrors
];
// Message validation
exports.validateMessageSend = [
    (0, express_validator_1.body)('content').trim().notEmpty().withMessage('Message content required'),
    (0, express_validator_1.body)('audience').isIn(['ALL_STAFF', 'ALL_MANAGERS', 'BUSINESS_OWNER', 'HR_MANAGER']).withMessage('Invalid audience'),
    exports.handleValidationErrors
];
// Parameter validation helpers
const validateUUID = (paramName) => [
    (0, express_validator_1.param)(paramName).isUUID().withMessage(`Valid ${paramName} required`),
    exports.handleValidationErrors
];
exports.validateUUID = validateUUID;
const validateDate = (paramName) => [
    (0, express_validator_1.param)(paramName).isISO8601().withMessage(`Valid ${paramName} required`),
    exports.handleValidationErrors
];
exports.validateDate = validateDate;
exports.validateMonthYear = [
    (0, express_validator_1.param)('month').isInt({ min: 1, max: 12 }).withMessage('Valid month required'),
    (0, express_validator_1.param)('year').isInt({ min: 2020, max: 2030 }).withMessage('Valid year required'),
    exports.handleValidationErrors
];
