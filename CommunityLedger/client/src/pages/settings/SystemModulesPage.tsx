import { useEffect, useState } from "react";
import ConfirmModal from "../../components/common/Confirm";
import Pagination from "../../components/common/Pagination";
import SystemModuleModal from "../../components/systemmodules/SystemModuleModal";
import SystemModulesTable from "../../components/systemmodules/SystemModulesTable";
import { systemModulesApi } from "../../api/systemModulesApi";
import type { SaveSystemModuleDto, SystemModuleDto } from "../../types/systemmodule";

export default function SystemModulesPage() {
    const [items, setItems] = useState<SystemModuleDto[]>([]);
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
    const [editingItem, setEditingItem] = useState<SystemModuleDto | null>(null);

    const [deleteOpen, setDeleteOpen] = useState(false);
    const [selectedDeleteItem, setSelectedDeleteItem] = useState<SystemModuleDto | null>(null);

    const [errorMessage, setErrorMessage] = useState("");

    async function loadData() {
        try {
            setLoading(true);
            setErrorMessage("");

            const res = await systemModulesApi.listPaged(pageNumber, pageSize, search);

            setItems(res.items ?? []);
            setTotalPages(res.totalPages ?? 0);
            setTotalRecords(res.totalCount ?? 0);
        } catch (error) {
            const message = error instanceof Error ? error.message : "Failed to load system modules.";
            setErrorMessage(message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadData();
    }, [pageNumber, pageSize, search]);

    function handleAdd() {
        setEditingItem(null);
        setModalOpen(true);
    }

    function handleEdit(item: SystemModuleDto) {
        setEditingItem(item);
        setModalOpen(true);
    }

    function handleAskDelete(item: SystemModuleDto) {
        setSelectedDeleteItem(item);
        setDeleteOpen(true);
    }

    async function handleSave(dto: SaveSystemModuleDto) {
        try {
            setSaving(true);
            setErrorMessage("");

            await systemModulesApi.save(dto);

            setModalOpen(false);
            setEditingItem(null);

            await loadData();
        } catch (error) {
            const message = error instanceof Error ? error.message : "Save failed.";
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

            await systemModulesApi.remove(selectedDeleteItem.moduleId);

            setDeleteOpen(false);
            setSelectedDeleteItem(null);

            if (items.length === 1 && pageNumber > 1) {
                setPageNumber((prev) => prev - 1);
            } else {
                await loadData();
            }
        } catch (error) {
            const message = error instanceof Error ? error.message : "Delete failed.";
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

    function handleCloseModal() {
        if (saving) return;
        setModalOpen(false);
        setEditingItem(null);
    }

    return (
        <div className="min-h-screen bg-gray-100 p-4 md:p-6">
            <div className="mx-auto max-w-7xl">
                <div className="mb-6 rounded-2xl bg-white p-5 shadow-sm">
                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                        <div>
                            <h2 className="text-xl font-bold text-gray-800">System Modules</h2>
                           
                        </div>

                        <button
                            type="button"
                            onClick={handleAdd}
                            className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                        >
                            + Add Module
                        </button>
                    </div>

                    <form onSubmit={handleSearchSubmit} className="mt-4 flex flex-col gap-3 md:flex-row">
                        <div className="relative w-full">

                            <input
                                type="text"
                                value={searchText}
                                onChange={(e) => setSearchText(e.target.value)}
                                placeholder="Search by code, name, or label..."
                                className="w-full rounded-xl border border-gray-300 px-4 py-2 pr-10 outline-none focus:border-blue-500"
                            />

                            {searchText && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearchText("");
                                        setSearch("");
                                        setPageNumber(1);
                                    }}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-gray-400 hover:bg-gray-200 hover:text-gray-600"
                                >
                                    ✕
                                </button>
                            )}

                        </div>

                        <button
                            type="submit"
                            className="rounded-xl bg-gray-800 px-4 py-2 text-sm font-medium text-white hover:bg-gray-900"
                        >
                            Search
                        </button>
                    </form>

                    {errorMessage ? (
                        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                            {errorMessage}
                        </div>
                    ) : null}
                </div>

                <SystemModulesTable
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
                    onPageChange={(page) => {
                        if (page < 1 || page > totalPages) return;
                        setPageNumber(page);
                    }}
                    onPageSizeChange={(size) => {
                        setPageSize(size);
                        setPageNumber(1);
                    }}
                />

                <SystemModuleModal
                    key={editingItem?.moduleId ?? "new"}
                    open={modalOpen}
                    saving={saving}
                    editingItem={editingItem}
                    onClose={handleCloseModal}
                    onSave={handleSave}
                />

                <ConfirmModal
                    open={deleteOpen}
                    title="Delete System Module"
                    message={`Are you sure you want to delete "${selectedDeleteItem?.moduleName || selectedDeleteItem?.moduleLabels || "this record"}"?`}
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