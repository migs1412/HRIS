export type EmployeeDto = {
    id: number
    userId?: number
    employeeNumber?: string
    firstName?: string
    middleName?: string
    lastName?: string
    fullName?: string
    emailAddress?: string
    phoneNumber?: string
    departmentId?: number
    departmentName?: string
    positionId?: number
    positionName?: string
    genderId?: number
    genderName?: string
    maritalStatus?: number
    maritalStatusName?: string
    birthDate?: string
    address?: string
    emergencyContact?: string
    emergencyContactNo?: string
    profilePicture?: string
    isActive: boolean
}
export type SaveEmployeeDto = {
    id?: number
    employeeNumber?: string
    firstName?: string
    middleName?: string
    lastName?: string

    emailAddress?: string
    phoneNumber?: string
    address?: string

    departmentId?: number
    positionId?: number
    genderId?: number
    maritalStatus?: number

    birthDate?: string

    emergencyContact?: string
    emergencyContactNo?: string

    profilePicture?: string

    isActive: boolean

    photoFile?: File | null
}
export interface EmploymentDetailsDto {
    employeeInformationId: number;
    employmentStatus: number;
    userType: number;
    supervisor?: string | null;  // Add this field
    hireDate: string | null;  // Changed from string to string | null
    regularizationDate: string | null;  // Changed from string to string | null
    employeeRemarks: string | null;  // Changed from string to string | null
}
export interface EmployeeScheduleDto {
    dayOfWeek: number;
    totalHoursPerDay: number;
    shiftFrom: string | null; // Format: "HH:MM:SS"
    shiftTo: string | null;
    breakStart: string | null;
    breakEnd: string | null;
    isRestDay: boolean;
}

export interface DayScheduleResponse {
    dayOfWeek: number;
    dayName: string;
    isRestDay: boolean;
    totalHoursPerDay: number;
    shiftFrom: string | null;
    shiftTo: string | null;
    breakStart: string | null;
    breakEnd: string | null;
}

export interface WeeklyScheduleResponse {
    employeeId: number;
    employeeName: string;
    schedules: DayScheduleResponse[];
}

// Helper enum for days of week
export enum DayOfWeek {
    Sunday = 0,
    Monday = 1,
    Tuesday = 2,
    Wednesday = 3,
    Thursday = 4,
    Friday = 5,
    Saturday = 6
}

// Helper function to get day name
export function getDayName(dayOfWeek: number): string {
    return DayOfWeek[dayOfWeek];
}
// types/employee.ts

// ... existing types

export interface EmployeeGovernmentInformationDto {
    id: number;
    employeeInformationId: number;
    sssNo: string | null;
    tin: string | null;
    philHealthNo: string | null;
    hdmfNo: string | null;
    rdoNo: string | null;
    prcLicenseNo: string | null;
    passportNo: string | null;
    createdDate: string;
    updatedDate: string | null;
    createdBy: number | null;
    updatedBy: number | null;
}

export interface SaveEmployeeGovernmentInformationDto {
    sssNo?: string | null;
    tin?: string | null;
    philHealthNo?: string | null;
    hdmfNo?: string | null;
    rdoNo?: string | null;
    prcLicenseNo?: string | null;
    passportNo?: string | null;
}