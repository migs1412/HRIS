import { useEffect, useMemo, useState } from "react";
import type { UnitGroupDto } from "../../types/UnitGroups";
import type { UnitDto } from "../../types/Units";
import { unitGroupsApi } from "../../api/unitGroupsApi";
import { unitsApi } from "../../api/unitsApi";
import type { PagedResult as UnitGroupsPagedResult } from "../../api/unitGroupsApi";
import type { PagedResult as UnitsPagedResult } from "../../api/unitsApi";
import UnitGroupModal from "../../components/modals/UnitGroupModal";
import UnitModal from "../../components/modals/UnitModal";

type Toast = { type: "success" | "error"; message: string } | null;

function getErrorMessage(e: unknown): string {
    if (e instanceof Error) return e.message;
    if (typeof e === "string") return e;
    return "Something went wrong.";
}

function classNames(...s: Array<string | false | undefined | null>) {
    return s.filter(Boolean).join(" ");
}

function Pagination({
    page,
    totalPages,
    onPage,
}: {
    page: number;
    totalPages: number;
    onPage: (p: number) => void;
}) {
    const canPrev = page > 1;
    const canNext = page < totalPages;

    return (
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-t">
            <div className="text-xs text-gray-500">
                Page <span className="font-medium text-gray-700">{page}</span> of{" "}
                <span className="font-medium text-gray-700">{Math.max(totalPages, 1)}</span>
            </div>

            <div className="flex items-center gap-2">
                <button
                    type="button"
                    disabled={!canPrev}
                    onClick={() => onPage(page - 1)}
                    className="rounded-xl border px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                >
                    Prev
                </button>
                <button
                    type="button"
                    disabled={!canNext}
                    onClick={() => onPage(page + 1)}
                    className="rounded-xl border px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                >
                    Next
                </button>
            </div>
        </div>
    );
}

/** Change this: get siteId from your real source (dropdown/context/route) */
function useCurrentSiteId(): number {
    // Example fallback:
    const raw = localStorage.getItem("siteId");
    const n = raw ? Number(raw) : 0;
    return Number.isFinite(n) ? n : 0;
}

export default function Units() {
    const siteId = useCurrentSiteId(); // MUST be > 0 for backend

    const [groupSearch, setGroupSearch] = useState("");
    const [groupPage, setGroupPage] = useState(1);
    const [groupPageSize] = useState(10);
    const [groupsLoading, setGroupsLoading] = useState(false);
    const [groupsPaged, setGroupsPaged] = useState<UnitGroupsPagedResult<UnitGroupDto> | null>(null);

    const groups = groupsPaged?.items ?? [];
    const [selectedGroupId, setSelectedGroupId] = useState<number | null>(null);

    const selectedGroup = useMemo(
        () => groups.find((g) => g.id === selectedGroupId) ?? null,
        [groups, selectedGroupId]
    );

    const [unitSearch, setUnitSearch] = useState("");
    const [unitPage, setUnitPage] = useState(1);
    const [unitPageSize] = useState(10);
    const [unitsLoading, setUnitsLoading] = useState(false);
    const [unitsPaged, setUnitsPaged] = useState<UnitsPagedResult<UnitDto> | null>(null);

    const [toast, setToast] = useState<Toast>(null);
    function showToast(t: Toast) {
        setToast(t);
        if (!t) return;
        setTimeout(() => setToast(null), t.type === "success" ? 2200 : 3500);
    }

    const [groupModalOpen, setGroupModalOpen] = useState(false);
    const [groupModalInitial, setGroupModalInitial] = useState<UnitGroupDto | null>(null);

    const [unitModalOpen, setUnitModalOpen] = useState(false);
    const [unitModalInitial, setUnitModalInitial] = useState<UnitDto | null>(null);

    useEffect(() => {
        const t = setTimeout(() => {
            setGroupPage(1);
            loadGroups(1);
        }, 350);
        return () => clearTimeout(t);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [groupSearch, siteId]);

    useEffect(() => {
        if (!selectedGroupId) return;
        const t = setTimeout(() => {
            setUnitPage(1);
            loadUnits(selectedGroupId, 1);
        }, 350);
        return () => clearTimeout(t);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [unitSearch, selectedGroupId, siteId]);

    async function loadGroups(page = groupPage) {
        if (!siteId || siteId <= 0) {
            setGroupsPaged(null);
            setSelectedGroupId(null);
            setUnitsPaged(null);
            return;
        }

        setGroupsLoading(true);
        try {
            const data = await unitGroupsApi.listPaged(siteId, page, groupPageSize, groupSearch);
            setGroupsPaged(data);

            if (data.items.length === 0) {
                setSelectedGroupId(null);
                setUnitsPaged(null);
                return;
            }

            setSelectedGroupId((prev) => {
                const still = prev && data.items.some((x: UnitGroupDto) => x.id === prev);
                return still ? prev : data.items[0].id;
            });
        } catch (e: unknown) {
            showToast({ type: "error", message: getErrorMessage(e) });
        } finally {
            setGroupsLoading(false);
        }
    }

    async function loadUnits(groupId: number, page = unitPage) {
        if (!siteId || siteId <= 0) return;
        setUnitsLoading(true);
        try {
            const data = await unitsApi.listPaged(siteId, groupId, page, unitPageSize, unitSearch);
            setUnitsPaged(data);
        } catch (e: unknown) {
            showToast({ type: "error", message: getErrorMessage(e) });
        } finally {
            setUnitsLoading(false);
        }
    }

    useEffect(() => {
        loadGroups(1);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [siteId]);

    useEffect(() => {
        if (!selectedGroupId) {
            setUnitsPaged(null);
            return;
        }
        setUnitPage(1);
        loadUnits(selectedGroupId, 1);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedGroupId, siteId]);

    function openCreateGroup() {
        setGroupModalInitial(null);
        setGroupModalOpen(true);
    }

    function openEditGroup(g: UnitGroupDto) {
        setGroupModalInitial(g);
        setGroupModalOpen(true);
    }

    async function saveGroup(dto: UnitGroupDto) {
        const saved = await unitGroupsApi.save(dto);
        showToast({ type: "success", message: dto.id ? "Unit group updated." : "Unit group created." });
        await loadGroups(groupPage);
        setSelectedGroupId(saved.id);
    }

    async function deleteGroup(g: UnitGroupDto) {
        const ok = window.confirm(`Delete unit group "${g.groupName}"?\n\nThis will fail if units exist under it.`);
        if (!ok) return;

        try {
            await unitGroupsApi.remove(g.id);
            showToast({ type: "success", message: "Unit group deleted." });
            setGroupPage(1);
            await loadGroups(1);
        } catch (e: unknown) {
            showToast({ type: "error", message: getErrorMessage(e) });
        }
    }

    function openCreateUnit() {
        if (!selectedGroupId) return;
        setUnitModalInitial(null);
        setUnitModalOpen(true);
    }

    function openEditUnit(u: UnitDto) {
        setUnitModalInitial(u);
        setUnitModalOpen(true);
    }

    async function saveUnit(dto: UnitDto) {
        await unitsApi.save(dto);
        showToast({ type: "success", message: dto.id ? "Unit updated." : "Unit created." });
        if (selectedGroupId) await loadUnits(selectedGroupId, unitPage);
    }

    async function deleteUnit(u: UnitDto) {
        const ok = window.confirm(`Delete unit "${u.displayName ?? u.unitCode ?? u.id}"?`);
        if (!ok) return;

        try {
            await unitsApi.remove(u.id);
            showToast({ type: "success", message: "Unit deleted." });
            if (selectedGroupId) await loadUnits(selectedGroupId, unitPage);
        } catch (e: unknown) {
            showToast({ type: "error", message: getErrorMessage(e) });
        }
    }

    const unitItems = unitsPaged?.items ?? [];
    const groupTotalPages = groupsPaged?.totalPages ?? 1;
    const unitTotalPages = unitsPaged?.totalPages ?? 1;

    return (
        <div className="p-4 sm:p-6">
            {toast && (
                <div className="fixed top-5 right-5 z-50">
                    <div
                        className={classNames(
                            "rounded-2xl px-4 py-3 shadow-lg border text-sm",
                            toast.type === "success"
                                ? "bg-green-50 border-green-200 text-green-700"
                                : "bg-red-50 border-red-200 text-red-700"
                        )}
                    >
                        {toast.message}
                    </div>
                </div>
            )}

            <div className="mb-4">
                <h1 className="text-xl font-semibold text-gray-900">Unit Groups & Units</h1>
                <p className="text-sm text-gray-500">
                    Backend-aligned: requires <span className="font-medium text-gray-700">siteId</span>, unit code is server-generated.
                </p>
                {!siteId && (
                    <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                        No Site selected (siteId=0). Select a site first.
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                {/* LEFT */}
                <div className="lg:col-span-4">
                    <div className="rounded-2xl border bg-white shadow-sm">
                        <div className="px-4 py-4 border-b">
                            <div className="flex items-center justify-between gap-3">
                                <div className="text-sm font-semibold text-gray-900">Unit Groups</div>
                                <button
                                    type="button"
                                    onClick={openCreateGroup}
                                    disabled={!siteId}
                                    className="rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white shadow hover:bg-indigo-700 disabled:opacity-50"
                                >
                                    + Add
                                </button>
                            </div>

                            <div className="mt-3">
                                <input
                                    value={groupSearch}
                                    onChange={(e) => setGroupSearch(e.target.value)}
                                    placeholder="Search group name/code..."
                                    disabled={!siteId}
                                    className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 disabled:bg-gray-50"
                                />
                            </div>
                        </div>

                        <div className="max-h-[64vh] overflow-auto">
                            {groupsLoading ? (
                                <div className="p-4 text-sm text-gray-500">Loading...</div>
                            ) : groups.length === 0 ? (
                                <div className="p-4 text-sm text-gray-500">No unit groups found.</div>
                            ) : (
                                <ul className="divide-y">
                                    {groups.map((g) => {
                                        const active = g.id === selectedGroupId;
                                        return (
                                            <li
                                                key={g.id}
                                                className={classNames("px-4 py-3 cursor-pointer hover:bg-gray-50", active && "bg-indigo-50")}
                                                onClick={() => setSelectedGroupId(g.id)}
                                            >
                                                <div className="flex items-start justify-between gap-3">
                                                    <div>
                                                        <div className="flex items-center gap-2">
                                                            <div className="text-sm font-semibold text-gray-900">{g.groupName}</div>
                                                            <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-600">
                                                                {g.groupType === 1 ? "Village" : "Condo"}
                                                            </span>
                                                            {g.isActive === false && (
                                                                <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-600">
                                                                    Inactive
                                                                </span>
                                                            )}
                                                        </div>
                                                        <div className="text-xs text-gray-500">{g.groupCode ? g.groupCode : "—"}</div>
                                                    </div>

                                                    <div className="flex items-center gap-2">
                                                        <button
                                                            type="button"
                                                            className="rounded-lg px-2 py-1 text-xs font-medium text-gray-700 hover:bg-white hover:shadow"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                openEditGroup(g);
                                                            }}
                                                        >
                                                            Edit
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className="rounded-lg px-2 py-1 text-xs font-medium text-red-600 hover:bg-white hover:shadow"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                deleteGroup(g);
                                                            }}
                                                        >
                                                            Del
                                                        </button>
                                                    </div>
                                                </div>
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}
                        </div>

                        <Pagination
                            page={groupPage}
                            totalPages={groupTotalPages}
                            onPage={(p) => {
                                setGroupPage(p);
                                loadGroups(p);
                            }}
                        />
                    </div>
                </div>

                {/* RIGHT */}
                <div className="lg:col-span-8">
                    <div className="rounded-2xl border bg-white shadow-sm">
                        <div className="px-4 py-4 border-b">
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                    <div className="text-sm font-semibold text-gray-900">Units</div>
                                    <div className="text-xs text-gray-500">
                                        Selected group:{" "}
                                        <span className="font-medium text-gray-800">{selectedGroup?.groupName ?? "—"}</span>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={openCreateUnit}
                                    disabled={!siteId || !selectedGroupId}
                                    className="rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white shadow hover:bg-indigo-700 disabled:opacity-50"
                                >
                                    + Add Unit
                                </button>
                            </div>

                            <div className="mt-3">
                                <input
                                    value={unitSearch}
                                    onChange={(e) => setUnitSearch(e.target.value)}
                                    placeholder="Search unit code/display/block/lot/floor/room..."
                                    disabled={!siteId || !selectedGroupId}
                                    className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 disabled:bg-gray-50"
                                />
                            </div>
                        </div>

                        <div className="overflow-auto">
                            {!selectedGroupId ? (
                                <div className="p-6 text-sm text-gray-500">Select a unit group on the left.</div>
                            ) : unitsLoading ? (
                                <div className="p-6 text-sm text-gray-500">Loading...</div>
                            ) : unitItems.length === 0 ? (
                                <div className="p-6 text-sm text-gray-500">No units found for this group.</div>
                            ) : (
                                <table className="min-w-full divide-y">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Display</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Unit Code</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">
                                                {selectedGroup?.groupType === 1 ? "Block/Lot" : "Floor/Room"}
                                            </th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Status</th>
                                            <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y bg-white">
                                        {unitItems.map((u) => (
                                            <tr key={u.id} className="hover:bg-gray-50">
                                                <td className="px-4 py-3">
                                                    <div className="text-sm font-semibold text-gray-900">{u.displayName ?? "—"}</div>
                                                </td>
                                                <td className="px-4 py-3 text-sm text-gray-700">{u.unitCode ?? "—"}</td>
                                                <td className="px-4 py-3 text-sm text-gray-700">
                                                    {selectedGroup?.groupType === 1
                                                        ? `${u.blockNo ?? "—"} / ${u.lotNo ?? "—"}`
                                                        : `${u.floorNo ?? "—"} / ${u.roomNo ?? "—"}`}
                                                </td>
                                                <td className="px-4 py-3">
                                                    {u.isActive === false ? (
                                                        <span className="rounded-full bg-gray-100 px-2 py-1 text-xs font-medium text-gray-600">
                                                            Inactive
                                                        </span>
                                                    ) : (
                                                        <span className="rounded-full bg-green-50 px-2 py-1 text-xs font-medium text-green-700">
                                                            Active
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3 text-right">
                                                    <div className="inline-flex items-center gap-2">
                                                        <button
                                                            type="button"
                                                            className="rounded-lg px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-100"
                                                            onClick={() => openEditUnit(u)}
                                                        >
                                                            Edit
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className="rounded-lg px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                                                            onClick={() => deleteUnit(u)}
                                                        >
                                                            Delete
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>

                        {selectedGroupId && (
                            <Pagination
                                page={unitPage}
                                totalPages={unitTotalPages}
                                onPage={(p) => {
                                    setUnitPage(p);
                                    loadUnits(selectedGroupId, p);
                                }}
                            />
                        )}
                    </div>
                </div>
            </div>

            {/* Modals */}
            <UnitGroupModal
                open={groupModalOpen}
                siteId={siteId}
                initial={groupModalInitial}
                onClose={() => setGroupModalOpen(false)}
                onSave={saveGroup}
            />

            <UnitModal
                open={unitModalOpen}
                siteId={siteId}
                unitGroupId={selectedGroupId ?? 0}
                groupType={selectedGroup?.groupType ?? 1}
                initial={unitModalInitial}
                onClose={() => setUnitModalOpen(false)}
                onSave={saveUnit}
            />
        </div>
    );
}