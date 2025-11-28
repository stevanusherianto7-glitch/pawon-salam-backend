export interface ApiResponse<T = any> {
    success: boolean;
    message: string;
    data?: T;
}
export declare enum UserRole {
    SUPER_ADMIN = "SUPER_ADMIN",
    BUSINESS_OWNER = "BUSINESS_OWNER",
    RESTAURANT_MANAGER = "RESTAURANT_MANAGER",
    HR_MANAGER = "HR_MANAGER",
    FINANCE_MANAGER = "FINANCE_MANAGER",
    MARKETING_MANAGER = "MARKETING_MANAGER",
    EMPLOYEE = "EMPLOYEE"
}
export declare enum EmployeeArea {
    FOH = "FOH",
    BOH = "BOH"
}
export declare enum ShiftType {
    MORNING = "MORNING",
    MIDDLE = "MIDDLE",
    NIGHT = "NIGHT",
    OFF = "OFF"
}
export declare const SHIFT_COLORS: Record<ShiftType, string>;
export declare enum LeaveRequestStatus {
    PENDING = "PENDING",
    APPROVED = "APPROVED",
    REJECTED = "REJECTED"
}
export declare enum PayslipStatus {
    DRAFT = "DRAFT",
    SENT = "SENT"
}
export declare enum MessageAudience {
    ALL_STAFF = "ALL_STAFF",
    ALL_MANAGERS = "ALL_MANAGERS",
    BUSINESS_OWNER = "BUSINESS_OWNER",
    HR_MANAGER = "HR_MANAGER"
}
export interface Employee {
    id: string;
    name: string;
    phone: string;
    email: string | null;
    pin: string;
    role: string;
    department: string | null;
    area: string | null;
    avatarUrl: string | null;
    birthDate: string | null;
    joinDate: string;
    isActive: boolean;
}
export interface AttendanceLog {
    id: string;
    employeeId: string;
    date: string;
    checkInTime: string | null;
    checkOutTime: string | null;
    checkInLocation: string | null;
    checkOutLocation: string | null;
    checkInNotes: string | null;
    checkOutNotes: string | null;
}
export interface ShiftAssignment {
    id: string;
    employeeId: string;
    date: string;
    type: string;
    startTime: string;
    endTime: string;
    color: string;
    isPublished: boolean;
}
export interface JobdeskSubmission {
    id: string;
    employeeId: string;
    date: string;
    area: string;
    completedTaskIds: string;
    lastUpdated: string;
    managerNote: string | null;
}
export interface DailyPerformanceSnapshot {
    id: string;
    employeeId: string;
    date: string;
    attendanceScore: number | null;
    cleanlinessScore: number | null;
    teamworkScore: number | null;
    customerServiceScore: number | null;
    overallScore: number | null;
    notes: string | null;
}
export interface PerformanceReview {
    id: string;
    employeeId: string;
    reviewerId: string;
    periodMonth: number;
    periodYear: number;
    attendanceScore: number | null;
    cleanlinessScore: number | null;
    teamworkScore: number | null;
    customerServiceScore: number | null;
    overallScore: number | null;
    achievements: string | null;
    improvements: string | null;
    goals: string | null;
    reviewerNotes: string | null;
}
export interface Payslip {
    id: string;
    employeeId: string;
    periodMonth: number;
    periodYear: number;
    basicSalary: number;
    allowances: number;
    deductions: number;
    overtimePay: number;
    totalAmount: number;
    status: string;
    isVisibleToEmployee: boolean;
    notes: string | null;
}
export interface LeaveRequest {
    id: string;
    employeeId: string;
    startDate: string;
    endDate: string;
    reason: string;
    status: string;
    approvedBy: string | null;
    approvedAt: string | null;
    notes: string | null;
}
export interface Message {
    id: string;
    senderId: string;
    senderName: string;
    senderAvatarUrl: string | null;
    senderRole: string;
    content: string;
    timestamp: string;
    audience: string;
    readBy: string;
}
