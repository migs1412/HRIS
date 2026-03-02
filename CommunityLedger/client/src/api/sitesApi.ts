import { apiFetch } from "../apiClient";
import type { SiteDto } from "../types/sites";

export type PagedResult<T> = {
    items: T[];
    page: number;
    pageSize: number;
    totalCount: number;
    totalPages: number;
};

// ✅ Clean UI types used by your React components
export type DeveloperLookupDto = {
    id: number;
    name: string;
};

export type UserDeveloperOptionDto = {
    developerId: number;
    developerName: string;
};

// ✅ Wire shapes (backend might send PascalCase or camelCase)
type DeveloperLookupWire = {
    id?: number;
    name?: string;
    Id?: number;
    Name?: string;
};

type UserDeveloperWire = {
    developerId?: number;
    developerName?: string;
    DeveloperId?: number;
    DeveloperName?: string;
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

export const sitesApi = {
    async listPaged(
        page: number,
        pageSize: number,
        search?: string,
        developerId?: number | null,
        isActive?: boolean | null
    ): Promise<PagedResult<SiteDto>> {
        const params = new URLSearchParams();
        params.set("page", String(page));
        params.set("pageSize", String(pageSize));

        if (search && search.trim()) params.set("search", search.trim());
        if (developerId != null) params.set("developerId", String(developerId));
        if (isActive != null) params.set("isActive", String(isActive));

        const res = await apiFetch(`/api/maintenance/sites?${params.toString()}`, {
            method: "GET",
        });
        await throwIfNotOk(res);

        const data = await readJsonSafe<PagedResult<SiteDto>>(res);
        if (!data) throw new Error("No data returned.");
        return data;
    },

    async getById(id: number): Promise<SiteDto> {
        const res = await apiFetch(`/api/maintenance/sites/${id}`, { method: "GET" });
        await throwIfNotOk(res);

        const data = await readJsonSafe<SiteDto>(res);
        if (!data) throw new Error("Site not found.");
        return data;
    },

    async save(dto: SiteDto): Promise<{ success: boolean; message: string; id: number }> {
        const res = await apiFetch(`/api/maintenance/sites/save`, {
            method: "POST",
            body: JSON.stringify(dto),
        });
        await throwIfNotOk(res);

        const data = await readJsonSafe<{ success: boolean; message: string; id: number }>(res);
        if (!data) throw new Error("Save failed.");
        return data;
    },

    async remove(id: number): Promise<void> {
        const res = await apiFetch(`/api/maintenance/sites/${id}`, { method: "DELETE" });
        await throwIfNotOk(res);
    },

    // ✅ Developer dropdown for Site create/edit
    // GET /api/maintenance/developers/developerlookup
    async developerLookup(): Promise<DeveloperLookupDto[]> {
        const res = await apiFetch(`/api/maintenance/developers/developerlookup`, {
            method: "GET",
        });
        await throwIfNotOk(res);

        const data = (await readJsonSafe<DeveloperLookupWire[]>(res)) ?? [];

        return data
            .map((d) => ({
                id: Number(d.id ?? d.Id ?? 0),
                name: String(d.name ?? d.Name ?? ""),
            }))
            .filter((x) => x.id > 0 && x.name.trim().length > 0);
    },

    // ✅ Topbar dropdown (UserDeveloper-based)
    // GET /api/maintenance/sites/mydevelopers
    async myDevelopers(): Promise<UserDeveloperOptionDto[]> {
        const res = await apiFetch(`/api/maintenance/sites/mydevelopers`, {
            method: "GET",
        });
        await throwIfNotOk(res);

        const data = (await readJsonSafe<UserDeveloperWire[]>(res)) ?? [];

        return data
            .map((d) => ({
                developerId: Number(d.developerId ?? d.DeveloperId ?? 0),
                developerName: String(d.developerName ?? d.DeveloperName ?? ""),
            }))
            .filter((x) => x.developerId > 0 && x.developerName.trim().length > 0);
    },
};