import { useEffect, useState } from "react";
import { accessApi, type MyAccessDto } from "../api/accessApi";

export function useModuleAccess(moduleCode: string) {
    const [access, setAccess] = useState<MyAccessDto | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        (async () => {
            try {
                setLoading(true);
                const data = await accessApi.getMyAccess(moduleCode);
                setAccess(data);
            } finally {
                setLoading(false);
            }
        })();
    }, [moduleCode]);

    return { access, loading };
}

export function hasClaim(access: MyAccessDto | null, claimCode: string) {
    return !!access?.hasModuleAccess && (access.selectedClaims ?? []).includes(claimCode);
}