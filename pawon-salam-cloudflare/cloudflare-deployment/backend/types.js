"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MessageAudience = exports.PayslipStatus = exports.LeaveRequestStatus = exports.SHIFT_COLORS = exports.ShiftType = exports.EmployeeArea = exports.UserRole = void 0;
var UserRole;
(function (UserRole) {
    UserRole["SUPER_ADMIN"] = "SUPER_ADMIN";
    UserRole["BUSINESS_OWNER"] = "BUSINESS_OWNER";
    UserRole["RESTAURANT_MANAGER"] = "RESTAURANT_MANAGER";
    UserRole["HR_MANAGER"] = "HR_MANAGER";
    UserRole["FINANCE_MANAGER"] = "FINANCE_MANAGER";
    UserRole["MARKETING_MANAGER"] = "MARKETING_MANAGER";
    UserRole["EMPLOYEE"] = "EMPLOYEE";
})(UserRole || (exports.UserRole = UserRole = {}));
var EmployeeArea;
(function (EmployeeArea) {
    EmployeeArea["FOH"] = "FOH";
    EmployeeArea["BOH"] = "BOH";
})(EmployeeArea || (exports.EmployeeArea = EmployeeArea = {}));
var ShiftType;
(function (ShiftType) {
    ShiftType["MORNING"] = "MORNING";
    ShiftType["MIDDLE"] = "MIDDLE";
    ShiftType["NIGHT"] = "NIGHT";
    ShiftType["OFF"] = "OFF";
})(ShiftType || (exports.ShiftType = ShiftType = {}));
exports.SHIFT_COLORS = {
    [ShiftType.MORNING]: '#10B981', // green
    [ShiftType.MIDDLE]: '#F59E0B', // amber
    [ShiftType.NIGHT]: '#8B5CF6', // purple
    [ShiftType.OFF]: '#6B7280', // gray
};
var LeaveRequestStatus;
(function (LeaveRequestStatus) {
    LeaveRequestStatus["PENDING"] = "PENDING";
    LeaveRequestStatus["APPROVED"] = "APPROVED";
    LeaveRequestStatus["REJECTED"] = "REJECTED";
})(LeaveRequestStatus || (exports.LeaveRequestStatus = LeaveRequestStatus = {}));
var PayslipStatus;
(function (PayslipStatus) {
    PayslipStatus["DRAFT"] = "DRAFT";
    PayslipStatus["SENT"] = "SENT";
})(PayslipStatus || (exports.PayslipStatus = PayslipStatus = {}));
var MessageAudience;
(function (MessageAudience) {
    MessageAudience["ALL_STAFF"] = "ALL_STAFF";
    MessageAudience["ALL_MANAGERS"] = "ALL_MANAGERS";
    MessageAudience["BUSINESS_OWNER"] = "BUSINESS_OWNER";
    MessageAudience["HR_MANAGER"] = "HR_MANAGER";
})(MessageAudience || (exports.MessageAudience = MessageAudience = {}));
