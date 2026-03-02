export type RoleDto = {
    id: number;
    name: string;
    description?: string;
    isActive?: boolean;
};

export type CreateRoleDto = {
    roleName: string;
    description?: string;
    dashboardType?: number | null;
};

export type UpdateRoleDto = {
    name: string;
    description?: string;
    isActive: boolean;
};

export type RoleAccessDto = {
    hasModuleAccess: boolean;
    hasClaim: boolean;
    prefix: string;
    availableClaims: {
        code: string;
        label: string;
    }[];
    selectedClaims: string[];
};

export type SaveRoleAccessDto = {
    hasModuleAccess: boolean;
    selectedClaims: string[];
};