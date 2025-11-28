"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const client_1 = require("@prisma/client");
const auth_1 = require("../middleware/auth");
const validation_1 = require("../middleware/validation");
const types_1 = require("../types");
const router = (0, express_1.Router)();
const prisma = new client_1.PrismaClient();
// Get today's attendance log for an employee
router.get('/today/:employeeId', auth_1.authenticateToken, (0, validation_1.validateUUID)('employeeId'), async (req, res) => {
    try {
        const { employeeId } = req.params;
        const todayStr = new Date().toISOString().split('T')[0];
        // Check if user can access this employee's data
        if (req.user.role === types_1.UserRole.EMPLOYEE && req.user.id !== employeeId) {
            return res.status(403).json({
                success: false,
                message: 'Access denied'
            });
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
        });
    }
    catch (error) {
        console.error('Get today attendance error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
// Check in
router.post('/checkin', auth_1.authenticateToken, validation_1.validateCheckIn, async (req, res) => {
    try {
        const { employeeId, checkInLocation, checkInNotes } = req.body;
        const todayStr = new Date().toISOString().split('T')[0];
        // Check if user can check in for this employee
        if (req.user.role === types_1.UserRole.EMPLOYEE && req.user.id !== employeeId) {
            return res.status(403).json({
                success: false,
                message: 'Access denied'
            });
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
            });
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
        const responseData = {
            ...log,
            checkInTime: log.checkInTime?.toISOString() || null,
            checkOutTime: log.checkOutTime?.toISOString() || null
        };
        res.json({
            success: true,
            message: 'Check-in berhasil!',
            data: responseData
        });
    }
    catch (error) {
        console.error('Check-in error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
// Check out
router.put('/checkout/:logId', auth_1.authenticateToken, validation_1.validateCheckOut, async (req, res) => {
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
            });
        }
        // Check if user can check out for this employee
        if (req.user.role === types_1.UserRole.EMPLOYEE && req.user.id !== log.employeeId) {
            return res.status(403).json({
                success: false,
                message: 'Access denied'
            });
        }
        if (!log.checkInTime) {
            return res.status(400).json({
                success: false,
                message: 'Cannot check out without check in'
            });
        }
        if (log.checkOutTime) {
            return res.status(400).json({
                success: false,
                message: 'Already checked out'
            });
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
        const responseData = {
            ...updatedLog,
            checkInTime: updatedLog.checkInTime?.toISOString() || null,
            checkOutTime: updatedLog.checkOutTime?.toISOString() || null
        };
        res.json({
            success: true,
            message: 'Check-out berhasil!',
            data: responseData
        });
    }
    catch (error) {
        console.error('Check-out error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
// Get attendance history for an employee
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
        const history = await prisma.attendanceLog.findMany({
            where: { employeeId },
            orderBy: { date: 'desc' }
        });
        // Convert Date objects to strings for API response
        const responseData = history.map(log => ({
            ...log,
            checkInTime: log.checkInTime?.toISOString() || null,
            checkOutTime: log.checkOutTime?.toISOString() || null
        }));
        res.json({
            success: true,
            message: 'Attendance history retrieved',
            data: responseData
        });
    }
    catch (error) {
        console.error('Get attendance history error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
// Get all today's attendance logs (admin/manager only)
router.get('/today-all', auth_1.authenticateToken, (0, auth_1.authorizeRoles)(types_1.UserRole.SUPER_ADMIN, types_1.UserRole.BUSINESS_OWNER, types_1.UserRole.HR_MANAGER, types_1.UserRole.RESTAURANT_MANAGER), async (req, res) => {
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
        });
    }
    catch (error) {
        console.error('Get today all attendance error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
// Update attendance log (admin only)
router.put('/log/:logId', auth_1.authenticateToken, (0, auth_1.authorizeRoles)(types_1.UserRole.SUPER_ADMIN, types_1.UserRole.BUSINESS_OWNER, types_1.UserRole.HR_MANAGER), (0, validation_1.validateUUID)('logId'), async (req, res) => {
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
        const responseData = {
            ...updatedLog,
            checkInTime: updatedLog.checkInTime?.toISOString() || null,
            checkOutTime: updatedLog.checkOutTime?.toISOString() || null
        };
        res.json({
            success: true,
            message: 'Attendance log updated',
            data: responseData
        });
    }
    catch (error) {
        console.error('Update attendance log error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
// Get today's schedule for an employee
router.get('/schedule/:employeeId', auth_1.authenticateToken, (0, validation_1.validateUUID)('employeeId'), async (req, res) => {
    try {
        const { employeeId } = req.params;
        const today = new Date();
        const year = today.getFullYear();
        const month = today.getMonth() + 1;
        const day = today.getDate();
        const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        // Check if user can access this employee's data
        if (req.user.role === types_1.UserRole.EMPLOYEE && req.user.id !== employeeId) {
            return res.status(403).json({
                success: false,
                message: 'Access denied'
            });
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
            });
        }
        else {
            // Default schedule
            res.json({
                success: true,
                message: 'Schedule retrieved',
                data: {
                    shiftName: 'Jadwal Reguler',
                    startTime: '10:00',
                    endTime: '21:00'
                }
            });
        }
    }
    catch (error) {
        console.error('Get schedule error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
exports.default = router;
