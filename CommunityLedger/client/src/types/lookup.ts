export type LookupTypeDto = {
    id: number
    name: string
}

export type SaveLookupTypeDto = {
    id: number
    name: string
}

export type LookupDto = {
    id: number
    lookupTypeId: number
    name: string
    value: number
    sort?: number
}

export type SaveLookupDto = {
    id: number
    lookupTypeId: number
    name: string
    value: number
    sort?: number
}