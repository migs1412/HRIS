// client/src/api/employeesApi.ts
import { apiFetch } from "../apiClient";
import type { PagedResult, RoleDto, UsersDto } from "../types/employees";
export type SaveLinkedResponse = { userId: number };
/**
 * Reads response body safely:
 * - returns null for 204 or empty body
 * - returns parsed JSON if possible
 * - returns raw text if not JSON (e.g. "System.InvalidOperationException...")
 */
async function readBodySafe<T>(res: Response): Promise<T | string | null> {
    if (res.status === 204) return null;

    const text = await res.text();
    if (!text) return null;

    try {
        return JSON.parse(text) as T;
    } catch {
        return text; // not JSON
    }
}

type ApiErrorShape = { message?: string; title?: string; error?: string };

function pickErrorMessage(data: unknown, status: number): string {
    if (typeof data === "string" && data.trim()) return data;

    if (data && typeof data === "object") {
        const obj = data as ApiErrorShape;
        if (obj.message) return obj.message;
        if (obj.title) return obj.title;
        if (obj.error) return obj.error;
    }

    return `Request failed (${status})`;
}

async function throwIfNotOk(res: Response): Promise<void> {
    if (res.ok) return;

    const body = await readBodySafe<unknown>(res);
    throw new Error(pickErrorMessage(body, res.status));
}

async function readJsonOrThrow<T>(res: Response, fallbackError: string): Promise<T> {
    const body = await readBodySafe<T>(res);

    // If server returned non-JSON text but status was OK, treat it as error for JSON endpoints
    if (body === null) throw new Error(fallbackError);
    if (typeof body === "string") throw new Error(body);

    return body;
}

export const employeesApi = {
    async listPaged(page: number, pageSize: number, search?: string): Promise<PagedResult<UsersDto>> {
        const params = new URLSearchParams();
        params.set("page", String(page));
        params.set("pageSize", String(pageSize));
        if (search && search.trim()) params.set("search", search.trim());

        const res = await apiFetch(`/api/maintenance/employees?${params.toString()}`, { method: "GET" });
        await throwIfNotOk(res);

        return await readJsonOrThrow<PagedResult<UsersDto>>(res, "No data returned.");
    },

    async getById(id: number): Promise<UsersDto> {
        const res = await apiFetch(`/api/maintenance/employees/${id}`, { method: "GET" });
        await throwIfNotOk(res);

        return await readJsonOrThrow<UsersDto>(res, "Employee not found.");
    },

    async save(dto: UsersDto): Promise<UsersDto> {
        const res = await apiFetch(`/api/maintenance/employees/save`, {
            method: "POST",
            body: JSON.stringify(dto),
        });
        await throwIfNotOk(res);

        return await readJsonOrThrow<UsersDto>(res, "Save failed.");
    },

    async remove(id: number, userId?: number | null): Promise<void> {
        const qs = userId ? `?userId=${encodeURIComponent(userId)}` : "";
        const res = await apiFetch(`/api/maintenance/employees/${id}${qs}`, { method: "DELETE" });
        await throwIfNotOk(res);
    },

    async roles(): Promise<RoleDto[]> {
        const res = await apiFetch(`/api/maintenance/roles`, { method: "GET" });
        await throwIfNotOk(res);

        const body = await readBodySafe<RoleDto[]>(res);
        if (body === null) return [];
        if (typeof body === "string") throw new Error(body); // backend returned text error with 200
        return body;
    },
   

    async saveLinked(employeeId: number, payload: UsersDto): Promise<{ userId: number }> {
        const res = await apiFetch(`/api/maintenance/employees/${employeeId}/link-user`, {
            method: "POST",
            body: JSON.stringify(payload),
        });
        await throwIfNotOk(res);
        return await readJsonOrThrow<{ userId: number }>(res, "Link user failed.");
    },
};