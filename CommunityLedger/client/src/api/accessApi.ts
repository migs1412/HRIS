import { apiFetch } from "../apiClient";

export type MyAccessDto = {
    hasModuleAccess: boolean;
    selectedClaims: string[];
};

async function readBodySafe<T>(res: Response): Promise<T | string | null> {
    if (res.status === 204) return null;

    const text = await res.text();
    if (!text) return null;

    try {
        return JSON.parse(text) as T;
    } catch {
        return text;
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
    if (body === null) throw new Error(fallbackError);
    if (typeof body === "string") throw new Error(body);
    return body;
}

export const accessApi = {
    async getMyAccess(moduleCode: string): Promise<MyAccessDto> {
        const res = await apiFetch(
            `/api/admin-access/me/${encodeURIComponent(moduleCode)}`,
            { method: "GET" }
        );
        await throwIfNotOk(res);
        return await readJsonOrThrow<MyAccessDto>(res, "No access returned.");
    },
    
};