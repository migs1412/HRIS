import { useEffect, useState } from "react";
import ConfirmModal from "../../components/common/Confirm";
import Pagination from "../../components/common/Pagination";
import EmployeeModal from "../../components/employees/EmployeeModal";
import EmployeeTable from "../../components/employees/EmployeeTable";
import { employeesApi } from "../../api/employeesApi";
import type { EmployeeDto, SaveEmployeeDto } from "../../types/employee";

export default function EmployeesPage() {

    const [items, setItems] = useState<EmployeeDto[]>([]);
    const [pageNumber, setPageNumber] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [totalPages, setTotalPages] = useState(0);
    const [totalRecords, setTotalRecords] = useState(0);

    const [searchText, setSearchText] = useState("");
    const [search, setSearch] = useState("");

    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const [modalOpen, setModalOpen] = useState(false);
    const [modalTitle, setModalTitle] = useState("Add Employee");

    const [editingItem, setEditingItem] = useState<EmployeeDto | null>(null);

    const [deleteOpen, setDeleteOpen] = useState(false);
    const [selectedDeleteItem, setSelectedDeleteItem] = useState<EmployeeDto | null>(null);

    const [errorMessage, setErrorMessage] = useState("");

    // For search suggestions
    const [suggestions, setSuggestions] = useState<{ departments: string[], positions: string[] }>({
        departments: [],
        positions: []
    });

    async function loadData() {

        try {

            setLoading(true);
            setErrorMessage("");

            const res = await employeesApi.listPaged(
                pageNumber,
                pageSize,
                search
            );

            setItems(res.items ?? []);
            setTotalPages(res.totalPages ?? 0);
            setTotalRecords(res.totalCount ?? 0);

        } catch (error) {

            const message =
                error instanceof Error
                    ? error.message
                    : "Failed to load employees.";

            setErrorMessage(message);

        } finally {

            setLoading(false);

        }
    }

    // Load suggestions for search
    async function loadSearchSuggestions() {
        try {
            const dropdowns = await employeesApi.dropdowns();
            setSuggestions({
                departments: dropdowns.departments.map(d => d.name),
                positions: dropdowns.positions.map(p => p.name)
            });
        } catch (error) {
            console.error("Failed to load suggestions:", error);
        }
    }

    useEffect(() => {
        loadData();
    }, [pageNumber, pageSize, search]);

    // Load suggestions when component mounts
    useEffect(() => {
        loadSearchSuggestions();
    }, []);

    function handleAdd() {

        setModalTitle("Add Employee");
        setEditingItem(null);
        setModalOpen(true);

    }

    function handleEdit(item: EmployeeDto) {

        setModalTitle("Edit Employee");
        setEditingItem(item);
        setModalOpen(true);

    }

    function handleAskDelete(item: EmployeeDto) {

        setSelectedDeleteItem(item);
        setDeleteOpen(true);

    }

    async function handleSave(dto: SaveEmployeeDto) {

        try {

            setSaving(true);
            setErrorMessage("");

            await employeesApi.save(dto);

            setModalOpen(false);
            setEditingItem(null);

            await loadData();

        } catch (error) {

            const message =
                error instanceof Error
                    ? error.message
                    : "Save failed.";

            setErrorMessage(message);
            throw error;

        } finally {

            setSaving(false);

        }
    }

    async function handleConfirmDelete() {

        if (!selectedDeleteItem) return;

        try {

            setDeleting(true);
            setErrorMessage("");

            await employeesApi.remove(selectedDeleteItem.id);

            setDeleteOpen(false);
            setSelectedDeleteItem(null);

            if (items.length === 1 && pageNumber > 1) {
                setPageNumber((prev) => prev - 1);
            } else {
                await loadData();
            }

        } catch (error) {

            const message =
                error instanceof Error
                    ? error.message
                    : "Delete failed.";

            setErrorMessage(message);

        } finally {

            setDeleting(false);

        }
    }

    function handleSearchSubmit(e: React.FormEvent) {

        e.preventDefault();

        setPageNumber(1);
        setSearch(searchText.trim());

    }

    function handleClearSearch() {
        setSearchText("");
        setSearch("");
        setPageNumber(1);
    }

    function handleCloseModal() {

        if (saving) return;

        setModalOpen(false);
        setEditingItem(null);

    }

    // Filter suggestions based on search text
    const filteredDepartments = searchText
        ? suggestions.departments.filter(d =>
            d.toLowerCase().includes(searchText.toLowerCase())
        ).slice(0, 5)
        : [];

    const filteredPositions = searchText
        ? suggestions.positions.filter(p =>
            p.toLowerCase().includes(searchText.toLowerCase())
        ).slice(0, 5)
        : [];

    const showSuggestions = (filteredDepartments.length > 0 || filteredPositions.length > 0) && searchText;

    return (
        <div className="min-h-screen bg-slate-100 p-4 md:p-6">

            <div className="mx-auto max-w-7xl">

                <div className="mb-6 rounded-2xl bg-white p-5 shadow-sm">

                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

                        <div>
                            <h2 className="text-xl font-bold text-slate-800">
                                Employees
                            </h2>

                            <p className="mt-1 text-sm text-slate-500">
                                Manage employee masterlist.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={handleAdd}
                            className="rounded-xl bg-orange-500 px-4 py-2 text-sm font-medium text-white hover:bg-orange-600"
                        >
                            + Add Employee
                        </button>

                    </div>

                    <form
                        onSubmit={handleSearchSubmit}
                        className="mt-4 flex flex-col gap-3 md:flex-row"
                    >
                        <div className="flex-1 relative">
                            <input
                                type="text"
                                value={searchText}
                                onChange={(e) => setSearchText(e.target.value)}
                                placeholder="Search by name, ID, department, position, email, or phone..."
                                className="w-full rounded-xl border border-slate-300 px-4 py-2 pl-9 outline-none focus:border-blue-500"
                                autoComplete="off"
                            />
                            <svg
                                className="absolute left-3 top-2.5 h-4 w-4 text-slate-400"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>

                            {/* Search Suggestions Dropdown */}
                            {showSuggestions && (
                                <div className="absolute z-10 mt-1 w-full bg-white border border-slate-200 rounded-lg shadow-lg">
                                    {filteredDepartments.length > 0 && (
                                        <div className="p-2">
                                            <div className="text-xs font-medium text-slate-500 mb-1 px-2">
                                                Departments
                                            </div>
                                            {filteredDepartments.map(dept => (
                                                <button
                                                    key={dept}
                                                    type="button"
                                                    onClick={() => {
                                                        setSearchText(dept);
                                                        handleSearchSubmit(new Event('submit') as any);
                                                    }}
                                                    className="block w-full text-left px-3 py-2 text-sm hover:bg-slate-50 rounded"
                                                >
                                                    {dept}
                                                </button>
                                            ))}
                                        </div>
                                    )}

                                    {filteredPositions.length > 0 && (
                                        <div className="p-2 border-t border-slate-100">
                                            <div className="text-xs font-medium text-slate-500 mb-1 px-2">
                                                Positions
                                            </div>
                                            {filteredPositions.map(pos => (
                                                <button
                                                    key={pos}
                                                    type="button"
                                                    onClick={() => {
                                                        setSearchText(pos);
                                                        handleSearchSubmit(new Event('submit') as any);
                                                    }}
                                                    className="block w-full text-left px-3 py-2 text-sm hover:bg-slate-50 rounded"
                                                >
                                                    {pos}
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        <button
                            type="submit"
                            className="rounded-xl bg-slate-800 px-6 py-2 text-sm font-medium text-white hover:bg-slate-900"
                        >
                            Search
                        </button>

                        {search && (
                            <button
                                type="button"
                                onClick={handleClearSearch}
                                className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                            >
                                Clear
                            </button>
                        )}
                    </form>

                    {search && (
                        <div className="mt-3 flex items-center gap-2 px-3 py-2 bg-orange-50 border border-orange-200 rounded-lg">
                            <svg className="w-4 h-4 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                            <span className="text-sm text-orange-700">
                                Searching for: "<span className="font-semibold">{search}</span>"
                            </span>
                            <button
                                onClick={handleClearSearch}
                                className="ml-auto text-xs text-orange-600 hover:text-orange-800 underline"
                            >
                                Clear
                            </button>
                        </div>
                    )}

                    {errorMessage && (
                        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                            {errorMessage}
                        </div>
                    )}

                </div>

                <EmployeeTable
                    items={items}
                    loading={loading}
                    onEdit={handleEdit}
                    onDelete={handleAskDelete}
                />

                <Pagination
                    pageNumber={pageNumber}
                    pageSize={pageSize}
                    totalPages={totalPages}
                    totalRecords={totalRecords}
                    onPageChange={(page: number) => {
                        if (page < 1 || page > totalPages) return;
                        setPageNumber(page);
                    }}
                    onPageSizeChange={(size: number) => {
                        setPageSize(size);
                        setPageNumber(1);
                    }}
                />

                <EmployeeModal
                    key={editingItem?.id ?? "new"}
                    open={modalOpen}
                    saving={saving}
                    title={modalTitle}
                    data={editingItem}
                    onClose={handleCloseModal}
                    onSave={handleSave}
                />

                <ConfirmModal
                    open={deleteOpen}
                    title="Delete Employee"
                    message={`Are you sure you want to delete "${selectedDeleteItem?.fullName || "this employee"}"?`}
                    confirmText="Delete"
                    cancelText="Cancel"
                    loading={deleting}
                    onConfirm={handleConfirmDelete}
                    onClose={() => {
                        if (deleting) return;
                        setDeleteOpen(false);
                        setSelectedDeleteItem(null);
                    }}
                />

            </div>
        </div>
    );
}