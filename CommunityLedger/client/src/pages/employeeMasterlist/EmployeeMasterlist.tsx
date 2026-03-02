// src/pages/maintenance/EmployeeMasterlist.tsx
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { employeeMasterlistApi } from "../../api/employeeMasterlistApi";
import type { EmployeeDto } from "../../types/employeesMasterlist";
import { useModuleAccess, hasClaim } from "../../hooks/useModuleAccess";

function getErrorMessage(err: unknown) {
    if (err instanceof Error) return err.message;
    return String(err);
}

export default function EmployeeMasterlist() {
    const navigate = useNavigate();

    // ✅ Access control (adjust module key + claim codes to your actual naming)
    const { access, loading: accessLoading } = useModuleAccess("Employees");

    const canCreate = hasClaim(access, "EMPLOYEES.CREATE");
    const canEdit = hasClaim(access, "EMPLOYEES.UPDATE");
    const canDelete = hasClaim(access, "EMPLOYEES.DELETE");
    const canView = hasClaim(access, "EMPLOYEES.VIEW");
    const [items, setItems] = useState<EmployeeDto[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [page, setPage] = useState(1);
    const [pageSize] = useState(10);
    const [totalCount, setTotalCount] = useState(0);

    const [search, setSearch] = useState("");
    const [isActive, setIsActive] = useState<boolean | null>(null);

    const totalPages = useMemo(
        () => Math.max(1, Math.ceil(totalCount / pageSize)),
        [totalCount, pageSize]
    );

    async function load(targetPage: number) {
        setLoading(true);
        try {
            setError("");

            const res = await employeeMasterlistApi.getPaged({
                page: targetPage,
                pageSize,
                search: search.trim(),
                isActive,
                departmentId: null,
                positionId: null,
            });

            setItems(res.items);
            setTotalCount(res.totalCount);
        } catch (e) {
            setError(getErrorMessage(e));
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        if (accessLoading) return;
        if (!access?.hasModuleAccess) return;

        load(page);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [page, pageSize, accessLoading, access?.hasModuleAccess]);

    function applySearch() {
        setPage(1);
        load(1);
    }

    function clearSearch() {
        setSearch("");
        setIsActive(null);
        setPage(1);
        load(1);
    }

    function openCreate() {
        if (!canCreate) return;
        navigate("/Employees/New");
    }

    function openEdit(x: EmployeeDto) {
        if (!canEdit) return;
        navigate(`/Employees/Edit/${x.id}`);
    }

    async function remove(id: number) {
        if (!canDelete) return;
        if (!confirm("Delete this employee?")) return;

        try {
            setLoading(true);
            setError("");

            await employeeMasterlistApi.remove(id);

            // if last item in page, go back one page
            const isLastItem = items.length === 1 && page > 1;
            const nextPage = isLastItem ? page - 1 : page;

            if (nextPage !== page) setPage(nextPage);
            await load(nextPage);
        } catch (e) {
            setError(getErrorMessage(e));
        } finally {
            setLoading(false);
        }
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
                <h1 className="text-xl font-semibold text-gray-900">Employee Masterlist</h1>

                <button
                    onClick={openCreate}
                    disabled={!canCreate}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    + Add Employee
                </button>
            </div>

            {/* Filters */}
            <div className="mb-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                <div className="flex flex-col gap-3 md:flex-row md:items-center">
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && applySearch()}
                        placeholder="Search (name, employee no, email, mobile)"
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                    />

                    <select
                        className="w-full md:w-56 rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                        value={isActive === null ? "" : String(isActive)}
                        onChange={(e) => {
                            const v = e.target.value;
                            setIsActive(v === "" ? null : v === "true");
                        }}
                    >
                        <option value="">All Status</option>
                        <option value="true">Active</option>
                        <option value="false">Inactive</option>
                    </select>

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

                {error ? (
                    <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                        {error}
                    </div>
                ) : null}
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
                                            <th className="px-3 py-3">Employee No</th>
                                            <th className="px-3 py-3">Name</th>
                                            <th className="px-3 py-3">Department</th>
                                            <th className="px-3 py-3">Position</th>
                                            <th className="px-3 py-3">Email</th>
                                            <th className="px-3 py-3">Status</th>
                                            <th className="px-3 py-3">Actions</th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-gray-100">
                                        {items.length === 0 ? (
                                            <tr>
                                                <td colSpan={7} className="px-3 py-10 text-center text-gray-500">
                                                    No employees found.
                                                </td>
                                            </tr>
                                        ) : (
                                            items.map((x) => (
                                                <tr key={x.id} className="hover:bg-gray-50">
                                                    <td className="px-3 py-3 font-medium text-gray-900">
                                                        {x.employeeNo}
                                                    </td>
                                                    <td className="px-3 py-3">
                                                        {x.lastName}, {x.firstName}
                                                        {x.middleName ? ` ${x.middleName}` : ""}
                                                        {x.suffix ? ` ${x.suffix}` : ""}
                                                    </td>
                                                    <td className="px-3 py-3">{x.departmentName ?? "-"}</td>
                                                    <td className="px-3 py-3">{x.jobPositionName ?? "-"}</td>
                                                    <td className="px-3 py-3">{x.email ?? "-"}</td>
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
                                                            {canView && (
                                                                <button
                                                                    onClick={() => openEdit(x)}
                                                                    className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
                                                                >
                                                                    View
                                                                </button>
                                                            )}

                                                            {canDelete && (
                                                                <button
                                                                    onClick={() => remove(x.id)}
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
                                        disabled={page <= 1 || loading}
                                        onClick={() => setPage(1)}
                                        className="rounded border px-2 py-1 text-sm disabled:opacity-50"
                                    >
                                        {"<<"}
                                    </button>

                                    <button
                                        disabled={page <= 1 || loading}
                                        onClick={() => setPage((p) => p - 1)}
                                        className="rounded border px-2 py-1 text-sm disabled:opacity-50"
                                    >
                                        {"<"}
                                    </button>

                                    <span className="text-sm">
                                        Page <b>{page}</b> of <b>{totalPages}</b>
                                    </span>

                                    <button
                                        disabled={page >= totalPages || loading}
                                        onClick={() => setPage((p) => p + 1)}
                                        className="rounded border px-2 py-1 text-sm disabled:opacity-50"
                                    >
                                        {">"}
                                    </button>

                                    <button
                                        disabled={page >= totalPages || loading}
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
        </div>
    );
}