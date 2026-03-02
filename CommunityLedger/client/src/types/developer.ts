export type DeveloperDto = {
    id: number;
    developerName: string;
    developerCode: string;
    address?: string | null;
    phoneNumber?: string | null;
    emailAddress?: string | null;
    isActive: boolean;
    createdDate?: string | null;
    createdBy?: number | null;
    updatedDate?: string | null;
    updatedBy?: number | null;
};
