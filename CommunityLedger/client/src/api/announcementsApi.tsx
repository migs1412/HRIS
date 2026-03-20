import { apiFetch } from "../apiClient";
import type { PagedResult } from "../types/PagedResult";
import type { AnnouncementDto, SaveAnnouncementDto } from "../types/announcement";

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

export const announcementsApi = {

    // =========================
    // ADMIN PAGED LIST
    // =========================
    async listPaged(
        page: number,
        pageSize: number,
        search?: string
    ): Promise<PagedResult<AnnouncementDto>> {

        const params = new URLSearchParams();
        params.set("page", String(page));
        params.set("pageSize", String(pageSize));

        if (search && search.trim())
            params.set("search", search.trim());

        const res = await apiFetch(`/api/announcements?${params.toString()}`, {
            method: "GET",
        });

        await throwIfNotOk(res);

        const data = await readJsonSafe<PagedResult<AnnouncementDto>>(res);
        if (!data || typeof data === "string") throw new Error("No data returned.");

        return data;
    },

    // =========================
    // GET BY ID
    // =========================
    async getById(id: number): Promise<AnnouncementDto> {

        const res = await apiFetch(`/api/announcements/${id}`, {
            method: "GET",
        });

        await throwIfNotOk(res);

        const data = await readJsonSafe<AnnouncementDto>(res);
        if (!data || typeof data === "string") throw new Error("Announcement not found.");

        return data;
    },

    // =========================
    // SAVE
    // =========================
    async save(dto: SaveAnnouncementDto): Promise<AnnouncementDto> {

        const res = await apiFetch(`/api/announcements/save`, {
            method: "POST",
            body: JSON.stringify(dto),
        });

        await throwIfNotOk(res);

        const data = await readJsonSafe<AnnouncementDto>(res);
        if (!data || typeof data === "string") throw new Error("Save failed.");

        return data;
    },

    // =========================
    // DELETE
    // =========================
    async remove(id: number): Promise<void> {

        const res = await apiFetch(`/api/announcements/${id}`, {
            method: "DELETE",
        });

        await throwIfNotOk(res);
    },

    // =========================
    // DASHBOARD ANNOUNCEMENTS
    // =========================
    async dashboard(): Promise<AnnouncementDto[]> {

        const res = await apiFetch(`/api/announcements/dashboard`, {
            method: "GET",
        });

        await throwIfNotOk(res);

        const data = await readJsonSafe<AnnouncementDto[]>(res);
        if (!data || typeof data === "string") return [];

        return data;
    },

    // =========================
    // PUBLIC ANNOUNCEMENTS
    // =========================
    async publicList(): Promise<AnnouncementDto[]> {

        const res = await apiFetch(`/api/announcements/public`, {
            method: "GET",
        });

        await throwIfNotOk(res);

        const data = await readJsonSafe<AnnouncementDto[]>(res);
        if (!data || typeof data === "string") return [];

        return data;
    }

};