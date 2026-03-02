// client/src/types/employees.ts

export type UsersDto = {
    id: number;
    userName: string;
    email: string;
    userCategory?: string | null;
    isActive?: boolean | null;
    createdDate?: string | null;
    updatedDate?: string | null;

    password?: string | null; // create required, edit optional reset
    roles?: string[]; // list of role NAMES

};

export type RoleDto = {
    id: number;
    name: string;
};

export type PagedResult<T> = {
    items: T[];
    page: number;
    pageSize: number;
    totalCount: number;
};