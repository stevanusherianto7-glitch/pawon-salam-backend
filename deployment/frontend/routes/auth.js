"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const client_1 = require("@prisma/client");
const validation_1 = require("../middleware/validation");
const router = (0, express_1.Router)();
const prisma = new client_1.PrismaClient();
// Helper function to generate JWT token
const generateToken = (userId, role) => {
    return jsonwebtoken_1.default.sign({ userId, role }, process.env.JWT_SECRET || 'your-secret-key', { expiresIn: '24h' });
};
// Regular employee login
router.post('/login', validation_1.validateLogin, async (req, res) => {
    try {
        const { phone, pin } = req.body;
        const employee = await prisma.employee.findUnique({
            where: { phone }
        });
        if (!employee) {
            return res.status(401).json({
                success: false,
                message: 'Nomor HP tidak terdaftar.'
            });
        }
        if (!employee.isActive) {
            return res.status(401).json({
                success: false,
                message: 'Akun tidak aktif.'
            });
        }
        // Verify PIN
        const isValidPin = await bcryptjs_1.default.compare(pin, employee.pin);
        if (!isValidPin) {
            return res.status(401).json({
                success: false,
                message: 'PIN Keamanan salah.'
            });
        }
        // Generate token
        const token = generateToken(employee.id, employee.role);
        // Return employee data without PIN
        const { pin: _, ...employeeData } = employee;
        res.json({
            success: true,
            message: 'Login Berhasil!',
            data: {
                ...employeeData,
                token
            }
        });
    }
    catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
// Super admin login
router.post('/login-super-admin', validation_1.validateSuperAdminLogin, async (req, res) => {
    try {
        const { email, password } = req.body;
        const admin = await prisma.employee.findFirst({
            where: {
                email,
                role: 'SUPER_ADMIN',
                isActive: true
            }
        });
        if (!admin) {
            return res.status(401).json({
                success: false,
                message: 'Akun Super Admin tidak ditemukan.'
            });
        }
        // Check password (for demo, use a simple check - in production use proper hashing)
        if (password !== 'admin123') {
            return res.status(401).json({
                success: false,
                message: 'Password salah.'
            });
        }
        // Generate token
        const token = generateToken(admin.id, admin.role);
        // Return admin data without PIN
        const { pin: _, ...adminData } = admin;
        res.json({
            success: true,
            message: 'Welcome, Super Admin!',
            data: {
                ...adminData,
                token
            }
        });
    }
    catch (error) {
        console.error('Super admin login error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
// Verify token endpoint
router.post('/verify', async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        const token = authHeader && authHeader.split(' ')[1];
        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Token required'
            });
        }
        const decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET || 'your-secret-key');
        const employee = await prisma.employee.findUnique({
            where: { id: decoded.userId },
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
        if (!employee || !employee.isActive) {
            return res.status(401).json({
                success: false,
                message: 'Invalid token'
            });
        }
        res.json({
            success: true,
            message: 'Token valid',
            data: employee
        });
    }
    catch (error) {
        res.status(401).json({
            success: false,
            message: 'Invalid token'
        });
    }
});
exports.default = router;
