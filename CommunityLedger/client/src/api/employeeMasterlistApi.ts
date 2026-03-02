// src/api/employeeMasterlistApi.ts
import { apiFetch } from "../apiClient";
import type {
    EmployeeDto,
    EmployeeBasicInfoDto,
    EmployeeGovernmentInfoDto,
    EmployeeCompensationDto,
    EmployeeSalaryHistoryDto,
    EmployeeDocumentDto,
    PagedResult,
} from "../types/employeesMasterlist";

async function readJsonSafe<T>(res: Response): Promise<T | null> {
    if (res.status === 204) return null;
    const text = await res.text();
    return text ? (JSON.parse(text) as T) : null;
}

type ApiErrorShape = { message?: string; title?: string };

function pickErrorMessage(data: unknown, status: number): string {
    if (typeof data === "string" && data.trim()) return data;
    if (data && typeof data === "object") {
        const obj = data as ApiErrorShape;
        if (obj.message) return obj.message;
        if (obj.title) return obj.title;
    }
    return `Request failed (${status}).`;
}

async function ensureOk<T>(res: Response): Promise<T> {
    const data = await readJsonSafe<unknown>(res);
    if (!res.ok) throw new Error(pickErrorMessage(data, res.status));
    return data as T;
}

export const employeeMasterlistApi = {
    // --------------------------
    // Employees (Masterlist)
    // --------------------------
    async getPaged(args: {
        page: number;
        pageSize: number;
        search?: string;
        departmentId?: number | null;
        positionId?: number | null;
        isActive?: boolean | null;
    }): Promise<PagedResult<EmployeeDto>> {
        const qs = new URLSearchParams();
        qs.set("page", String(args.page));
        qs.set("pageSize", String(args.pageSize));
        if (args.search?.trim()) qs.set("search", args.search.trim());
        if (args.departmentId != null) qs.set("departmentId", String(args.departmentId));
        if (args.positionId != null) qs.set("positionId", String(args.positionId));
        if (args.isActive != null) qs.set("isActive", String(args.isActive));

        const res = await apiFetch(`/api/employees?${qs.toString()}`);
        return ensureOk<PagedResult<EmployeeDto>>(res);
    },

    async getById(id: number): Promise<EmployeeDto> {
        const res = await apiFetch(`/api/employees/${id}`);
        return ensureOk<EmployeeDto>(res);
    },

    async create(dto: EmployeeDto): Promise<{ id: number }> {
        const res = await apiFetch(`/api/employees`, {
            method: "POST",
            body: JSON.stringify(dto),
        });
        return ensureOk<{ id: number }>(res);
    },

    async update(id: number, dto: EmployeeDto): Promise<{ id: number }> {
        const res = await apiFetch(`/api/employees/${id}`, {
            method: "PUT",
            body: JSON.stringify(dto),
        });
        return ensureOk<{ id: number }>(res);
    },

    async remove(id: number): Promise<{ success: boolean }> {
        const res = await apiFetch(`/api/employees/${id}`, { method: "DELETE" });
        return ensureOk<{ success: boolean }>(res);
    },

    // --------------------------
    // Tabs
    // --------------------------
    async getBasicInfo(employeeId: number): Promise<EmployeeBasicInfoDto> {
        const res = await apiFetch(`/api/employees/${employeeId}/basic-info`);
        return ensureOk<EmployeeBasicInfoDto>(res);
    },

    async saveBasicInfo(employeeId: number, dto: EmployeeBasicInfoDto): Promise<{ success: boolean }> {
        const res = await apiFetch(`/api/employees/${employeeId}/basic-info`, {
            method: "PUT",
            body: JSON.stringify(dto),
        });
        return ensureOk<{ success: boolean }>(res);
    },

    async getGovernmentInfo(employeeId: number): Promise<EmployeeGovernmentInfoDto> {
        const res = await apiFetch(`/api/employees/${employeeId}/government-info`);
        return ensureOk<EmployeeGovernmentInfoDto>(res);
    },

    async saveGovernmentInfo(employeeId: number, dto: EmployeeGovernmentInfoDto): Promise<{ success: boolean }> {
        const res = await apiFetch(`/api/employees/${employeeId}/government-info`, {
            method: "PUT",
            body: JSON.stringify(dto),
        });
        return ensureOk<{ success: boolean }>(res);
    },

    async getCompensation(employeeId: number): Promise<EmployeeCompensationDto> {
        const res = await apiFetch(`/api/employees/${employeeId}/compensation`);
        return ensureOk<EmployeeCompensationDto>(res);
    },

    async saveCompensation(employeeId: number, dto: EmployeeCompensationDto): Promise<{ success: boolean }> {
        const res = await apiFetch(`/api/employees/${employeeId}/compensation`, {
            method: "PUT",
            body: JSON.stringify(dto),
        });
        return ensureOk<{ success: boolean }>(res);
    },

    async getSalaryHistory(employeeId: number): Promise<EmployeeSalaryHistoryDto[]> {
        const res = await apiFetch(`/api/employees/${employeeId}/salary-history`);
        return ensureOk<EmployeeSalaryHistoryDto[]>(res);
    },

    async addSalaryHistory(employeeId: number, dto: Omit<EmployeeSalaryHistoryDto, "id">): Promise<{ id: number }> {
        const res = await apiFetch(`/api/employees/${employeeId}/salary-history`, {
            method: "POST",
            body: JSON.stringify({ id: 0, ...dto }),
        });
        return ensureOk<{ id: number }>(res);
    },

    async deleteSalaryHistory(employeeId: number, id: number): Promise<{ success: boolean }> {
        const res = await apiFetch(`/api/employees/${employeeId}/salary-history/${id}`, { method: "DELETE" });
        return ensureOk<{ success: boolean }>(res);
    },

    async getDocuments(employeeId: number): Promise<EmployeeDocumentDto[]> {
        const res = await apiFetch(`/api/employees/${employeeId}/documents`);
        return ensureOk<EmployeeDocumentDto[]>(res);
    },

    async addDocument(employeeId: number, dto: Omit<EmployeeDocumentDto, "id">): Promise<{ id: number }> {
        const res = await apiFetch(`/api/employees/${employeeId}/documents`, {
            method: "POST",
            body: JSON.stringify({ id: 0, ...dto }),
        });
        return ensureOk<{ id: number }>(res);
    },

    async deleteDocument(employeeId: number, id: number): Promise<{ success: boolean }> {
        const res = await apiFetch(`/api/employees/${employeeId}/documents/${id}`, { method: "DELETE" });
        return ensureOk<{ success: boolean }>(res);
    },
};