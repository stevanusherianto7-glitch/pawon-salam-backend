"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const dotenv_1 = __importDefault(require("dotenv"));
const client_1 = require("@prisma/client");
// Import routes
const auth_1 = __importDefault(require("./routes/auth"));
const employee_1 = __importDefault(require("./routes/employee"));
const attendance_1 = __importDefault(require("./routes/attendance"));
const shift_1 = __importDefault(require("./routes/shift"));
const performance_1 = __importDefault(require("./routes/performance"));
const payroll_1 = __importDefault(require("./routes/payroll"));
const jobdesk_1 = __importDefault(require("./routes/jobdesk"));
const leave_1 = __importDefault(require("./routes/leave"));
const message_1 = __importDefault(require("./routes/message"));
const admin_1 = __importDefault(require("./routes/admin"));
const owner_1 = __importDefault(require("./routes/owner"));
// Load environment variables
dotenv_1.default.config();
const app = (0, express_1.default)();
const prisma = new client_1.PrismaClient();
const PORT = process.env.PORT || 3001;
// Rate limiting
const limiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: 'Too many requests from this IP, please try again later.',
});
// Middleware
// app.use(helmet()); // Disabled for development - can cause CORS issues
app.use(limiter);
// Disable CORS completely for development
app.use((0, cors_1.default)({
    origin: true, // Allow all origins
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Origin', 'Accept', 'X-Requested-With', 'Access-Control-Request-Method', 'Access-Control-Request-Headers'],
    exposedHeaders: ['Access-Control-Allow-Origin'],
    preflightContinue: false,
    optionsSuccessStatus: 204
}));
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ extended: true }));
// Make Prisma client available in routes
app.locals.prisma = prisma;
// Routes
app.use('/api/auth', auth_1.default);
app.use('/api/employees', employee_1.default);
app.use('/api/attendance', attendance_1.default);
app.use('/api/shifts', shift_1.default);
app.use('/api/performance', performance_1.default);
app.use('/api/payroll', payroll_1.default);
app.use('/api/jobdesk', jobdesk_1.default);
app.use('/api/leave', leave_1.default);
app.use('/api/messages', message_1.default);
app.use('/api/admin', admin_1.default);
app.use('/api/owner', owner_1.default);
// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
});
// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});
// 404 handler
app.use('*', (req, res) => {
    res.status(404).json({
        success: false,
        message: 'Endpoint not found'
    });
});
// Graceful shutdown
process.on('SIGTERM', async () => {
    console.log('SIGTERM received, shutting down gracefully');
    await prisma.$disconnect();
    process.exit(0);
});
process.on('SIGINT', async () => {
    console.log('SIGINT received, shutting down gracefully');
    await prisma.$disconnect();
    process.exit(0);
});
app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
});
