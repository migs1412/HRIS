// src/pages/maintenance/DevelopersPage.tsx
import { useEffect, useMemo, useState } from "react";
import { developersApi, type PagedResult } from "../../api/developersApi";
import type { DeveloperDto } from "../../types/developer";
import DeveloperModal from "../../components/modals/DeveloperModal";
import { useModuleAccess, hasClaim } from "../../hooks/useModuleAccess";
import DeveloperAssignUsersModal from "../../components/modals/DeveloperAssignUsersModal";
function getErrorMessage(err: unknown) {
    if (err instanceof Error) return err.message;
    return String(err);
}

export default function DevelopersPage() {
    // ✅ Access control (module + claims)
    const { access, loading: accessLoading } = useModuleAccess("Developers");

    const canCreate = hasClaim(access, "DEVELOPERS.CREATE");
    const canEdit = hasClaim(access, "DEVELOPERS.UPDATE");
    const canDelete = hasClaim(access, "DEVELOPERS.DELETE");
    const [showAssignModal, setShowAssignModal] = useState(false);
    const [assignTarget, setAssignTarget] = useState<{ id: number; name: string } | null>(null);

    // For now, reuse UPDATE permission. Later you can add a claim: DEVELOPERS.ASSIGN_USERS
    const canAssignUsers = canEdit;
    const [items, setItems] = useState<DeveloperDto[]>([]);
    const [loading, setLoading] = useState(false);

    const [page, setPage] = useState(1);
    const [pageSize] = useState(10);
    const [totalCount, setTotalCount] = useState(0);

    const [search, setSearch] = useState("");

    const [showModal, setShowModal] = useState(false);
    const [editing, setEditing] = useState<DeveloperDto | null>(null);

    const totalPages = useMemo(
        () => Math.max(1, Math.ceil(totalCount / pageSize)),
        [totalCount, pageSize]
    );

    async function loadDevelopers(targetPage: number) {
        setLoading(true);
        try {
            const data: PagedResult<DeveloperDto> = await developersApi.listPaged(
                targetPage,
                pageSize,
                search.trim()
            );

            setItems(data.items);
            setTotalCount(data.totalCount);
        } catch (e) {
            alert(getErrorMessage(e));
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        // Only load page data after access is known + allowed
        if (accessLoading) return;
        if (!access?.hasModuleAccess) return;

        loadDevelopers(page);
        // eslint-disable-next-line
    }, [page, accessLoading, access?.hasModuleAccess]);

    function applySearch() {
        setPage(1);
        loadDevelopers(1);
    }

    function clearSearch() {
        setSearch("");
        setPage(1);
        loadDevelopers(1);
    }

    function openCreate() {
        if (!canCreate) return;
        setEditing(null);
        setShowModal(true);
    }

    async function openEdit(id: number) {
        if (!canEdit) return;
        const dto = await developersApi.getById(id);
        setEditing(dto);
        setShowModal(true);
    }
    function openAssignUsers(dev: DeveloperDto) {
        if (!canAssignUsers) return;
        setAssignTarget({ id: dev.id, name: dev.developerName ?? "Developer" });
        setShowAssignModal(true);
    }
    async function handleDelete(id: number) {
        if (!canDelete) return;
        if (!confirm("Delete this developer?")) return;

        await developersApi.remove(id, 1);

        const isLastItem = items.length === 1 && page > 1;
        const nextPage = isLastItem ? page - 1 : page;

        if (nextPage !== page) setPage(nextPage);
        await loadDevelopers(nextPage);
    }

    // ✅ Page guard UI
    if (accessLoading) return <div className="p-6">Loading...</div>;



    if (!access?.hasModuleAccess) {
        return <div className="p-6 text-sm text-gray-600">Unauthorized.</div>;
    }

    return (
        <div className="p-6">
            {/* Header */}
            <div className="mb-4 flex items-center justify-between">
                <h1 className="text-xl font-semibold text-gray-900">Companies</h1>

                <button
                    onClick={openCreate}
                    disabled={!canCreate}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    + Add Company
                </button>
            </div>

            {/* Search */}
            <div className="mb-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                <div className="flex flex-col gap-3 md:flex-row">
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && applySearch()}
                        placeholder="Search name, code, email..."
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                    />

                    <div className="flex gap-2">
                        <button
                            onClick={applySearch}
                            className="rounded-lg border border-blue-600 px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50"
                        >
                            Search
                        </button>

                        <button
                            onClick={clearSearch}
                            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                        >
                            Clear
                        </button>
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
                <div className="p-4">
                    {loading ? (
                        <div className="text-sm text-gray-600">Loading...</div>
                    ) : (
                        <>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-gray-50 text-xs font-semibold uppercase tracking-wide text-gray-600">
                                        <tr>
                                            <th className="px-3 py-3">Name</th>
                                            <th className="px-3 py-3">Code</th>
                                            <th className="px-3 py-3">Phone</th>
                                            <th className="px-3 py-3">Email</th>
                                            <th className="px-3 py-3">Status</th>
                                            <th className="px-3 py-3">Actions</th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-gray-100">
                                        {items.length === 0 ? (
                                            <tr>
                                                <td colSpan={6} className="px-3 py-10 text-center text-gray-500">
                                                    No developers found.
                                                </td>
                                            </tr>
                                        ) : (
                                            items.map((x) => (
                                                <tr key={x.id} className="hover:bg-gray-50">
                                                    <td className="px-3 py-3 font-medium text-gray-900">
                                                        {x.developerName}
                                                    </td>
                                                    <td className="px-3 py-3">{x.developerCode}</td>
                                                    <td className="px-3 py-3">{x.phoneNumber ?? "-"}</td>
                                                    <td className="px-3 py-3">{x.emailAddress ?? "-"}</td>
                                                    <td className="px-3 py-3">
                                                        <span
                                                            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${x.isActive
                                                                    ? "bg-green-100 text-green-700"
                                                                    : "bg-gray-100 text-gray-700"
                                                                }`}
                                                        >
                                                            {x.isActive ? "Active" : "Inactive"}
                                                        </span>
                                                    </td>

                                                    <td className="px-3 py-3">
                                                        <div className="flex gap-2">
                                                            {canEdit && (
                                                                <button
                                                                    onClick={() => openEdit(x.id)}
                                                                    className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
                                                                >
                                                                    Edit
                                                                </button>
                                                            )}

                                                            {canDelete && (
                                                                <button
                                                                    onClick={() => handleDelete(x.id)}
                                                                    className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700"
                                                                >
                                                                    Delete
                                                                </button>
                                                            )}
                                                            {canAssignUsers && (
                                                                <button
                                                                    onClick={() => openAssignUsers(x)}
                                                                    className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
                                                                >
                                                                    Assign User
                                                                </button>
                                                            )}
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {/* Paging */}
                            <div className="mt-4 flex items-center justify-between">
                                <div className="text-sm text-gray-600">
                                    Total: <b>{totalCount}</b>
                                </div>

                                <div className="flex items-center gap-2">
                                    <button
                                        disabled={page <= 1}
                                        onClick={() => setPage(1)}
                                        className="rounded border px-2 py-1 text-sm disabled:opacity-50"
                                    >
                                        {"<<"}
                                    </button>

                                    <button
                                        disabled={page <= 1}
                                        onClick={() => setPage((p) => p - 1)}
                                        className="rounded border px-2 py-1 text-sm disabled:opacity-50"
                                    >
                                        {"<"}
                                    </button>

                                    <span className="text-sm">
                                        Page <b>{page}</b> of <b>{totalPages}</b>
                                    </span>

                                    <button
                                        disabled={page >= totalPages}
                                        onClick={() => setPage((p) => p + 1)}
                                        className="rounded border px-2 py-1 text-sm disabled:opacity-50"
                                    >
                                        {">"}
                                    </button>

                                    <button
                                        disabled={page >= totalPages}
                                        onClick={() => setPage(totalPages)}
                                        className="rounded border px-2 py-1 text-sm disabled:opacity-50"
                                    >
                                        {">>"}
                                    </button>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>

            <DeveloperModal
                show={showModal}
                onClose={() => setShowModal(false)}
                onSaved={() => loadDevelopers(page)}
                initial={editing}
            />
            <DeveloperAssignUsersModal
                show={showAssignModal}
                developerId={assignTarget?.id ?? 0}
                developerName={assignTarget?.name ?? ""}
                onClose={() => {
                    setShowAssignModal(false);
                    setAssignTarget(null);
                }}
                onSaved={() => {
                    // no need to reload developer list
                }}
            />
        </div>
    );
}