import { apiFetch } from "../apiClient";
import type { PagedResult } from "../types/PagedResult";
import type { EmployeeDto, SaveEmployeeDto, EmploymentDetailsDto, EmployeeScheduleDto, WeeklyScheduleResponse, EmployeeGovernmentInformationDto, SaveEmployeeGovernmentInformationDto } from "../types/employee";

async function readJsonSafe<T>(res: Response): Promise<T | string | null> {
    if (res.status === 204) return null;

    const text = await res.text();
    if (!text) return null;

    try {
        return JSON.parse(text) as T;
    } catch {
        return text;
    }
}

type ApiErrorShape = {
    message?: string;
    title?: string;
};

function pickErrorMessage(data: unknown, status: number): string {
    if (typeof data === "string" && data.trim()) return data;

    if (data && typeof data === "object") {
        const obj = data as ApiErrorShape;
        if (obj.message) return obj.message;
        if (obj.title) return obj.title;
    }

    return `Request failed (${status})`;
}

async function throwIfNotOk(res: Response): Promise<void> {
    if (res.ok) return;
    const data = await readJsonSafe<unknown>(res);
    throw new Error(pickErrorMessage(data, res.status));
}

export const employeesApi = {

    async listPaged(
        page: number,
        pageSize: number,
        search?: string
    ): Promise<PagedResult<EmployeeDto>> {

        const params = new URLSearchParams();
        params.set("page", String(page));
        params.set("pageSize", String(pageSize));

        if (search && search.trim())
            params.set("search", search.trim());

        const res = await apiFetch(`/api/employees?${params.toString()}`, {
            method: "GET",
        });

        await throwIfNotOk(res);

        const data = await readJsonSafe<PagedResult<EmployeeDto>>(res);
        if (!data || typeof data === "string")
            throw new Error("No data returned.");

        return data;
    },

    async getById(id: number): Promise<EmployeeDto> {

        const res = await apiFetch(`/api/employees/${id}`, {
            method: "GET",
        });

        await throwIfNotOk(res);

        const data = await readJsonSafe<EmployeeDto>(res);
        if (!data || typeof data === "string")
            throw new Error("Employee not found.");

        return data;
    },

    async save(dto: SaveEmployeeDto): Promise<EmployeeDto> {

        const res = await apiFetch(`/api/employees/save`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(dto),
        });

        await throwIfNotOk(res);

        const data = await readJsonSafe<EmployeeDto>(res);
        if (!data || typeof data === "string")
            throw new Error("Save failed.");

        return data;
    },

    async remove(id: number): Promise<void> {

        const res = await apiFetch(`/api/employees/${id}`, {
            method: "DELETE",
        });

        await throwIfNotOk(res);
    },

    async usersDropdown(): Promise<{ id: number; fullName: string; email: string }[]> {

        const res = await apiFetch(`/api/employees/users`, {
            method: "GET",
        });

        await throwIfNotOk(res);

        const data = await readJsonSafe<{ id: number; fullName: string; email: string }[]>(res);

        if (!data || typeof data === "string")
            return [];

        return data;
    },

    async dropdowns(): Promise<{
        departments: { id: number; name: string }[]
        positions: { id: number; name: string }[]
        genders: { id: number; name: string }[]
        maritalStatuses: { id: number; name: string }[]
    }> {

        const res = await apiFetch(`/api/employees/dropdowns`, {
            method: "GET",
        });

        await throwIfNotOk(res);

        const data = await readJsonSafe<{
            departments: { id: number; name: string }[]
            positions: { id: number; name: string }[]
            genders: { id: number; name: string }[]
            maritalStatuses: { id: number; name: string }[]
        }>(res);

        if (!data || typeof data === "string")
            throw new Error("Failed to load dropdown data.");

        return data;
    },

    // ✅ FIXED: Use apiFetch instead of direct fetch for consistency
    // In employeesApi.ts
    async uploadPhoto(file: File): Promise<string> {
        const formData = new FormData();
        formData.append("file", file); // Make sure the field name matches backend "File" property

        try {
            // Use direct fetch instead of apiFetch for multipart to avoid header issues
            const response = await fetch("https://localhost:44333/api/employees/upload-photo", {
                method: "POST",
                body: formData,
                // Don't set Content-Type header - let browser set it with boundary
            });

            if (!response.ok) {
                const errorText = await response.text();
                console.error("Upload failed:", response.status, errorText);
                throw new Error(`Upload failed: ${response.status} - ${errorText}`);
            }

            const data = await response.json();

            if (!data || !data.path) {
                throw new Error("No path returned from upload");
            }

            return data.path;
        } catch (error) {
            console.error("Photo upload error:", error);
            throw error;
        }
    },

    // Get employment details by employeeId
    async getEmploymentDetails(employeeId: number): Promise<EmploymentDetailsDto | null> {

        const res = await apiFetch(`/api/employees/employment-details/${employeeId}`, {
            method: "GET",
        });

        await throwIfNotOk(res);

        const data = await readJsonSafe<EmploymentDetailsDto>(res);

        if (!data || typeof data === "string")
            return null;

        return data;
    },

    // Save employment details
    async saveEmploymentDetails(dto: EmploymentDetailsDto): Promise<void> {

        const res = await apiFetch(`/api/employees/save-employment-details`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(dto),
        });

        await throwIfNotOk(res);
    },

    // Generic lookup (EmploymentStatus)
    async getLookups(type: string): Promise<{ id: number; name: string }[]> {

        // ✅ FIXED: URL encode the type parameter
        const encodedType = encodeURIComponent(type);
        const res = await apiFetch(`/api/employees/employment-details/lookups?type=${encodedType}`, {
            method: "GET",
        });

        await throwIfNotOk(res);

        const data = await readJsonSafe<{ id: number; name: string }[]>(res);

        if (!data || typeof data === "string")
            return [];

        return data;
    },

    // Roles dropdown (UserType)
    async getRoles(): Promise<{ id: number; name: string }[]> {

        const res = await apiFetch(`/api/employees/employment-details/roles`, {
            method: "GET",
        });

        await throwIfNotOk(res);

        const data = await readJsonSafe<{ id: number; name: string }[]>(res);

        if (!data || typeof data === "string")
            return [];

        return data;
    },
    async getDepartmentSupervisor(departmentId: number): Promise<string | null> {
        const res = await apiFetch(`/api/employees/departments/${departmentId}/supervisor`, {
            method: "GET",
        });

        await throwIfNotOk(res);

        const data = await readJsonSafe<{ supervisorName: string }>(res);

        if (!data || typeof data === "string")
            return null;

        return data.supervisorName;
    },
    async getEmployeeSchedules(employeeId: number): Promise<EmployeeScheduleDto[]> {
        const res = await apiFetch(`/api/employees/${employeeId}/schedules`, {
            method: "GET",
        });

        await throwIfNotOk(res);

        const data = await readJsonSafe<EmployeeScheduleDto[]>(res);
        if (!data || typeof data === "string")
            return [];

        return data;
    },

    /**
     * Get schedule for a specific employee and day of week
     */
    async getEmployeeScheduleByDay(employeeId: number, dayOfWeek: number): Promise<EmployeeScheduleDto | null> {
        const res = await apiFetch(`/api/employees/${employeeId}/schedules/${dayOfWeek}`, {
            method: "GET",
        });

        await throwIfNotOk(res);

        const data = await readJsonSafe<EmployeeScheduleDto>(res);
        if (!data || typeof data === "string")
            return null;

        return data;
    },

    /**
     * Create or update schedule for a specific day
     */
    async createOrUpdateSchedule(employeeId: number, scheduleDto: EmployeeScheduleDto): Promise<EmployeeScheduleDto> {
        const res = await apiFetch(`/api/employees/${employeeId}/schedules`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(scheduleDto),
        });

        await throwIfNotOk(res);

        const data = await readJsonSafe<EmployeeScheduleDto>(res);
        if (!data || typeof data === "string")
            throw new Error("Failed to save schedule");

        return data;
    },

    /**
     * Bulk create/update schedules for an employee (all days of week)
     */
    async bulkUpdateSchedules(employeeId: number, schedulesDto: EmployeeScheduleDto[]): Promise<void> {
        const res = await apiFetch(`/api/employees/${employeeId}/schedules/bulk`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(schedulesDto),
        });

        await throwIfNotOk(res);
    },

    /**
     * Update specific schedule for an employee
     */
    async updateSchedule(employeeId: number, dayOfWeek: number, scheduleDto: EmployeeScheduleDto): Promise<EmployeeScheduleDto> {
        const res = await apiFetch(`/api/employees/${employeeId}/schedules/${dayOfWeek}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(scheduleDto),
        });

        await throwIfNotOk(res);

        const data = await readJsonSafe<EmployeeScheduleDto>(res);
        if (!data || typeof data === "string")
            throw new Error("Failed to update schedule");

        return data;
    },

    /**
     * Delete schedule for a specific employee and day
     */
    async deleteSchedule(employeeId: number, dayOfWeek: number): Promise<void> {
        const res = await apiFetch(`/api/employees/${employeeId}/schedules/${dayOfWeek}`, {
            method: "DELETE",
        });

        await throwIfNotOk(res);
    },

    /**
     * Delete all schedules for an employee
     */
    async deleteAllSchedules(employeeId: number): Promise<void> {
        const res = await apiFetch(`/api/employees/${employeeId}/schedules`, {
            method: "DELETE",
        });

        await throwIfNotOk(res);
    },

    /**
     * Get weekly schedule for an employee (formatted with all days)
     */
    async getWeeklySchedule(employeeId: number): Promise<WeeklyScheduleResponse | null> {
        const res = await apiFetch(`/api/employees/${employeeId}/weekly-schedule`, {
            method: "GET",
        });

        await throwIfNotOk(res);

        const data = await readJsonSafe<WeeklyScheduleResponse>(res);
        if (!data || typeof data === "string")
            return null;

        return data;
    },
    async getGovernmentInformation(employeeId: number): Promise<EmployeeGovernmentInformationDto | null> {
        const res = await apiFetch(`/api/employees/${employeeId}/government-information`, {
            method: "GET",
        });

        await throwIfNotOk(res);

        const data = await readJsonSafe<EmployeeGovernmentInformationDto>(res);
        if (!data || typeof data === "string")
            return null;

        return data;
    },

    /**
     * Create or update government information for an employee
     */
    async saveGovernmentInformation(employeeId: number, dto: SaveEmployeeGovernmentInformationDto): Promise<EmployeeGovernmentInformationDto> {
        const res = await apiFetch(`/api/employees/${employeeId}/government-information`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(dto),
        });

        await throwIfNotOk(res);

        const data = await readJsonSafe<EmployeeGovernmentInformationDto>(res);
        if (!data || typeof data === "string")
            throw new Error("Failed to save government information");

        return data;
    },

    /**
     * Update specific fields of government information for an employee
     */
    async patchGovernmentInformation(
        employeeId: number,
        patchData: Partial<SaveEmployeeGovernmentInformationDto>
    ): Promise<EmployeeGovernmentInformationDto> {
        const res = await apiFetch(`/api/employees/${employeeId}/government-information`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(patchData),
        });

        await throwIfNotOk(res);

        const data = await readJsonSafe<EmployeeGovernmentInformationDto>(res);
        if (!data || typeof data === "string")
            throw new Error("Failed to update government information");

        return data;
    },

    /**
     * Delete government information for an employee
     */
    async deleteGovernmentInformation(employeeId: number): Promise<void> {
        const res = await apiFetch(`/api/employees/${employeeId}/government-information`, {
            method: "DELETE",
        });

        await throwIfNotOk(res);
    },
};