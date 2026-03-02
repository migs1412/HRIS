// client/src/components/modals/EmployeeModal.tsx
import { useEffect, useMemo, useState } from "react";
import { employeesApi } from "../../api/employeesApi";
import type { RoleDto, UsersDto } from "../../types/employees";

type EmployeeModalProps = {
    show: boolean;
    initial: UsersDto | null; // null = create, dto = edit
    onClose: () => void;
    onSaved: () => void;
};

function normalize(s: string) {
    return (s ?? "").trim();
}

function getErrorMessage(e: unknown, fallback: string) {
    if (e instanceof Error) return e.message;
    return fallback;
}

export default function EmployeeModal({ show, initial, onClose, onSaved }: EmployeeModalProps) {
    const isEdit = !!initial?.id;

    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [err, setErr] = useState("");

    const [roles, setRoles] = useState<RoleDto[]>([]);

    const [dto, setDto] = useState<UsersDto>({
        id: 0,
        userName: "",
        email: "",
        userCategory: "User",
        isActive: true,
        password: "",
        roles: [],
    });

    const roleNames = useMemo(() => roles.map((r) => r.name).filter(Boolean), [roles]);

    useEffect(() => {
        if (!show) return;

        let cancelled = false;

        async function boot() {
            setErr("");
            setLoading(true);

            try {
                const r = await employeesApi.roles();
                if (cancelled) return;

                setRoles(r ?? []);

                // Follow Developers pattern: use `initial` directly (no fetch by id)
                if (initial) {
                    setDto({
                        ...initial,
                        password: "", // never prefill
                        roles: (initial.roles ?? []).map(normalize).filter(Boolean),
                        isActive: initial.isActive ?? true,
                        userCategory: initial.userCategory ?? "User",
                    });
                } else {
                    setDto({
                        id: 0,
                        userName: "",
                        email: "",
                        userCategory: "User",
                        isActive: true,
                        password: "",
                        roles: [],
                    });
                }
            } catch (e: unknown) {
                if (cancelled) return;
                setErr(getErrorMessage(e, "Failed to load roles."));
            } finally {
                if (!cancelled) setLoading(false);
            }
        }

        boot();
        return () => {
            cancelled = true;
        };
    }, [show, initial]);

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

    async function handleSave() {
        setErr("");

        const payload: UsersDto = {
            ...dto,
            userName: (dto.userName ?? "").trim(),
            email: (dto.email ?? "").trim(),
            roles: (dto.roles ?? []).map(normalize).filter(Boolean),
            password: dto.password && dto.password.trim() ? dto.password.trim() : null,
            isActive: dto.isActive ?? true,
        };

        if (!payload.userName) return setErr("UserName is required.");
        if (!payload.email) return setErr("Email is required.");
        if (!isEdit && !payload.password) return setErr("Password is required for create.");

        setSaving(true);
        try {
            await employeesApi.save(payload);
            onSaved();
            onClose();
        } catch (e: unknown) {
            setErr(getErrorMessage(e, "Save failed."));
            setSaving(false);
        }
    }

    if (!show) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 bg-black/50" onClick={() => !saving && onClose()} />

            <div className="relative w-[95%] max-w-2xl rounded-xl bg-white shadow-xl">
                <div className="flex items-center justify-between border-b px-5 py-4">
                    <div>
                        <div className="text-lg font-semibold">{isEdit ? "Edit Employee" : "Add Employee"}</div>
                        <div className="text-xs text-gray-500">Maintain users and assign roles</div>
                    </div>

                    <button
                        className="rounded-lg px-3 py-1 text-sm hover:bg-gray-100 disabled:opacity-50"
                        disabled={saving}
                        onClick={onClose}
                    >
                        ✕
                    </button>
                </div>

                <div className="px-5 py-4">
                    {err ? (
                        <div className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                            {err}
                        </div>
                    ) : null}

                    {loading ? (
                        <div className="py-10 text-center text-sm text-gray-500">Loading...</div>
                    ) : (
                        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                            <div>
                                <label className="mb-1 block text-xs font-medium text-gray-600">UserName</label>
                                <input
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                                    value={dto.userName ?? ""}
                                    onChange={(e) => setDto((p) => ({ ...p, userName: e.target.value }))}
                                    disabled={saving}
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-medium text-gray-600">Email</label>
                                <input
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                                    value={dto.email ?? ""}
                                    onChange={(e) => setDto((p) => ({ ...p, email: e.target.value }))}
                                    disabled={saving}
                                />
                            </div>

                            <div className="flex items-end gap-3">
                                <label className="flex items-center gap-2 text-sm">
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
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                                    value={dto.password ?? ""}
                                    onChange={(e) => setDto((p) => ({ ...p, password: e.target.value }))}
                                    disabled={saving}
                                    placeholder={isEdit ? "Leave blank to keep current password" : "Required"}
                                />
                            </div>

                            <div className="md:col-span-2">
                                <div className="mb-1 flex items-center justify-between">
                                    <label className="block text-xs font-medium text-gray-600">Roles (multi-select)</label>
                                    <div className="text-xs text-gray-500">Selected: {(dto.roles ?? []).length}</div>
                                </div>

                                <div className="max-h-44 overflow-auto rounded-lg border border-gray-300 p-3">
                                    {roleNames.length === 0 ? (
                                        <div className="text-sm text-gray-500">No roles found.</div>
                                    ) : (
                                        <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                                            {roleNames.map((r) => {
                                                const checked = (dto.roles ?? []).some(
                                                    (x) => x.toLowerCase() === r.toLowerCase()
                                                );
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

                                {(dto.roles ?? []).length > 0 ? (
                                    <div className="mt-2 flex flex-wrap gap-2">
                                        {(dto.roles ?? []).map((r) => (
                                            <span
                                                key={r}
                                                className="inline-flex rounded-full bg-blue-100 px-2.5 py-1 text-xs font-semibold text-blue-700"
                                                onClick={() => !saving && toggleRole(r)}
                                                style={{ cursor: saving ? "default" : "pointer" }}
                                                title="Click to remove"
                                            >
                                                {r} ✕
                                            </span>
                                        ))}
                                    </div>
                                ) : null}
                            </div>
                        </div>
                    )}
                </div>

                <div className="flex items-center justify-end gap-2 border-t px-5 py-4">
                    <button
                        className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                        onClick={onClose}
                        disabled={saving}
                    >
                        Cancel
                    </button>
                    <button
                        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                        onClick={handleSave}
                        disabled={saving || loading}
                    >
                        {saving ? "Saving..." : "Save"}
                    </button>
                </div>
            </div>
        </div>
    );
}