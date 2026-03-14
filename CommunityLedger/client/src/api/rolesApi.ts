import { apiFetch } from "../apiClient";
import type { PagedResult } from "../types/PagedResult";
import type { RoleClaimPermissionDto, RoleDto, RoleListDto, SaveRoleDto } from "../types/role";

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

export const rolesApi = {
    async listPaged(page: number, pageSize: number, search?: string): Promise<PagedResult<RoleListDto>> {
        const params = new URLSearchParams();
        params.set("pageNumber", String(page));
        params.set("pageSize", String(pageSize));
        if (search && search.trim()) params.set("search", search.trim());

        const res = await apiFetch(`/api/roles?${params.toString()}`, { method: "GET" });
        await throwIfNotOk(res);

        const data = await readJsonSafe<PagedResult<RoleListDto>>(res);
        if (!data || typeof data === "string") throw new Error("No data returned.");
        return data;
    },

    async getModulesTemplate(): Promise<RoleClaimPermissionDto[]> {
        const res = await apiFetch(`/api/roles/modules-template`, { method: "GET" });
        await throwIfNotOk(res);

        const data = await readJsonSafe<RoleClaimPermissionDto[]>(res);
        if (!data || typeof data === "string") return [];
        return data;
    },

    async getById(roleId: string): Promise<RoleDto> {
        const res = await apiFetch(`/api/roles/${encodeURIComponent(roleId)}`, { method: "GET" });
        await throwIfNotOk(res);

        const data = await readJsonSafe<RoleDto>(res);
        if (!data || typeof data === "string") throw new Error("Role not found.");
        return data;
    },

    async save(dto: SaveRoleDto): Promise<RoleDto> {
        const res = await apiFetch(`/api/roles/save`, {
            method: "POST",
            body: JSON.stringify(dto),
        });

        await throwIfNotOk(res);

        const data = await readJsonSafe<RoleDto>(res);
        if (!data || typeof data === "string") throw new Error("Save failed.");
        return data;
    },

    async remove(roleId: string): Promise<void> {
        const res = await apiFetch(`/api/roles/${encodeURIComponent(roleId)}`, {
            method: "DELETE",
        });

        await throwIfNotOk(res);
    },
};