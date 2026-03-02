export type SiteDto = {
    id: number;
    developerId: number | null;
    siteName: string;
    siteCode?: string | null;
    isActive?: boolean | null;
};

export type DeveloperLookupDto = {
    id: number;
    name: string;
};

export type PagedResult<T> = {
    items: T[];
    page: number;
    pageSize: number;
    totalCount: number;
    totalPages: number;
};