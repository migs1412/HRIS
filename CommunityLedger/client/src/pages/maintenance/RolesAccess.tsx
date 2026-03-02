// src/pages/maintenance/RolesAccess.tsx
import { useEffect, useMemo, useState } from "react";
import { adminAccessApi } from "../../api/adminAccessApi";
import type { RoleDto, RoleAccessDto } from "../../types/role";
import type { SystemModuleDto } from "../../types/systemModule";

function getErrorMessage(err: unknown) {
    if (err instanceof Error) return err.message;
    return String(err);
}

export default function RolesAccess() {
    const [roles, setRoles] = useState<RoleDto[]>([]);
    const [modules, setModules] = useState<SystemModuleDto[]>([]);
    const [selectedRole, setSelectedRole] = useState<number | null>(null);
    const [selectedModule, setSelectedModule] = useState<SystemModuleDto | null>(null);

    const [accessData, setAccessData] = useState<RoleAccessDto | null>(null);
    const [selectedClaims, setSelectedClaims] = useState<Set<string>>(new Set());
    const [hasModuleAccess, setHasModuleAccess] = useState(false);

    const [loadingInit, setLoadingInit] = useState(false);
    const [loadingAccess, setLoadingAccess] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    // (optional) filter modules like "search" in DevelopersPage
    const [moduleSearch, setModuleSearch] = useState("");

    const filteredModules = useMemo(() => {
        const q = moduleSearch.trim().toLowerCase();
        if (!q) return modules;

        return modules.filter((m) => {
            const label = (m.moduleLabels ?? m.moduleName ?? "").toLowerCase();
            const code = (m.moduleCode ?? "").toLowerCase();
            return label.includes(q) || code.includes(q);
        });
    }, [modules, moduleSearch]);

    useEffect(() => {
        (async () => {
            setError("");
            setLoadingInit(true);
            try {
                const [r, m] = await Promise.all([
                    adminAccessApi.listRoles(),
                    adminAccessApi.listModules(),
                ]);

                setRoles(r);
                setModules(m);

                if (r.length) setSelectedRole(r[0].id);
            } catch (e) {
                setError(getErrorMessage(e));
            } finally {
                setLoadingInit(false);
            }
        })();
    }, []);

    useEffect(() => {
        if (!selectedRole || !selectedModule) return;

        (async () => {
            setError("");
            setLoadingAccess(true);
            try {
                const data = await adminAccessApi.getRoleAccess(
                    selectedRole,
                    selectedModule.moduleId
                );

                setAccessData(data);
                setHasModuleAccess(data.hasModuleAccess);
                setSelectedClaims(new Set(data.selectedClaims));
            } catch (e) {
                setError(getErrorMessage(e));
            } finally {
                setLoadingAccess(false);
            }
        })();
    }, [selectedRole, selectedModule]);

    function toggleClaim(code: string) {
        setSelectedClaims((prev) => {
            const next = new Set(prev);
            if (next.has(code)) next.delete(code);
            else next.add(code);
            return next;
        });
    }

    async function save() {
        if (!selectedRole || !selectedModule) return;

        setSaving(true);
        setError("");
        try {
            await adminAccessApi.saveRoleAccess(selectedRole, selectedModule.moduleId, {
                hasModuleAccess,
                selectedClaims: Array.from(selectedClaims),
            });

            alert("Saved");
        } catch (e) {
            setError(getErrorMessage(e));
        } finally {
            setSaving(false);
        }
    }

    const selectedModuleTitle =
        selectedModule?.moduleLabels ?? selectedModule?.moduleName ?? "Select a module";

    return (
        <div className="p-6">
            {/* Header (same pattern as DevelopersPage) */}
            <div className="mb-4 flex items-center justify-between">
                <h1 className="text-xl font-semibold text-gray-900">Role Access</h1>

                <button
                    onClick={save}
                    disabled={!selectedRole || !selectedModule || saving || loadingAccess}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                    {saving ? "Saving..." : "Save"}
                </button>
            </div>

            {/* Filters Card (same style as search card) */}
            <div className="mb-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                <div className="flex flex-col gap-3 md:flex-row md:items-end">
                    {/* Role select */}
                    <div className="w-full md:max-w-sm">
                        <label className="text-sm font-medium text-gray-700">Role</label>
                        <select
                            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                            value={selectedRole ?? ""}
                            onChange={(e) => setSelectedRole(Number(e.target.value))}
                            disabled={loadingInit}
                        >
                            {roles.map((r) => (
                                <option key={r.id} value={r.id}>
                                    {r.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Module search */}
                    <div className="w-full">
                        <label className="text-sm font-medium text-gray-700">Search module</label>
                        <input
                            value={moduleSearch}
                            onChange={(e) => setModuleSearch(e.target.value)}
                            placeholder="Search module label/code..."
                            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                        />
                    </div>
                </div>

                {error && (
                    <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                        {error}
                    </div>
                )}
            </div>

            {/* Main Panels (same card look as Developers table container) */}
            <div className="grid grid-cols-12 gap-6">
                {/* LEFT PANEL - MODULES */}
                <div className="col-span-12 lg:col-span-5 rounded-xl border border-gray-200 bg-white shadow-sm">
                    <div className="flex items-center justify-between border-b border-gray-200 p-4">
                        <div className="text-sm font-semibold text-gray-900">Modules</div>
                        <div className="text-xs text-gray-500">
                            {filteredModules.length} item(s)
                        </div>
                    </div>

                    <div className="max-h-[520px] overflow-y-auto">
                        {loadingInit ? (
                            <div className="p-4 text-sm text-gray-600">Loading...</div>
                        ) : filteredModules.length === 0 ? (
                            <div className="p-6 text-sm text-gray-500">No modules found.</div>
                        ) : (
                            filteredModules.map((m) => {
                                const active = selectedModule?.moduleId === m.moduleId;

                                return (
                                    <button
                                        key={m.moduleId}
                                        type="button"
                                        onClick={() => setSelectedModule(m)}
                                        className={`w-full text-left px-4 py-3 border-b border-gray-100 hover:bg-gray-50 transition flex items-center justify-between ${active ? "bg-blue-50" : ""
                                            }`}
                                    >
                                        <span className={`text-sm ${active ? "font-semibold text-gray-900" : "text-gray-800"}`}>
                                            {m.moduleLabels ?? m.moduleName}
                                        </span>
                                        <span className="text-xs text-gray-500">{m.moduleCode}</span>
                                    </button>
                                );
                            })
                        )}
                    </div>
                </div>

                {/* RIGHT PANEL - CLAIMS */}
                <div className="col-span-12 lg:col-span-7 rounded-xl border border-gray-200 bg-white shadow-sm">
                    <div className="border-b border-gray-200 p-4">
                        <div className="text-sm font-semibold text-gray-900">
                            Permissions
                        </div>
                        <div className="mt-1 text-sm text-gray-600">
                            {selectedModuleTitle}
                        </div>
                    </div>

                    {!selectedModule && (
                        <div className="p-6 text-sm text-gray-500">Select a module on the left.</div>
                    )}

                    {selectedModule && (loadingAccess ? (
                        <div className="p-6 text-sm text-gray-600">Loading permissions...</div>
                    ) : !accessData ? (
                        <div className="p-6 text-sm text-gray-500">No data.</div>
                    ) : (
                        <div className="p-6 space-y-4 max-h-[520px] overflow-y-auto">
                            {/* Enable Module */}
                            <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 px-4 py-3">
                                <div>
                                    <div className="text-sm font-medium text-gray-900">Enable module</div>
                                    <div className="text-xs text-gray-500">
                                        Turn on to allow access & manage claims.
                                    </div>
                                </div>
                                <input
                                    type="checkbox"
                                    checked={hasModuleAccess}
                                    onChange={(e) => setHasModuleAccess(e.target.checked)}
                                    className="h-4 w-4"
                                />
                            </div>

                            {/* Claims */}
                            {accessData.hasClaim ? (
                                <div className="rounded-lg border border-gray-200">
                                    <div className="border-b border-gray-200 bg-gray-50 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-gray-600">
                                        Claims
                                    </div>

                                    <div className="divide-y divide-gray-100">
                                        {accessData.availableClaims.map((c) => (
                                            <label
                                                key={c.code}
                                                className="flex items-center justify-between px-4 py-3 hover:bg-gray-50"
                                            >
                                                <span className="text-sm text-gray-800">{c.label}</span>
                                                <input
                                                    type="checkbox"
                                                    checked={selectedClaims.has(c.code)}
                                                    disabled={!hasModuleAccess}
                                                    onChange={() => toggleClaim(c.code)}
                                                    className="h-4 w-4 disabled:opacity-50"
                                                />
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            ) : (
                                <div className="text-sm text-gray-600">
                                    This module has no claims to configure.
                                </div>
                            )}

                            {/* Save button (same primary style) */}
                            <div className="pt-2">
                                <button
                                    onClick={save}
                                    disabled={!selectedRole || !selectedModule || saving || loadingAccess}
                                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                                >
                                    {saving ? "Saving..." : "Save"}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}