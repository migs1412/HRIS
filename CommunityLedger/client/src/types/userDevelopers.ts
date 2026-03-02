export type UserDeveloperDto = {
    id: number;
    developerId: number;
    userId: number;

    developerName?: string | null;
    userName?: string | null;
    email?: string | null;
};

export type UserDeveloperSyncRequest = {
    developerId: number;
    userIds: number[];
};