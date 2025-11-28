"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const client_1 = require("@prisma/client");
const auth_1 = require("../middleware/auth");
const validation_1 = require("../middleware/validation");
const types_1 = require("../types");
const router = (0, express_1.Router)();
const prisma = new client_1.PrismaClient();
// Get monthly shifts
router.get('/monthly/:month/:year', auth_1.authenticateToken, (0, auth_1.authorizeRoles)(types_1.UserRole.SUPER_ADMIN, types_1.UserRole.BUSINESS_OWNER, types_1.UserRole.HR_MANAGER, types_1.UserRole.RESTAURANT_MANAGER), validation_1.validateMonthYear, async (req, res) => {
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
        });
    }
    catch (error) {
        console.error('Get monthly shifts error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
// Generate default shifts for month
router.post('/generate/:month/:year', auth_1.authenticateToken, (0, auth_1.authorizeRoles)(types_1.UserRole.SUPER_ADMIN, types_1.UserRole.BUSINESS_OWNER, types_1.UserRole.HR_MANAGER), validation_1.validateMonthYear, async (req, res) => {
    try {
        const month = parseInt(req.params.month);
        const year = parseInt(req.params.year);
        // Get all active employees
        const employees = await prisma.employee.findMany({
            where: { isActive: true },
            select: { id: true, name: true, area: true }
        });
        const shifts = [];
        const daysInMonth = new Date(year, month, 0).getDate();
        // Simple shift generation logic - can be enhanced
        for (let day = 1; day <= daysInMonth; day++) {
            const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const dayOfWeek = new Date(year, month - 1, day).getDay(); // 0 = Sunday, 6 = Saturday
            employees.forEach(employee => {
                let shiftType = types_1.ShiftType.OFF;
                // Simple logic: rotate shifts, weekends off for some
                if (dayOfWeek === 0 || dayOfWeek === 6) { // Weekend
                    shiftType = Math.random() > 0.7 ? types_1.ShiftType.MORNING : types_1.ShiftType.OFF;
                }
                else {
                    // Weekday rotation
                    const dayIndex = day % 3;
                    if (dayIndex === 0)
                        shiftType = types_1.ShiftType.MORNING;
                    else if (dayIndex === 1)
                        shiftType = types_1.ShiftType.MIDDLE;
                    else
                        shiftType = types_1.ShiftType.NIGHT;
                }
                if (shiftType !== types_1.ShiftType.OFF) {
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
        });
    }
    catch (error) {
        console.error('Generate shifts error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
// Update shift assignment
router.put('/:id', auth_1.authenticateToken, (0, auth_1.authorizeRoles)(types_1.UserRole.SUPER_ADMIN, types_1.UserRole.BUSINESS_OWNER, types_1.UserRole.HR_MANAGER, types_1.UserRole.RESTAURANT_MANAGER), validation_1.validateShiftUpdate, async (req, res) => {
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
            });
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
        });
    }
    catch (error) {
        console.error('Update shift error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
// Publish shifts for month
router.post('/publish/:month/:year', auth_1.authenticateToken, (0, auth_1.authorizeRoles)(types_1.UserRole.SUPER_ADMIN, types_1.UserRole.BUSINESS_OWNER, types_1.UserRole.HR_MANAGER), validation_1.validateMonthYear, async (req, res) => {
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
        });
    }
    catch (error) {
        console.error('Publish shifts error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
// Helper functions
function getShiftTimes(type) {
    if (type === types_1.ShiftType.OFF)
        return { start: '', end: '' };
    if (type === types_1.ShiftType.MORNING)
        return { start: '10:00', end: '20:00' };
    if (type === types_1.ShiftType.MIDDLE)
        return { start: '11:00', end: '21:00' };
    return { start: '09:00', end: '18:00' };
}
function getShiftColor(type) {
    const colors = {
        [types_1.ShiftType.MORNING]: '#10B981', // green
        [types_1.ShiftType.MIDDLE]: '#F59E0B', // amber
        [types_1.ShiftType.NIGHT]: '#8B5CF6', // purple
        [types_1.ShiftType.OFF]: '#6B7280', // gray
    };
    return colors[type];
}
exports.default = router;
