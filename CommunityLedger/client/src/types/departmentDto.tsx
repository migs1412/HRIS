export type DepartmentDto = {
    id: number
    departmentName: string
    departmentCode?: string
    description?: string
    headEmployeeId?: number
    headEmployeeName?: string
    isActive: boolean
}

export type SaveDepartmentDto = {
    id?: number
    departmentName: string
    departmentCode?: string
    description?: string
    headEmployeeId?: number | null
    isActive: boolean
}