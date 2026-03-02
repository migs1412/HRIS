// client/src/pages/maintenance/Employees.tsx
import { useEffect, useMemo, useState } from "react";
import EmployeeModal from "../../components/modals/EmployeeModal";
import { employeesApi } from "../../api/employeesApi";
import type { UsersDto } from "../../types/employees";
import { useModuleAccess, hasClaim } from "../../hooks/useModuleAccess";
import ConfirmModal from "../../components/modals/ConfirmModal";

function getErrorMessage(err: unknown) {
    if (err instanceof Error) return err.message;
    return String(err);
}

function formatDate(s?: string | null) {
    if (!s) return "-";
    const d = new Date(s);
    if (Number.isNaN(d.getTime())) return s;
    return d.toLocaleString();
}

export default function Employees() {
    // ✅ Access control (module + claims) - same as DevelopersPage
    const { access, loading: accessLoading } = useModuleAccess("Employees");

    const canCreate = hasClaim(access, "EMPLOYEES.CREATE");
    const canEdit = hasClaim(access, "EMPLOYEES.UPDATE");
    const canDelete = hasClaim(access, "EMPLOYEES.DELETE");

    const [items, setItems] = useState<UsersDto[]>([]);
    const [loading, setLoading] = useState(false);

    const [page, setPage] = useState(1);
    const [pageSize] = useState(10);
    const [totalCount, setTotalCount] = useState(0);

    const [search, setSearch] = useState("");

    const [showModal, setShowModal] = useState(false);
    const [editing, setEditing] = useState<UsersDto | null>(null);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [confirmId, setConfirmId] = useState<number | null>(null);
    const [confirmLoading, setConfirmLoading] = useState(false);
    const totalPages = useMemo(
        () => Math.max(1, Math.ceil(totalCount / pageSize)),
        [totalCount, pageSize]
    );

    async function loadEmployees(targetPage: number) {
        setLoading(true);
        try {
            const data = await employeesApi.listPaged(
                targetPage,
                pageSize,
                search.trim()
            );

            setItems(data.items ?? []);
            setTotalCount(data.totalCount ?? 0);
        } catch (e: unknown) {
            alert(getErrorMessage(e));
        } finally {
            setLoading(false);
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
            await employeesApi.remove(confirmId, 1);

            const isLastItem = items.length === 1 && page > 1;
            const nextPage = isLastItem ? page - 1 : page;

            setConfirmOpen(false);
            setConfirmId(null);

            if (nextPage !== page) setPage(nextPage);
            await loadEmployees(nextPage);
        } catch (e: unknown) {
            alert(getErrorMessage(e));
        } finally {
            setConfirmLoading(false);
        }
    }

    // ✅ Same idea as DevelopersPage: only load when access is known + allowed
    useEffect(() => {
        if (accessLoading) return;
        if (!access?.hasModuleAccess) return;

        loadEmployees(page);
        // eslint-disable-next-line
    }, [page, accessLoading, access?.hasModuleAccess]);

    useEffect(() => {
        // force-clear on mount (helps after refresh/hmr)
        setSearch("");
    }, []);

    function applySearch() {
        setPage(1);
        loadEmployees(1);
    }

    function clearSearch() {
        setSearch("");
        setPage(1);
        loadEmployees(1);
    }

    function openCreate() {
        if (!canCreate) return;
        setSearch("");
        setEditing(null);
        setShowModal(true);
    }

    async function openEdit(id: number) {
        if (!canEdit) return;

        try {
            const dto = await employeesApi.getById(id);
            setEditing(dto);
            setShowModal(true);
        } catch (e: unknown) {
            alert(getErrorMessage(e));
        }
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
                <h1 className="text-xl font-semibold text-gray-900">Employees</h1>

                <button
                    onClick={openCreate}
                    disabled={!canCreate}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    + Add Employee
                </button>
            </div>

            {/* Search */}
            <div className="mb-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                <div className="flex flex-col gap-3 md:flex-row">
                    {/* Autofill trap */}
                    <input type="text" name="username" autoComplete="username" className="hidden" tabIndex={-1} />
                    <input type="password" name="password" autoComplete="current-password" className="hidden" tabIndex={-1} />

                    <input
                        id="employees-search"
                        name="employees-search"
                        autoComplete="new-password"
                        autoCorrect="off"
                        autoCapitalize="none"
                        spellCheck={false}
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && applySearch()}
                        placeholder="Search username, email..."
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
                                            <th className="px-3 py-3">UserName</th>
                                            <th className="px-3 py-3">Email</th>
                                            <th className="px-3 py-3">Roles</th>
                                            <th className="px-3 py-3">Status</th>
                                            <th className="px-3 py-3">Updated</th>
                                            <th className="px-3 py-3">Actions</th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-gray-100">
                                        {items.length === 0 ? (
                                            <tr>
                                                <td colSpan={6} className="px-3 py-10 text-center text-gray-500">
                                                    No employees found.
                                                </td>
                                            </tr>
                                        ) : (
                                            items.map((x) => (
                                                <tr key={x.id} className="hover:bg-gray-50">
                                                    <td className="px-3 py-3 font-medium text-gray-900">
                                                        {x.userName}
                                                    </td>
                                                    <td className="px-3 py-3">{x.email ?? "-"}</td>

                                                    <td className="px-3 py-3">
                                                        {(x.roles ?? []).length === 0 ? (
                                                            <span className="text-gray-500">-</span>
                                                        ) : (
                                                            <div className="flex flex-wrap gap-1">
                                                                {(x.roles ?? []).map((r) => (
                                                                    <span
                                                                        key={r}
                                                                        className="inline-flex rounded-full bg-blue-100 px-2.5 py-1 text-xs font-semibold text-blue-700"
                                                                    >
                                                                        {r}
                                                                    </span>
                                                                ))}
                                                            </div>
                                                        )}
                                                    </td>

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
                                                        {formatDate(x.updatedDate ?? x.createdDate)}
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
                                                                    onClick={() => askDelete(x.id)}
                                                                    className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700"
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

            <EmployeeModal
                show={showModal}
                onClose={() => setShowModal(false)}
                onSaved={() => loadEmployees(page)}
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