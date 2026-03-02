// client/src/api/userDevelopersApi.ts
import { apiFetch } from "../apiClient";
import type { UserDeveloperDto, UserDeveloperSyncRequest } from "../types/userDevelopers";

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

type PagedResult<T> = {
    items: T[];
    page: number;
    pageSize: number;
    totalCount: number;
    totalPages: number;
};

export const userDevelopersApi = {
    async listByDeveloper(developerId: number): Promise<UserDeveloperDto[]> {
        const params = new URLSearchParams();
        params.set("developerId", String(developerId));
        params.set("page", "1");
        params.set("pageSize", "1000");

        const res = await apiFetch(`/api/maintenance/user-developers?${params.toString()}`, { method: "GET" });
        await throwIfNotOk(res);

        const data = await readJsonOrThrow<PagedResult<UserDeveloperDto>>(res, "No data returned.");
        return data.items ?? [];
    },

    async searchUsers(search: string): Promise<UserDeveloperDto[]> {
        const s = search?.trim() ?? "";
        if (!s) return [];

        const params = new URLSearchParams();
        params.set("search", s);

        const res = await apiFetch(`/api/maintenance/user-developers/users?${params.toString()}`, { method: "GET" });
        await throwIfNotOk(res);

        const body = await readBodySafe<UserDeveloperDto[]>(res);
        if (body === null) return [];
        if (typeof body === "string") throw new Error(body); // backend returned text error with 200
        return body;
    },

    async sync(payload: UserDeveloperSyncRequest): Promise<void> {
        const res = await apiFetch(`/api/maintenance/user-developers/sync`, {
            method: "POST",
            body: JSON.stringify(payload),
        });
        await throwIfNotOk(res);
    },
};