import { apiFetch } from "../apiClient";
import type { DeveloperDto } from "../types/developer";

export type PagedResult<T> = {
    items: T[];
    page: number;
    pageSize: number;
    totalCount: number;
    totalPages: number;
};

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
    return `Request failed (${status})`;
}

async function throwIfNotOk(res: Response): Promise<void> {
    if (res.ok) return;
    const data = await readJsonSafe<unknown>(res);
    throw new Error(pickErrorMessage(data, res.status));
}

export const developersApi = {
    async listPaged(page: number, pageSize: number, search?: string): Promise<PagedResult<DeveloperDto>> {
        const params = new URLSearchParams();
        params.set("page", String(page));
        params.set("pageSize", String(pageSize));
        if (search && search.trim()) params.set("search", search.trim());

        const res = await apiFetch(`/api/maintenance/developers?${params.toString()}`, { method: "GET" });
        await throwIfNotOk(res);

        const data = await readJsonSafe<PagedResult<DeveloperDto>>(res);
        if (!data) throw new Error("No data returned.");
        return data;
    },

    // keep your other methods
    async getById(id: number): Promise<DeveloperDto> {
        const res = await apiFetch(`/api/maintenance/developers/${id}`, { method: "GET" });
        await throwIfNotOk(res);
        const data = await readJsonSafe<DeveloperDto>(res);
        if (!data) throw new Error("Developer not found.");
        return data;
    },

    async save(dto: DeveloperDto): Promise<DeveloperDto> {
        const res = await apiFetch(`/api/maintenance/developers/save`, {
            method: "POST",
            body: JSON.stringify(dto),
        });
        await throwIfNotOk(res);
        const data = await readJsonSafe<DeveloperDto>(res);
        if (!data) throw new Error("Save failed.");
        return data;
    },

    async remove(id: number, userId?: number | null): Promise<void> {
        const qs = userId ? `?userId=${encodeURIComponent(userId)}` : "";
        const res = await apiFetch(`/api/maintenance/developers/${id}${qs}`, { method: "DELETE" });
        await throwIfNotOk(res);
    },
};