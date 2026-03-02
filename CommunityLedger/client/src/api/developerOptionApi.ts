export type DeveloperOption = {
    developerId: number;
    developerName: string;
};

export async function getMyDevelopers(): Promise<DeveloperOption[]> {
    const res = await fetch("/api/maintenance/sites/mydevelopers", {
        credentials: "include",
    });

    if (!res.ok) {
        const msg = await res.text().catch(() => "");
        throw new Error(msg || `Failed to load developers (${res.status})`);
    }

    return res.json();
}