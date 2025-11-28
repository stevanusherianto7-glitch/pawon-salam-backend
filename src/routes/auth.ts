import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import { validateLogin, validateSuperAdminLogin } from '../middleware/validation';
import { ApiResponse } from '../types';

const router = Router();
const prisma = new PrismaClient();

// Helper function to generate JWT token
const generateToken = (userId: string, role: string) => {
  return jwt.sign(
    { userId, role },
    process.env.JWT_SECRET || 'your-secret-key',
    { expiresIn: '24h' }
  );
};

// Regular employee login
router.post('/login', validateLogin, async (req: Request, res: Response) => {
  try {
    const { phone, pin } = req.body;

    const employee = await prisma.employee.findUnique({
      where: { phone }
    });

    if (!employee) {
      return res.status(401).json({
        success: false,
        message: 'Nomor HP tidak terdaftar.'
      } as ApiResponse);
    }

    if (!employee.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Akun tidak aktif.'
      } as ApiResponse);
    }

    // Verify PIN
    const isValidPin = await bcrypt.compare(pin, employee.pin);
    if (!isValidPin) {
      return res.status(401).json({
        success: false,
        message: 'PIN Keamanan salah.'
      } as ApiResponse);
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
    } as ApiResponse);
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    } as ApiResponse);
  }
});

// Super admin login
router.post('/login-super-admin', validateSuperAdminLogin, async (req: Request, res: Response) => {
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
      } as ApiResponse);
    }

    // Check password (for demo, use a simple check - in production use proper hashing)
    if (password !== 'admin123') {
      return res.status(401).json({
        success: false,
        message: 'Password salah.'
      } as ApiResponse);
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
    } as ApiResponse);
  } catch (error) {
    console.error('Super admin login error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    } as ApiResponse);
  }
});

// Verify token endpoint
router.post('/verify', async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Token required'
      } as ApiResponse);
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key') as any;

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
      } as ApiResponse);
    }

    res.json({
      success: true,
      message: 'Token valid',
      data: employee
    } as ApiResponse);
  } catch (error) {
    res.status(401).json({
      success: false,
      message: 'Invalid token'
    } as ApiResponse);
  }
});

export default router;
