import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { adminAccessApi } from "../../api/adminAccessApi";
import type { RoleAccessDto, RoleDto } from "../../types/role";
import type { SystemModuleDto } from "../../types/systemModule";

function cx(...c: Array<string | false | null | undefined>) {
    return c.filter(Boolean).join(" ");
}

function Switch({
    checked,
    onChange,
    disabled,
}: {
    checked: boolean;
    disabled?: boolean;
    onChange: (v: boolean) => void;
}) {
    return (
        <button
            type="button"
            disabled={disabled}
            onClick={() => onChange(!checked)}
            className={cx(
                "relative inline-flex h-6 w-11 items-center rounded-full transition",
                checked ? "bg-blue-600" : "bg-slate-300",
                disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
            )}
        >
            <span
                className={cx(
                    "inline-block h-5 w-5 transform rounded-full bg-white transition",
                    checked ? "translate-x-5" : "translate-x-1"
                )}
            />
        </button>
    );
}

export default function RoleManage() {
    const nav = useNavigate();
    const params = useParams<{ id?: string }>();

    const isNew = !params.id || params.id.toLowerCase() === "new";
    const roleIdFromRoute = !isNew ? Number(params.id) : null;

    // Role info
    const [roleId, setRoleId] = useState<number | null>(roleIdFromRoute);
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");

    // Modules + Access
    const [modules, setModules] = useState<SystemModuleDto[]>([]);
    const [search, setSearch] = useState("");
    const [selectedModule, setSelectedModule] = useState<SystemModuleDto | null>(null);

    const [accessData, setAccessData] = useState<RoleAccessDto | null>(null);
    const [hasModuleAccess, setHasModuleAccess] = useState(false);
    const [selectedClaims, setSelectedClaims] = useState<Set<string>>(new Set());

    const [loadingRole, setLoadingRole] = useState(false);
    const [savingRole, setSavingRole] = useState(false);

    const [loadingAccess, setLoadingAccess] = useState(false);
    const [savingAccess, setSavingAccess] = useState(false);

    // Load modules always
    useEffect(() => {
        (async () => {
            try {
                const m = await adminAccessApi.listModules();
                setModules(m);
            } catch (e: unknown) {
                if (e instanceof Error) {
                    alert(e.message);
                } else {
                    alert(String(e));
                }
            }
        })();
    }, []);

    // Load role if editing
    useEffect(() => {
        if (isNew) return;
        if (!roleIdFromRoute) return;

        (async () => {
            setLoadingRole(true);
            try {
                const r: RoleDto = await adminAccessApi.getRole(roleIdFromRoute);
                setRoleId(r.id);
                setName(r.name ?? "");
                setDescription(r.description ?? "");
            } catch (e: unknown) {
                if (e instanceof Error) {
                    alert(e.message);
                } else {
                    alert(String(e));
                }
            } finally {
                setLoadingRole(false);
            }
        })();
    }, [isNew, roleIdFromRoute]);

    const filteredModules = useMemo(() => {
        const s = search.trim().toLowerCase();
        if (!s) return modules;
        return modules.filter(m => (m.moduleLabels ?? m.moduleName).toLowerCase().includes(s));
    }, [modules, search]);

    // When module clicked, load role access (only if role exists)
    useEffect(() => {
        if (!roleId || !selectedModule) return;

        (async () => {
            setLoadingAccess(true);
            try {
                const data = await adminAccessApi.getRoleAccess(roleId, selectedModule.moduleId);
                setAccessData(data);
                setHasModuleAccess(!!data.hasModuleAccess);
                setSelectedClaims(new Set((data.selectedClaims ?? []).map(x => x.toUpperCase())));
            } catch (e: unknown) {
                if (e instanceof Error) {
                    alert(e.message);
                } else {
                    alert(String(e));
                }
            } finally {
                setLoadingAccess(false);
            }
        })();
    }, [roleId, selectedModule]);

    function toggleClaim(code: string) {
        const key = code.toUpperCase();
        setSelectedClaims(prev => {
            const next = new Set(prev);
            if (next.has(key)) next.delete(key);
            else next.add(key);
            return next;
        });
    }

    async function saveRoleInfo() {
        if (!name.trim()) {
            alert("Name is required.");
            return;
        }

        setSavingRole(true);
        try {
            if (isNew) {
                const created = await adminAccessApi.createRole({
                    roleName: name.trim(),
                    description: description.trim() || undefined,
                    dashboardType: 0,
                });
                setRoleId(created.id);
                // After create, navigate to edit route to match your “Edit Role” screen behavior
                nav(`/Maintenance/Roles/${created.id}`, { replace: true });
            } else {
                if (!roleId) return;
                await adminAccessApi.updateRole(roleId, {
                    name: name.trim(),
                    description: description.trim() || undefined,
                    isActive: true,
                });
                alert("Role updated.");
            }
        } catch (e: unknown) {
            if (e instanceof Error) {
                alert(e.message);
            } else {
                alert(String(e));
            }
        } finally {
            setSavingRole(false);
        }
    }

    async function savePermissions() {
        if (!roleId || !selectedModule) return;
        if (!accessData) return;

        setSavingAccess(true);
        try {
            await adminAccessApi.saveRoleAccess(roleId, selectedModule.moduleId, {
                hasModuleAccess,
                selectedClaims: Array.from(selectedClaims),
            });
            alert("Permissions saved.");
        } catch (e: unknown) {
            if (e instanceof Error) {
                alert(e.message);
            } else {
                alert(String(e));
            }
        } finally {
            setSavingAccess(false);
        }
    }

    return (
        <div className="p-6 space-y-6">
            {/* Page title */}
            <div className="flex items-start justify-between gap-3">
                <div>
                    <h1 className="text-lg font-semibold text-slate-900">
                        {isNew ? "New Role" : "Edit Role"}
                    </h1>
                </div>

                <button
                    onClick={() => nav("/Maintenance/Roles")}
                    className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                    Back to List
                </button>
            </div>

            {/* Role info card */}
            <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="bg-indigo-600 px-5 py-3 text-sm font-semibold text-white">
                    {isNew ? "New Role Information" : "Role Information"}
                </div>

                <div className="p-5">
                    {loadingRole ? (
                        <div className="text-sm text-slate-500">Loading role...</div>
                    ) : (
                        <div className="grid grid-cols-1 gap-4">
                            <div>
                                <label className="text-sm font-medium text-slate-700">Name</label>
                                <input
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
                                    placeholder="Role name"
                                />
                            </div>

                            <div>
                                <label className="text-sm font-medium text-slate-700">Description</label>
                                <input
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
                                    placeholder="Role description"
                                />
                            </div>

                            <div className="flex justify-end">
                                <button
                                    onClick={saveRoleInfo}
                                    disabled={savingRole}
                                    className={cx(
                                        "rounded-lg px-4 py-2 text-sm font-medium text-white",
                                        "bg-indigo-600 hover:bg-indigo-500",
                                        "disabled:opacity-50 disabled:cursor-not-allowed"
                                    )}
                                >
                                    {savingRole ? "Saving..." : isNew ? "Create Role" : "Update Role"}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Modules + permissions */}
            <div className="grid grid-cols-12 gap-6">
                {/* Modules */}
                <div className="col-span-12 lg:col-span-6 rounded-xl border border-slate-200 bg-white shadow-sm">
                    <div className="flex items-center justify-between gap-3 bg-indigo-600 px-5 py-3 text-sm font-semibold text-white">
                        <span>Modules</span>
                        <div className="flex items-center gap-2 rounded-lg bg-white px-2 py-1">
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-56 bg-transparent text-sm text-slate-700 outline-none"
                                placeholder="Search modules..."
                            />
                            <span className="text-slate-400">🔍</span>
                        </div>
                    </div>

                    <div className="max-h-[520px] overflow-y-auto">
                        {filteredModules.map(m => {
                            const active = selectedModule?.moduleId === m.moduleId;
                            return (
                                <button
                                    key={m.moduleId}
                                    type="button"
                                    onClick={() => setSelectedModule(m)}
                                    className={cx(
                                        "w-full text-left px-5 py-4 border-b border-slate-100 hover:bg-slate-50",
                                        active && "bg-slate-200/70"
                                    )}
                                >
                                    <div className="flex items-center justify-between gap-3">
                                        <div className="font-medium text-slate-900">
                                            {m.moduleLabels ?? m.moduleName}
                                        </div>

                                        <span className="rounded-md bg-indigo-600 px-4 py-2 text-xs font-semibold text-white">
                                            View
                                        </span>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Permissions */}
                <div className="col-span-12 lg:col-span-6 rounded-xl border border-slate-200 bg-white shadow-sm">
                    <div className="bg-indigo-600 px-5 py-3 text-sm font-semibold text-white">
                        {selectedModule
                            ? `Permissions for ${selectedModule.moduleLabels ?? selectedModule.moduleName}`
                            : "Permissions"}
                    </div>

                    <div className="p-5">
                        {!roleId && (
                            <div className="flex h-[480px] items-center justify-center text-center text-slate-500">
                                <div>
                                    <div className="text-5xl mb-2">?</div>
                                    <div className="font-medium">No Role Selected</div>
                                    <div className="text-sm">
                                        Create the role first to manage permissions.
                                    </div>
                                </div>
                            </div>
                        )}

                        {roleId && !selectedModule && (
                            <div className="flex h-[480px] items-center justify-center text-center text-slate-500">
                                <div>
                                    <div className="text-5xl mb-2">?</div>
                                    <div className="font-medium">No Module Selected</div>
                                    <div className="text-sm">Select a module from the left.</div>
                                </div>
                            </div>
                        )}

                        {roleId && selectedModule && (
                            <>
                                {loadingAccess ? (
                                    <div className="text-sm text-slate-500">Loading permissions...</div>
                                ) : (
                                    <>
                                        <div className="max-h-[420px] overflow-y-auto space-y-5 pr-1">
                                            {/* Enable */}
                                            <div className="flex items-center justify-between">
                                                <div className="text-sm font-medium text-slate-800">Enable</div>
                                                <Switch
                                                    checked={hasModuleAccess}
                                                    onChange={setHasModuleAccess}
                                                />
                                            </div>

                                            {/* Claims */}
                                            {accessData?.hasClaim ? (
                                                accessData.availableClaims.map(c => {
                                                    const checked = selectedClaims.has(c.code.toUpperCase());
                                                    return (
                                                        <div key={c.code} className="flex items-center justify-between">
                                                            <div className="text-sm text-slate-700">{c.label}</div>
                                                            <Switch
                                                                checked={checked}
                                                                disabled={!hasModuleAccess}
                                                                onChange={() => toggleClaim(c.code)}
                                                            />
                                                        </div>
                                                    );
                                                })
                                            ) : (
                                                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-600">
                                                    This module has no claim toggles. Enable access only.
                                                </div>
                                            )}
                                        </div>

                                        <div className="mt-5 flex justify-end">
                                            <button
                                                onClick={savePermissions}
                                                disabled={savingAccess}
                                                className={cx(
                                                    "rounded-lg px-4 py-2 text-sm font-medium text-white",
                                                    "bg-indigo-600 hover:bg-indigo-500",
                                                    "disabled:opacity-50 disabled:cursor-not-allowed"
                                                )}
                                            >
                                                {savingAccess ? "Saving..." : "Save Permissions"}
                                            </button>
                                        </div>
                                    </>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}