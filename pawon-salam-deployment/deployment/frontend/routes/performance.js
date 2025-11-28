"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const client_1 = require("@prisma/client");
const auth_1 = require("../middleware/auth");
const validation_1 = require("../middleware/validation");
const types_1 = require("../types");
const router = (0, express_1.Router)();
const prisma = new client_1.PrismaClient();
// Get daily performance snapshot
router.get('/snapshot/:employeeId/:date', auth_1.authenticateToken, (0, validation_1.validateUUID)('employeeId'), (0, validation_1.validateDate)('date'), async (req, res) => {
    try {
        const { employeeId, date } = req.params;
        // Check if user can access this employee's data
        if (req.user.role === types_1.UserRole.EMPLOYEE && req.user.id !== employeeId) {
            return res.status(403).json({
                success: false,
                message: 'Access denied'
            });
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
        });
    }
    catch (error) {
        console.error('Get performance snapshot error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
// Get all snapshots by date (admin/manager)
router.get('/snapshots/:date', auth_1.authenticateToken, (0, auth_1.authorizeRoles)(types_1.UserRole.SUPER_ADMIN, types_1.UserRole.BUSINESS_OWNER, types_1.UserRole.HR_MANAGER, types_1.UserRole.RESTAURANT_MANAGER), (0, validation_1.validateDate)('date'), async (req, res) => {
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
        });
    }
    catch (error) {
        console.error('Get performance snapshots error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
// Get snapshot history for employee
router.get('/history/:employeeId', auth_1.authenticateToken, (0, validation_1.validateUUID)('employeeId'), async (req, res) => {
    try {
        const { employeeId } = req.params;
        // Check if user can access this employee's data
        if (req.user.role === types_1.UserRole.EMPLOYEE && req.user.id !== employeeId) {
            return res.status(403).json({
                success: false,
                message: 'Access denied'
            });
        }
        const history = await prisma.dailyPerformanceSnapshot.findMany({
            where: { employeeId },
            orderBy: { date: 'desc' }
        });
        res.json({
            success: true,
            message: 'Performance history retrieved',
            data: history
        });
    }
    catch (error) {
        console.error('Get performance history error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
// Update daily performance snapshot
router.put('/snapshot/:employeeId/:date', auth_1.authenticateToken, (0, auth_1.authorizeRoles)(types_1.UserRole.SUPER_ADMIN, types_1.UserRole.BUSINESS_OWNER, types_1.UserRole.HR_MANAGER, types_1.UserRole.RESTAURANT_MANAGER), validation_1.validatePerformanceUpdate, async (req, res) => {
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
        });
    }
    catch (error) {
        console.error('Update performance snapshot error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
// Get dashboard stats
router.get('/dashboard/:month/:year', auth_1.authenticateToken, (0, auth_1.authorizeRoles)(types_1.UserRole.SUPER_ADMIN, types_1.UserRole.BUSINESS_OWNER, types_1.UserRole.HR_MANAGER), validation_1.validateMonthYear, async (req, res) => {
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
        });
    }
    catch (error) {
        console.error('Get dashboard stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
// Get employee of the month
router.get('/employee-of-month/:month/:year', auth_1.authenticateToken, (0, auth_1.authorizeRoles)(types_1.UserRole.SUPER_ADMIN, types_1.UserRole.BUSINESS_OWNER, types_1.UserRole.HR_MANAGER), validation_1.validateMonthYear, async (req, res) => {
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
            });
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
        });
    }
    catch (error) {
        console.error('Get employee of month error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
// HR Record management
router.post('/hr-record', auth_1.authenticateToken, (0, auth_1.authorizeRoles)(types_1.UserRole.SUPER_ADMIN, types_1.UserRole.BUSINESS_OWNER, types_1.UserRole.HR_MANAGER), async (req, res) => {
    try {
        // Placeholder for HR record functionality
        res.json({
            success: true,
            message: 'HR record saved successfully',
            data: null
        });
    }
    catch (error) {
        console.error('Save HR record error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
// Salary slip management
router.post('/salary-slip', auth_1.authenticateToken, (0, auth_1.authorizeRoles)(types_1.UserRole.SUPER_ADMIN, types_1.UserRole.BUSINESS_OWNER, types_1.UserRole.FINANCE_MANAGER), async (req, res) => {
    try {
        // Placeholder for salary slip functionality
        res.json({
            success: true,
            message: 'Salary slip saved successfully',
            data: null
        });
    }
    catch (error) {
        console.error('Save salary slip error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
// Operational report management
router.post('/operational-report', auth_1.authenticateToken, (0, auth_1.authorizeRoles)(types_1.UserRole.SUPER_ADMIN, types_1.UserRole.BUSINESS_OWNER, types_1.UserRole.RESTAURANT_MANAGER), async (req, res) => {
    try {
        // Placeholder for operational report functionality
        res.json({
            success: true,
            message: 'Operational report saved successfully',
            data: null
        });
    }
    catch (error) {
        console.error('Save operational report error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
// Payroll management
router.post('/payroll', auth_1.authenticateToken, (0, auth_1.authorizeRoles)(types_1.UserRole.SUPER_ADMIN, types_1.UserRole.BUSINESS_OWNER, types_1.UserRole.FINANCE_MANAGER), async (req, res) => {
    try {
        // Placeholder for payroll functionality
        res.json({
            success: true,
            message: 'Payroll saved successfully',
            data: null
        });
    }
    catch (error) {
        console.error('Save payroll error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
exports.default = router;
