import { apiFetch } from "../apiClient";
import type { PagedResult } from "../types/PagedResult";
import type { SaveSystemModuleDto, SystemModuleDto } from "../types/systemmodule";

type SaveSystemModuleApiResponse = {
    message?: string;
    data: SystemModuleDto;
};

async function readJsonSafe<T>(res: Response): Promise<T | null> {
    if (res.status === 204) return null;
    const text = await res.text();
    return text ? (JSON.parse(text) as T) : null;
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

export const systemModulesApi = {
    async listPaged(page: number, pageSize: number, search?: string): Promise<PagedResult<SystemModuleDto>> {
        const params = new URLSearchParams();
        params.set("pageNumber", String(page));
        params.set("pageSize", String(pageSize));
        if (search && search.trim()) params.set("search", search.trim());

        const res = await apiFetch(`/api/systemmodules?${params.toString()}`, {
            method: "GET",
        });

        await throwIfNotOk(res);

        const data = await readJsonSafe<PagedResult<SystemModuleDto>>(res);
        if (!data) throw new Error("No data returned.");
        return data;
    },

    async getById(id: number): Promise<SystemModuleDto> {
        const res = await apiFetch(`/api/systemmodules/${id}`, {
            method: "GET",
        });

        await throwIfNotOk(res);

        const data = await readJsonSafe<SystemModuleDto>(res);
        if (!data) throw new Error("System module not found.");
        return data;
    },

    async save(dto: SaveSystemModuleDto): Promise<SystemModuleDto> {
        const res = await apiFetch(`/api/systemmodules/save`, {
            method: "POST",
            body: JSON.stringify(dto),
        });

        await throwIfNotOk(res);

        const raw = await readJsonSafe<SaveSystemModuleApiResponse>(res);
        if (!raw?.data) throw new Error("Save failed.");
        return raw.data;
    },

    async remove(id: number): Promise<void> {
        const res = await apiFetch(`/api/systemmodules/${id}`, {
            method: "DELETE",
        });

        await throwIfNotOk(res);
    },
};