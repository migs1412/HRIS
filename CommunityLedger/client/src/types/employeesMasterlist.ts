// src/types/employeesMasterlist.ts

export type EmployeeDto = {
    id: number;
    userId: number | null;

    employeeNo: string;
    firstName: string;
    middleName: string | null;
    lastName: string;
    suffix: string | null;

    email: string | null;
    mobileNo: string | null;

    companyLookupId: number | null;
    officeLookupId: number | null;

    departmentLookupId: number | null;
    divisionLookupId: number | null;
    jobPositionLookupId: number | null;

    employmentTypeLookupId: number | null;
    employeeStatusLookupId: number | null;

    hireDate: string | null;
    regularizationDate: string | null;
    separationDate: string | null;

    isActive: boolean;

    // display (from backend list)
    companyName?: string | null;
    officeName?: string | null;
    departmentName?: string | null;
    divisionName?: string | null;
    jobPositionName?: string | null;
    employmentTypeName?: string | null;
    employeeStatusName?: string | null;
};

export type EmployeeBasicInfoDto = {
    birthDate: string | null;
    genderLookupId: number | null;
    civilStatusLookupId: number | null;
    nationalityLookupId: number | null;

    addressLine1: string | null;
    addressLine2: string | null;
    city: string | null;
    province: string | null;
    zipCode: string | null;

    emergencyContactName: string | null;
    emergencyContactNo: string | null;
    emergencyContactRelationshipLookupId: number | null;

    photoUrl: string | null;
};

export type EmployeeGovernmentInfoDto = {
    sssNo: string | null;
    philHealthNo: string | null;
    pagIbigNo: string | null;
    tin: string | null;
    rdoCode: string | null;
    taxStatusLookupId: number | null;
};

export type EmployeeCompensationDto = {
    payFrequencyLookupId: number | null;
    monthlyRate: number | null;
    dailyRate: number | null;
    hourlyRate: number | null;
    allowancesTotal: number | null;
    bankName: string | null;
    bankAccountNo: string | null;
};

export type EmployeeSalaryHistoryDto = {
    id: number;
    effectiveDate: string; // yyyy-mm-dd or ISO
    monthlyRate: number | null;
    reason: string | null;
};

export type EmployeeDocumentDto = {
    id: number;
    documentTypeId: number;
    fileName: string;
    fileUrl: string;
    issuedDate: string | null;
    expiryDate: string | null;
    statusLookupId: number | null;
    remarks: string | null;
};

export type PagedResult<T> = {
    items: T[];
    page: number;
    pageSize: number;
    totalCount: number;
    totalPages: number;
};