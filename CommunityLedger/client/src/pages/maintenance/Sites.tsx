// src/pages/maintenance/Sites.tsx
import { useEffect, useMemo, useState } from "react";
import SiteModal from "../../components/modals/SiteModal";
import { sitesApi, type DeveloperLookupDto } from "../../api/sitesApi";
import type { SiteDto } from "../../types/sites";
import { useModuleAccess, hasClaim } from "../../hooks/useModuleAccess";
import ConfirmModal from "../../components/modals/ConfirmModal";

function getErrorMessage(err: unknown): string {
    if (err instanceof Error) return err.message;
    if (typeof err === "string") return err;
    if (err && typeof err === "object") {
        const maybeMsg = (err as { message?: unknown }).message;
        if (typeof maybeMsg === "string") return maybeMsg;
    }
    return "Unknown error";
}

export default function SitesPage() {
    // ✅ Access control (module + claims) - same as DevelopersPage
    const { access, loading: accessLoading } = useModuleAccess("Sites");

    const canCreate = hasClaim(access, "SITES.CREATE");
    const canEdit = hasClaim(access, "SITES.UPDATE");
    const canDelete = hasClaim(access, "SITES.DELETE");

    const [developers, setDevelopers] = useState<DeveloperLookupDto[]>([]);
    const [items, setItems] = useState<SiteDto[]>([]);
    const [totalCount, setTotalCount] = useState(0);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [confirmId, setConfirmId] = useState<number | null>(null);
    const [confirmLoading, setConfirmLoading] = useState(false);
    const [page, setPage] = useState(1);
    const [pageSize] = useState(10);

    const [search, setSearch] = useState("");
    const [developerId, setDeveloperId] = useState<number | null>(null);
    const [isActive, setIsActive] = useState<boolean | null>(null);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [showModal, setShowModal] = useState(false);
    const [editing, setEditing] = useState<SiteDto | null>(null);

    const totalPages = useMemo(
        () => Math.max(1, Math.ceil(totalCount / pageSize)),
        [totalCount, pageSize]
    );

    const developerNameById = useMemo(() => {
        const map = new Map<number, string>();
        developers.forEach((d) => map.set(d.id, d.name));
        return map;
    }, [developers]);

    async function loadDevelopers() {
        try {
            const devs = await sitesApi.developerLookup();
            setDevelopers(devs);
        } catch (e: unknown) {
            setError(getErrorMessage(e));
        }
    }
    function askDelete(id: number) {
        if (!canDelete) return;
        setConfirmId(id);
        setConfirmOpen(true);
    }

    async function confirmDelete() {
        if (!canDelete) return;
        if (!confirmId) return;

        setConfirmLoading(true);
        try {
            await sitesApi.remove(confirmId);

            const isLastItem = items.length === 1 && page > 1;
            const nextPage = isLastItem ? page - 1 : page;

            setConfirmOpen(false);
            setConfirmId(null);

            if (nextPage !== page) setPage(nextPage);
            await loadSites(nextPage);
        } catch (e: unknown) {
            alert(getErrorMessage(e));
        } finally {
            setConfirmLoading(false);
        }
    }
    async function loadSites(targetPage: number) {
        setError("");
        setLoading(true);
        try {
            const res = await sitesApi.listPaged(
                targetPage,
                pageSize,
                search.trim() || undefined,
                developerId,
                isActive
            );

            setItems(res.items);
            setTotalCount(res.totalCount);
        } catch (e: unknown) {
            setError(getErrorMessage(e) || "Failed to load sites.");
        } finally {
            setLoading(false);
        }
    }

    // ✅ Same pattern: only load after access is known + allowed
    useEffect(() => {
        if (accessLoading) return;
        if (!access?.hasModuleAccess) return;

        loadDevelopers();
        loadSites(1);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [accessLoading, access?.hasModuleAccess]);

    // ✅ Same pattern: only reload after access is known + allowed
    useEffect(() => {
        if (accessLoading) return;
        if (!access?.hasModuleAccess) return;

        loadSites(page);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [page, developerId, isActive, accessLoading, access?.hasModuleAccess]);

    function applySearch() {
        setPage(1);
        loadSites(1);
    }

    function clearFilters() {
        setSearch("");
        setDeveloperId(null);
        setIsActive(null);
        setPage(1);
        loadSites(1);
    }

    function openCreate() {
        if (!canCreate) return;
        setEditing(null);
        setShowModal(true);
    }

    function openEdit(site: SiteDto) {
        if (!canEdit) return;
        setEditing(site);
        setShowModal(true);
    }

   

    // ✅ Page guard UI (same as DevelopersPage)
    if (accessLoading) return <div className="p-6">Loading...</div>;

    if (!access?.hasModuleAccess) {
        return <div className="p-6 text-sm text-gray-600">Unauthorized.</div>;
    }

    return (
        <div className="p-6">
            {/* Header */}
            <div className="mb-4 flex items-center justify-between">
                <h1 className="text-xl font-semibold text-gray-900">Offices</h1>

                <button
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 active:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed"
                    onClick={openCreate}
                    disabled={!canCreate}
                >
                    + Add Office
                </button>
            </div>

            {/* Filters */}
            <div className="mb-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-end">
                    <div className="md:col-span-4">
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                            Search
                        </label>
                        <input
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Site name or code..."
                            onKeyDown={(e) => e.key === "Enter" && applySearch()}
                        />
                    </div>

                    <div className="md:col-span-4">
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                            Developer
                        </label>
                        <select
                            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                            value={developerId ?? ""}
                            onChange={(e) => {
                                const val = e.target.value ? Number(e.target.value) : null;
                                setDeveloperId(val);
                                setPage(1);
                            }}
                        >
                            <option value="">All Developers</option>
                            {developers.map((d) => (
                                <option key={d.id} value={d.id}>
                                    {d.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="md:col-span-2">
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                            Active
                        </label>
                        <select
                            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                            value={isActive === null ? "" : isActive ? "true" : "false"}
                            onChange={(e) => {
                                const v = e.target.value === "" ? null : e.target.value === "true";
                                setIsActive(v);
                                setPage(1);
                            }}
                        >
                            <option value="">All</option>
                            <option value="true">Active</option>
                            <option value="false">Inactive</option>
                        </select>
                    </div>

                    <div className="md:col-span-2 flex gap-2">
                        <button
                            className="w-full rounded-lg border border-blue-600 px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50"
                            onClick={applySearch}
                        >
                            Search
                        </button>
                        <button
                            className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                            onClick={clearFilters}
                        >
                            Clear
                        </button>
                    </div>
                </div>
            </div>

            {error && (
                <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">
                    {error}
                </div>
            )}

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
                                            <th className="px-3 py-3">ID</th>
                                            <th className="px-3 py-3">Site Name</th>
                                            <th className="px-3 py-3">Site Code</th>
                                            <th className="px-3 py-3">Developer</th>
                                            <th className="px-3 py-3">Active</th>
                                            <th className="px-3 py-3">Actions</th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-gray-100">
                                        {items.length === 0 ? (
                                            <tr>
                                                <td colSpan={6} className="px-3 py-10 text-center text-gray-500">
                                                    No records found.
                                                </td>
                                            </tr>
                                        ) : (
                                            items.map((x) => (
                                                <tr key={x.id} className="hover:bg-gray-50">
                                                    <td className="px-3 py-3">{x.id}</td>
                                                    <td className="px-3 py-3 font-medium text-gray-900">{x.siteName}</td>
                                                    <td className="px-3 py-3">{x.siteCode || "-"}</td>
                                                    <td className="px-3 py-3">
                                                        {x.developerId ? developerNameById.get(x.developerId) || "-" : "-"}
                                                    </td>
                                                    <td className="px-3 py-3">
                                                        <span
                                                            className={[
                                                                "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold",
                                                                x.isActive
                                                                    ? "bg-green-100 text-green-700"
                                                                    : "bg-gray-100 text-gray-700",
                                                            ].join(" ")}
                                                        >
                                                            {x.isActive ? "Yes" : "No"}
                                                        </span>
                                                    </td>
                                                    <td className="px-3 py-3">
                                                        <div className="flex gap-2">
                                                            {canEdit && (
                                                                <button
                                                                    className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
                                                                    onClick={() => openEdit(x)}
                                                                >
                                                                    Edit
                                                                </button>
                                                            )}

                                                            {canDelete && (
                                                                <button
                                                                    className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700"
                                                                    onClick={() => askDelete(x.id)}
                                                                >
                                                                    Delete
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
                            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                <div className="text-sm text-gray-600">
                                    Total: <span className="font-semibold text-gray-900">{totalCount}</span>
                                </div>

                                <div className="flex items-center gap-2">
                                    <button
                                        className="rounded-lg border border-gray-300 px-2 py-1 text-sm text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                                        disabled={page <= 1}
                                        onClick={() => setPage(1)}
                                    >
                                        {"<<"}
                                    </button>
                                    <button
                                        className="rounded-lg border border-gray-300 px-2 py-1 text-sm text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                                        disabled={page <= 1}
                                        onClick={() => setPage((p) => p - 1)}
                                    >
                                        {"<"}
                                    </button>

                                    <span className="text-sm text-gray-700">
                                        Page <b>{page}</b> of <b>{totalPages}</b>
                                    </span>

                                    <button
                                        className="rounded-lg border border-gray-300 px-2 py-1 text-sm text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                                        disabled={page >= totalPages}
                                        onClick={() => setPage((p) => p + 1)}
                                    >
                                        {">"}
                                    </button>
                                    <button
                                        className="rounded-lg border border-gray-300 px-2 py-1 text-sm text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                                        disabled={page >= totalPages}
                                        onClick={() => setPage(totalPages)}
                                    >
                                        {">>"}
                                    </button>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>

            <SiteModal
                show={showModal}
                onClose={() => setShowModal(false)}
                onSaved={() => loadSites(page)}
                initial={editing}
            />
            <ConfirmModal
                show={confirmOpen}
                title="Delete employee"
                message="Are you sure you want to delete this employee? This action cannot be undone."
                confirmText="Delete"
                cancelText="Cancel"
                variant="danger"
                loading={confirmLoading}
                onCancel={() => {
                    if (confirmLoading) return;
                    setConfirmOpen(false);
                    setConfirmId(null);
                }}
                onConfirm={confirmDelete}
            />
        </div>
    );
}