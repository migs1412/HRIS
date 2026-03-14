import { useEffect, useState } from "react";
import ConfirmModal from "../../components/common/Confirm";
import Pagination from "../../components/common/Pagination";
import RoleModal from "../../components/roles/RoleModal";
import RolesTable from "../../components/roles/RolesTable";
import { rolesApi } from "../../api/rolesApi";
import type { RoleClaimPermissionDto, RoleDto, RoleListDto, SaveRoleDto } from "../../types/role";

export default function RolesPage() {
    const [items, setItems] = useState<RoleListDto[]>([]);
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
    const [modalLoading, setModalLoading] = useState(false);
    const [modalTitle, setModalTitle] = useState("Add Role");

    const [editingRole, setEditingRole] = useState<RoleDto | null>(null);
    const [template, setTemplate] = useState<RoleClaimPermissionDto[]>([]);

    const [deleteOpen, setDeleteOpen] = useState(false);
    const [selectedDeleteItem, setSelectedDeleteItem] = useState<RoleListDto | null>(null);

    const [errorMessage, setErrorMessage] = useState("");

    async function loadData() {
        try {
            setLoading(true);
            setErrorMessage("");

            const res = await rolesApi.listPaged(pageNumber, pageSize, search);
            setItems(res.items ?? []);
            setTotalPages(res.totalPages ?? 0);
            setTotalRecords(res.totalCount ?? 0);
        } catch (error) {
            const message = error instanceof Error ? error.message : "Failed to load roles.";
            setErrorMessage(message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadData();
    }, [pageNumber, pageSize, search]);

    async function handleAdd() {
        try {
            setModalTitle("Add Role");
            setModalLoading(true);
            setEditingRole(null);
            setTemplate([]);
            setModalOpen(true);

            const modules = await rolesApi.getModulesTemplate();
            setTemplate(modules);
        } catch (error) {
            const message = error instanceof Error ? error.message : "Failed to load modules template.";
            setErrorMessage(message);
            setModalOpen(false);
        } finally {
            setModalLoading(false);
        }
    }

    async function handleEdit(item: RoleListDto) {
        try {
            setModalTitle("Edit Role");
            setModalLoading(true);
            setEditingRole(null);
            setTemplate([]);
            setModalOpen(true);

            const data = await rolesApi.getById(item.roleId);
            setEditingRole(data);
        } catch (error) {
            const message = error instanceof Error ? error.message : "Failed to load role.";
            setErrorMessage(message);
            setModalOpen(false);
        } finally {
            setModalLoading(false);
        }
    }

    function handleAskDelete(item: RoleListDto) {
        setSelectedDeleteItem(item);
        setDeleteOpen(true);
    }

    async function handleSave(dto: SaveRoleDto) {
        try {
            setSaving(true);
            setErrorMessage("");

            await rolesApi.save(dto);

            setModalOpen(false);
            setEditingRole(null);
            setTemplate([]);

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

            await rolesApi.remove(selectedDeleteItem.roleId);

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
        setEditingRole(null);
        setTemplate([]);
    }

    return (
        <div className="min-h-screen bg-slate-100 p-4 md:p-6">
            <div className="mx-auto max-w-7xl">
                <div className="mb-6 rounded-2xl bg-white p-5 shadow-sm">
                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                        <div>
                            <h2 className="text-xl font-bold text-slate-800">Roles</h2>
                            <p className="mt-1 text-sm text-slate-500">Manage roles and role claims.</p>
                        </div>

                        <button
                            type="button"
                            onClick={handleAdd}
                            className="rounded-xl bg-orange-500 px-4 py-2 text-sm font-medium text-white hover:bg-orange-600"
                        >
                            + Add Role
                        </button>
                    </div>

                    <form onSubmit={handleSearchSubmit} className="mt-4 flex flex-col gap-3 md:flex-row">
                        <div className="relative w-full">
                            <input
                                type="text"
                                value={searchText}
                                onChange={(e) => setSearchText(e.target.value)}
                                placeholder="Search by role name..."
                                className="w-full rounded-xl border border-slate-300 px-4 py-2 pr-10 outline-none focus:border-blue-500"
                            />

                            {searchText && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearchText("");
                                        setSearch("");
                                        setPageNumber(1);
                                    }}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-600"
                                >
                                    ✕
                                </button>
                            )}
                        </div>

                        <button
                            type="submit"
                            className="rounded-xl bg-slate-800 px-4 py-2 text-sm font-medium text-white hover:bg-slate-900"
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

                <RolesTable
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

                <RoleModal
                    key={editingRole?.roleId ?? "new"}
                    open={modalOpen}
                    saving={saving}
                    loading={modalLoading}
                    title={modalTitle}
                    data={editingRole}
                    template={template}
                    onClose={handleCloseModal}
                    onSave={handleSave}
                />

                <ConfirmModal
                    open={deleteOpen}
                    title="Delete Role"
                    message={`Are you sure you want to delete "${selectedDeleteItem?.name || "this role"}"?`}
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