import { apiFetch } from "../apiClient";
import type { PagedResult } from "../types/PagedResult";
import type {
    LookupTypeDto,
    SaveLookupTypeDto,
    LookupDto,
    SaveLookupDto
} from "../types/lookup";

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

    if (typeof data === "string" && data.trim())
        return data;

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

export const lookupsApi = {

    // ============================================
    // LOOKUP TYPES
    // ============================================

    async listTypesPaged(
        page: number,
        pageSize: number,
        search?: string
    ): Promise<PagedResult<LookupTypeDto>> {

        const params = new URLSearchParams();

        params.set("page", String(page));
        params.set("pageSize", String(pageSize));

        if (search && search.trim())
            params.set("search", search.trim());

        const res = await apiFetch(`/api/lookup/types?${params.toString()}`, {
            method: "GET",
        });

        await throwIfNotOk(res);

        const data = await readJsonSafe<PagedResult<LookupTypeDto>>(res);
        if (!data || typeof data === "string")
            throw new Error("No data returned.");

        return data;
    },

    async saveType(dto: SaveLookupTypeDto): Promise<void> {

        const res = await apiFetch(`/api/lookup/types/save`, {
            method: "POST",
            body: JSON.stringify(dto),
        });

        await throwIfNotOk(res);
    },

    async removeType(id: number): Promise<void> {

        const res = await apiFetch(`/api/lookup/types/${id}`, {
            method: "DELETE",
        });

        await throwIfNotOk(res);
    },

    async typesDropdown(): Promise<{ id: number; name: string }[]> {

        const res = await apiFetch(`/api/lookuptype/dropdown`, {
            method: "GET",
        });

        await throwIfNotOk(res);

        const data = await readJsonSafe<{ id: number; name: string }[]>(res);

        if (!data || typeof data === "string")
            return [];

        return data;
    },

    // ============================================
    // LOOKUPS
    // ============================================

    async listPaged(
        lookupTypeId: number,
        page: number,
        pageSize: number,
        search?: string
    ): Promise<PagedResult<LookupDto>> {

        const params = new URLSearchParams();

        params.set("lookupTypeId", String(lookupTypeId));
        params.set("page", String(page));
        params.set("pageSize", String(pageSize));

        if (search && search.trim())
            params.set("search", search.trim());

        const res = await apiFetch(`/api/lookup?${params.toString()}`, {
            method: "GET",
        });

        await throwIfNotOk(res);

        const data = await readJsonSafe<PagedResult<LookupDto>>(res);

        if (!data || typeof data === "string")
            throw new Error("No data returned.");

        return data;
    },

    async save(dto: SaveLookupDto): Promise<void> {

        const res = await apiFetch(`/api/lookup/save`, {
            method: "POST",
            body: JSON.stringify(dto),
        });

        await throwIfNotOk(res);
    },

    async remove(id: number): Promise<void> {

        const res = await apiFetch(`/api/lookup/${id}`, {
            method: "DELETE",
        });

        await throwIfNotOk(res);
    },

    async dropdown(lookupTypeId: number): Promise<{ id: number; name: string; value: number }[]> {

        const res = await apiFetch(`/api/lookup/dropdown/${lookupTypeId}`, {
            method: "GET",
        });

        await throwIfNotOk(res);

        const data = await readJsonSafe<{ id: number; name: string; value: number }[]>(res);

        if (!data || typeof data === "string")
            return [];

        return data;
    },

};