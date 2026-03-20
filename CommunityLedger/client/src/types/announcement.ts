export type AnnouncementDto = {
    id: number
    title: string
    message: string
    isPinned: boolean
    publishDate: string
    expiryDate?: string | null
    isActive: boolean
}

export type SaveAnnouncementDto = {
    id?: number | null
    title: string
    message: string
    isPinned: boolean
    publishDate: string
    expiryDate?: string | null
    isActive: boolean
}