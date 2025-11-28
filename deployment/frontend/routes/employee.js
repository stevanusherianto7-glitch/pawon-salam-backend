"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const client_1 = require("@prisma/client");
const auth_1 = require("../middleware/auth");
const validation_1 = require("../middleware/validation");
const types_1 = require("../types");
const router = (0, express_1.Router)();
const prisma = new client_1.PrismaClient();
// Get all employees (admin/manager only)
router.get('/', auth_1.authenticateToken, (0, auth_1.authorizeRoles)(types_1.UserRole.SUPER_ADMIN, types_1.UserRole.BUSINESS_OWNER, types_1.UserRole.HR_MANAGER, types_1.UserRole.RESTAURANT_MANAGER), async (req, res) => {
    try {
        const employees = await prisma.employee.findMany({
            where: { isActive: true },
            select: {
                id: true,
                name: true,
                phone: true,
                email: true,
                role: true,
                department: true,
                area: true,
                avatarUrl: true,
                birthDate: true,
                joinDate: true,
                isActive: true
            },
            orderBy: { name: 'asc' }
        });
        res.json({
            success: true,
            message: 'Employees retrieved successfully',
            data: employees
        });
    }
    catch (error) {
        console.error('Get employees error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
// Create new employee
router.post('/', auth_1.authenticateToken, (0, auth_1.authorizeRoles)(types_1.UserRole.SUPER_ADMIN, types_1.UserRole.BUSINESS_OWNER, types_1.UserRole.HR_MANAGER), validation_1.validateEmployeeCreate, async (req, res) => {
    try {
        const { name, phone, email, pin, role, department, area, birthDate, joinDate, avatarUrl, isActive } = req.body;
        // Check if phone already exists
        const existingEmployee = await prisma.employee.findUnique({
            where: { phone }
        });
        if (existingEmployee) {
            return res.status(400).json({
                success: false,
                message: 'Nomor HP sudah terdaftar.'
            });
        }
        // Check if email already exists (if provided)
        if (email) {
            const existingEmail = await prisma.employee.findUnique({
                where: { email }
            });
            if (existingEmail) {
                return res.status(400).json({
                    success: false,
                    message: 'Email sudah terdaftar.'
                });
            }
        }
        // Hash PIN
        const hashedPin = await bcryptjs_1.default.hash(pin, 10);
        // Generate avatar URL if not provided
        const defaultAvatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random`;
        const employee = await prisma.employee.create({
            data: {
                name,
                phone,
                email,
                pin: hashedPin,
                role,
                department,
                area,
                avatarUrl: avatarUrl || defaultAvatarUrl,
                birthDate: birthDate ? new Date(birthDate) : null,
                joinDate: joinDate ? new Date(joinDate) : new Date(),
                isActive: isActive !== undefined ? isActive : true
            },
            select: {
                id: true,
                name: true,
                phone: true,
                email: true,
                role: true,
                department: true,
                area: true,
                avatarUrl: true,
                birthDate: true,
                joinDate: true,
                isActive: true
            }
        });
        res.status(201).json({
            success: true,
            message: 'Karyawan berhasil ditambahkan',
            data: employee
        });
    }
    catch (error) {
        console.error('Create employee error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
// Update employee
router.put('/:id', auth_1.authenticateToken, (0, auth_1.authorizeRoles)(types_1.UserRole.SUPER_ADMIN, types_1.UserRole.BUSINESS_OWNER, types_1.UserRole.HR_MANAGER), validation_1.validateEmployeeUpdate, async (req, res) => {
    try {
        const { id } = req.params;
        const { name, phone, email, pin, role, department, area, birthDate, joinDate, avatarUrl, isActive } = req.body;
        // Check if employee exists
        const existingEmployee = await prisma.employee.findUnique({
            where: { id }
        });
        if (!existingEmployee) {
            return res.status(404).json({
                success: false,
                message: 'Karyawan tidak ditemukan'
            });
        }
        // Check phone uniqueness if changed
        if (phone && phone !== existingEmployee.phone) {
            const phoneExists = await prisma.employee.findUnique({
                where: { phone }
            });
            if (phoneExists) {
                return res.status(400).json({
                    success: false,
                    message: 'Nomor HP sudah digunakan.'
                });
            }
        }
        // Check email uniqueness if changed
        if (email && email !== existingEmployee.email) {
            const emailExists = await prisma.employee.findUnique({
                where: { email }
            });
            if (emailExists) {
                return res.status(400).json({
                    success: false,
                    message: 'Email sudah digunakan.'
                });
            }
        }
        const updateData = {};
        if (name !== undefined)
            updateData.name = name;
        if (phone !== undefined)
            updateData.phone = phone;
        if (email !== undefined)
            updateData.email = email;
        if (role !== undefined)
            updateData.role = role;
        if (department !== undefined)
            updateData.department = department;
        if (area !== undefined)
            updateData.area = area;
        if (birthDate !== undefined)
            updateData.birthDate = birthDate ? new Date(birthDate) : null;
        if (joinDate !== undefined)
            updateData.joinDate = joinDate ? new Date(joinDate) : null;
        if (avatarUrl !== undefined)
            updateData.avatarUrl = avatarUrl;
        if (isActive !== undefined)
            updateData.isActive = isActive;
        // Hash PIN if provided
        if (pin !== undefined) {
            updateData.pin = await bcryptjs_1.default.hash(pin, 10);
        }
        const employee = await prisma.employee.update({
            where: { id },
            data: updateData,
            select: {
                id: true,
                name: true,
                phone: true,
                email: true,
                role: true,
                department: true,
                area: true,
                avatarUrl: true,
                birthDate: true,
                joinDate: true,
                isActive: true
            }
        });
        res.json({
            success: true,
            message: 'Data berhasil diperbarui',
            data: employee
        });
    }
    catch (error) {
        console.error('Update employee error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
// Get employee birthdays
router.get('/birthdays', auth_1.authenticateToken, (0, auth_1.authorizeRoles)(types_1.UserRole.SUPER_ADMIN, types_1.UserRole.BUSINESS_OWNER, types_1.UserRole.HR_MANAGER), async (req, res) => {
    try {
        const today = new Date();
        const month = today.getMonth() + 1;
        const day = today.getDate();
        const birthdays = await prisma.employee.findMany({
            where: {
                isActive: true,
                birthDate: {
                    not: null
                }
            },
            select: {
                id: true,
                name: true,
                phone: true,
                email: true,
                role: true,
                department: true,
                area: true,
                avatarUrl: true,
                birthDate: true,
                joinDate: true,
                isActive: true
            }
        });
        // Filter for today's birthdays
        const todayBirthdays = birthdays.filter(employee => {
            if (!employee.birthDate)
                return false;
            const bdate = new Date(employee.birthDate);
            return (bdate.getMonth() + 1) === month && bdate.getDate() === day;
        });
        res.json({
            success: true,
            message: 'Birthdays fetched',
            data: todayBirthdays
        });
    }
    catch (error) {
        console.error('Get birthdays error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
// Get single employee
router.get('/:id', auth_1.authenticateToken, (0, auth_1.authorizeRoles)(types_1.UserRole.SUPER_ADMIN, types_1.UserRole.BUSINESS_OWNER, types_1.UserRole.HR_MANAGER, types_1.UserRole.RESTAURANT_MANAGER), (0, validation_1.validateUUID)('id'), async (req, res) => {
    try {
        const { id } = req.params;
        const employee = await prisma.employee.findUnique({
            where: { id },
            select: {
                id: true,
                name: true,
                phone: true,
                email: true,
                role: true,
                department: true,
                area: true,
                avatarUrl: true,
                birthDate: true,
                joinDate: true,
                isActive: true
            }
        });
        if (!employee) {
            return res.status(404).json({
                success: false,
                message: 'Karyawan tidak ditemukan'
            });
        }
        res.json({
            success: true,
            message: 'Employee retrieved successfully',
            data: employee
        });
    }
    catch (error) {
        console.error('Get employee error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
exports.default = router;
