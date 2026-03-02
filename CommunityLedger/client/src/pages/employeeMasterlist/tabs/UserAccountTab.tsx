import { useEffect, useMemo, useState } from "react";
import type { RoleDto, UsersDto } from "../../../types/employees";
import { employeesApi } from "../../../api/employeesApi";

function normalize(s: string) {
    return (s ?? "").trim();
}

function getErrorMessage(e: unknown, fallback: string) {
    if (e instanceof Error) return e.message;
    return fallback;
}

function inputBase() {
    return "w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200";
}

type Props = {
    employeeId: number;
    userId: number | null;
    emailFromMaster?: string | null;
    saving: boolean;
    onLinked: (userId: number) => void; // updates master form.userId
};

export default function UserAccountTab({
    employeeId,
    userId,
    emailFromMaster,
    saving,
    onLinked,
}: Props) {
    const isEdit = !!userId;

    const [loading, setLoading] = useState(false);
    const [err, setErr] = useState("");

    const [roles, setRoles] = useState<RoleDto[]>([]);
    const roleNames = useMemo(() => roles.map((r) => r.name).filter(Boolean), [roles]);

    const [dto, setDto] = useState<UsersDto>({
        id: 0,
        userName: "",
        email: "",
        userCategory: "User",
        isActive: true,
        password: "",
        roles: [],
    });

    useEffect(() => {
        let cancelled = false;

        async function boot() {
            setErr("");
            setLoading(true);

            try {
                const r = await employeesApi.roles();
                if (cancelled) return;
                setRoles(r ?? []);

                if (userId) {
                    // ✅ you need getById(userId) in employeesApi
                    const u = await employeesApi.getById(userId);
                    if (cancelled) return;

                    setDto({
                        ...u,
                        password: "",
                        roles: (u.roles ?? []).map(normalize).filter(Boolean),
                        isActive: u.isActive ?? true,
                        userCategory: u.userCategory ?? "User",
                    });
                } else {
                    // default for create
                    setDto({
                        id: 0,
                        userName: "",
                        email: emailFromMaster ?? "",
                        userCategory: "User",
                        isActive: true,
                        password: "",
                        roles: [],
                    });
                }
            } catch (e) {
                if (!cancelled) setErr(getErrorMessage(e, "Failed to load account data."));
            } finally {
                if (!cancelled) setLoading(false);
            }
        }

        boot();
        return () => {
            cancelled = true;
        };
    }, [userId, emailFromMaster]);

    function toggleRole(name: string) {
        const r = normalize(name);
        if (!r) return;

        setDto((prev) => {
            const current = prev.roles ?? [];
            const exists = current.some((x) => x.toLowerCase() === r.toLowerCase());
            const next = exists
                ? current.filter((x) => x.toLowerCase() !== r.toLowerCase())
                : [...current, r];

            return { ...prev, roles: next };
        });
    }

    async function saveAccount() {
        setErr("");

        const payload: UsersDto = {
            ...dto,
            id: userId ?? 0, // 0 for create
            userName: (dto.userName ?? "").trim(),
            email: (dto.email ?? "").trim(),
            roles: (dto.roles ?? []).map(normalize).filter(Boolean),
            password: dto.password && dto.password.trim() ? dto.password.trim() : null,
            isActive: dto.isActive ?? true,
        };

        if (!payload.userName) return setErr("UserName is required.");
        if (!payload.email) return setErr("Email is required.");
        if (!isEdit && !payload.password) return setErr("Password is required for create.");

        setLoading(true);
        try {
            // ✅ BEST: add an endpoint that links user to employee
            // POST /api/employees/save-linked { employeeId, ...user fields ... }
            const res = await employeesApi.saveLinked(employeeId, payload);

            // res should return: { userId }
            onLinked(res.userId);
            setDto((p) => ({ ...p, password: "" }));
        } catch (e) {
            setErr(getErrorMessage(e, "Save failed."));
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="space-y-4">
            {err ? (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                    {err}
                </div>
            ) : null}

            {loading ? (
                <div className="py-8 text-sm text-gray-600">Loading...</div>
            ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                        <label className="mb-1 block text-xs font-medium text-gray-600">UserName</label>
                        <input
                            className={inputBase()}
                            value={dto.userName ?? ""}
                            onChange={(e) => setDto((p) => ({ ...p, userName: e.target.value }))}
                            disabled={saving}
                        />
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-medium text-gray-600">Email</label>
                        <input
                            className={inputBase()}
                            value={dto.email ?? ""}
                            onChange={(e) => setDto((p) => ({ ...p, email: e.target.value }))}
                            disabled={saving}
                        />
                    </div>

                    <div className="flex items-end gap-3">
                        <label className="flex items-center gap-2 text-sm text-gray-700">
                            <input
                                type="checkbox"
                                checked={dto.isActive ?? true}
                                onChange={(e) => setDto((p) => ({ ...p, isActive: e.target.checked }))}
                                disabled={saving}
                            />
                            Active
                        </label>
                    </div>

                    <div className="md:col-span-2">
                        <label className="mb-1 block text-xs font-medium text-gray-600">
                            {isEdit ? "Reset Password (optional)" : "Password"}
                        </label>
                        <input
                            type="password"
                            className={inputBase()}
                            value={dto.password ?? ""}
                            onChange={(e) => setDto((p) => ({ ...p, password: e.target.value }))}
                            disabled={saving}
                            placeholder={isEdit ? "Leave blank to keep current password" : "Required"}
                        />
                    </div>

                    <div className="md:col-span-2">
                        <div className="mb-1 flex items-center justify-between">
                            <label className="block text-xs font-medium text-gray-600">Roles</label>
                            <div className="text-xs text-gray-500">Selected: {(dto.roles ?? []).length}</div>
                        </div>

                        <div className="max-h-56 overflow-auto rounded-lg border border-gray-300 p-3">
                            {roleNames.length === 0 ? (
                                <div className="text-sm text-gray-500">No roles found.</div>
                            ) : (
                                <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                                    {roleNames.map((r) => {
                                        const checked = (dto.roles ?? []).some((x) => x.toLowerCase() === r.toLowerCase());
                                        return (
                                            <label
                                                key={r}
                                                className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1 hover:bg-gray-50"
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={checked}
                                                    onChange={() => toggleRole(r)}
                                                    disabled={saving}
                                                />
                                                <span className="text-sm">{r}</span>
                                            </label>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="md:col-span-2 flex justify-end">
                        <button
                            onClick={saveAccount}
                            disabled={saving || loading}
                            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                        >
                            {loading ? "Saving..." : isEdit ? "Save Account" : "Create Account"}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}