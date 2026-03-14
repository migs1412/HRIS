export type RoleClaimPermissionDto = {
    moduleId: number
    moduleCode: string | null
    moduleName: string | null
    moduleLabel: string
    enabled: boolean
    read: boolean
    write: boolean
    create: boolean
    delete: boolean
    import: boolean
    export: boolean
}

export type SaveRoleDto = {
    roleId?:number;
    name: string;
    permissions: RoleClaimPermissionDto[];
};

export type RoleDto = {
    roleId: number
    name: string
    permissions: RoleClaimPermissionDto[]
}

export type RoleListDto = {
    roleId: string;
    name: string;
};