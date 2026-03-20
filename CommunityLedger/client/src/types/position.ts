export type PositionDto = {
    id: number
    positionName: string
    positionCode?: string | null
    description?: string | null
    isActive: boolean
}

export type SavePositionDto = {
    id?: number | null
    positionName: string
    positionCode?: string | null
    description?: string | null
    isActive: boolean
}