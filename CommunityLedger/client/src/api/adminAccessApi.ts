// client/src/api/adminAccessApi.ts
import { apiFetch } from "../apiClient";
import type {
    RoleDto,
    RoleAccessDto,
    SaveRoleAccessDto,
    CreateRoleDto,
    UpdateRoleDto,
} from "../types/role";
import type { SystemModuleDto } from "../types/systemModule";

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

export const adminAccessApi = {
    // ---------------------------
    // ROLES
    // ---------------------------
    async listRoles(): Promise<RoleDto[]> {
        const res = await apiFetch(`/api/admin-access/roles`, { method: "GET" });
        await throwIfNotOk(res);

        const body = await readBodySafe<RoleDto[]>(res);
        if (body === null) return [];
        if (typeof body === "string") throw new Error(body);
        return body;
    },

    async getRole(id: number): Promise<RoleDto> {
        const res = await apiFetch(`/api/admin-access/roles/${id}`, { method: "GET" });
        await throwIfNotOk(res);

        return await readJsonOrThrow<RoleDto>(res, "Role not found.");
    },

    async createRole(dto: CreateRoleDto): Promise<{ id: number; name: string }> {
        const res = await apiFetch(`/api/admin-access/roles`, {
            method: "POST",
            body: JSON.stringify(dto),
        });
        await throwIfNotOk(res);

        return await readJsonOrThrow<{ id: number; name: string }>(res, "Create role failed.");
    },

    async updateRole(id: number, dto: UpdateRoleDto): Promise<{ id: number; name: string }> {
        const res = await apiFetch(`/api/admin-access/roles/${id}`, {
            method: "PUT",
            body: JSON.stringify(dto),
        });
        await throwIfNotOk(res);

        // if your backend returns JSON (recommended), read it; otherwise ignore
        const body = await readBodySafe<{ id: number; name: string }>(res);
        if (body === null) return { id, name: dto.name };
        if (typeof body === "string") throw new Error(body);
        return body;
    },

    async deleteRole(id: number): Promise<void> {
        const res = await apiFetch(`/api/admin-access/roles/${id}`, { method: "DELETE" });
        await throwIfNotOk(res);
    },

    // ---------------------------
    // MODULES
    // ---------------------------
    async listModules(): Promise<SystemModuleDto[]> {
        const res = await apiFetch(`/api/admin-access/modules`, { method: "GET" });
        await throwIfNotOk(res);

        const body = await readBodySafe<SystemModuleDto[]>(res);
        if (body === null) return [];
        if (typeof body === "string") throw new Error(body);
        return body;
    },

    // ---------------------------
    // ROLE ACCESS
    // ---------------------------
    async getRoleAccess(roleId: number, moduleId: number): Promise<RoleAccessDto> {
        const params = new URLSearchParams();
        params.set("roleId", String(roleId));
        params.set("moduleId", String(moduleId));

        const res = await apiFetch(`/api/admin-access/role-access?${params.toString()}`, {
            method: "GET",
        });
        await throwIfNotOk(res);

        return await readJsonOrThrow<RoleAccessDto>(res, "No access data returned.");
    },

    async saveRoleAccess(roleId: number, moduleId: number, dto: SaveRoleAccessDto): Promise<void> {
        const params = new URLSearchParams();
        params.set("roleId", String(roleId));
        params.set("moduleId", String(moduleId));

        const res = await apiFetch(`/api/admin-access/role-access?${params.toString()}`, {
            method: "PUT",
            body: JSON.stringify(dto),
        });
        await throwIfNotOk(res);
    },
};