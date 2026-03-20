import { useEffect, useState } from "react";
import { departmentsApi } from "../../api/departmentApi";
import type { DepartmentDto, SaveDepartmentDto } from "../../types/departmentDto";

type Props = {
    open: boolean;
    saving: boolean;
    title: string;
    data: DepartmentDto | null;
    onClose: () => void;
    onSave: (dto: SaveDepartmentDto) => Promise<void>;
};

const emptyForm: SaveDepartmentDto = {
    id: undefined,
    departmentName: "",
    departmentCode: "",
    description: "",
    headEmployeeId: null,
    isActive: true
};

export default function DepartmentModal({
    open,
    saving,
    title,
    data,
    onClose,
    onSave
}: Props) {

    const [form, setForm] = useState<SaveDepartmentDto>(emptyForm);
    const [users, setUsers] = useState<{ id: number; fullName: string }[]>([]);
    const [loadingUsers, setLoadingUsers] = useState(false);
    const [userSearch, setUserSearch] = useState("");
    const [dropdownOpen, setDropdownOpen] = useState(false);

    const filteredUsers = users.filter(u =>
        u.fullName.toLowerCase().includes(userSearch.toLowerCase())
    );
    useEffect(() => {

        if (!open) return;

        setForm(
            data
                ? {
                    id: data.id,
                    departmentName: data.departmentName,
                    departmentCode: data.departmentCode ?? "",
                    description: data.description ?? "",
                    headEmployeeId: data.headEmployeeId ?? null,
                    isActive: data.isActive
                }
                : emptyForm
        );

        loadUsers();

    }, [open, data]);

    async function loadUsers() {
        try {

            setLoadingUsers(true);

            const list = await departmentsApi.usersDropdown();
            setUsers(list);

        } catch (err) {

            console.error("Failed to load users:", err);

        } finally {

            setLoadingUsers(false);

        }
    }

    async function handleSave() {

        if (!form.departmentName.trim()) {
            alert("Department name is required.");
            return;
        }

        await onSave(form);

    }

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">

            <div className="w-full max-w-lg rounded-xl bg-white shadow-lg">

                {/* Header */}
                <div className="border-b px-6 py-4">
                    <h3 className="text-lg font-semibold">
                        {title}
                    </h3>
                </div>

                {/* Body */}
                <div className="space-y-4 px-6 py-5">

                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                            Department Name
                        </label>

                        <input
                            value={form.departmentName}
                            onChange={(e) =>
                                setForm({ ...form, departmentName: e.target.value })
                            }
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                        />
                    </div>

                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                            Department Code
                        </label>

                        <input
                            value={form.departmentCode ?? ""}
                            onChange={(e) =>
                                setForm({ ...form, departmentCode: e.target.value })
                            }
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                        />
                    </div>

                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                            Description
                        </label>

                        <textarea
                            value={form.description ?? ""}
                            onChange={(e) =>
                                setForm({ ...form, description: e.target.value })
                            }
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                        />
                    </div>

                    <div className="relative">
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                            Department Head
                        </label>

                        <input
                            value={
                                form.headEmployeeId
                                    ? users.find(x => x.id === form.headEmployeeId)?.fullName ?? ""
                                    : userSearch
                            }
                            onChange={(e) => {
                                setUserSearch(e.target.value);
                                setDropdownOpen(true);
                            }}
                            onFocus={() => setDropdownOpen(true)}
                            placeholder="Search employee..."
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                        />

                        {dropdownOpen && (
                            <div className="absolute z-50 mt-1 max-h-56 w-full overflow-auto rounded-lg border bg-white shadow">

                                {loadingUsers && (
                                    <div className="px-3 py-2 text-sm text-gray-500">
                                        Loading users...
                                    </div>
                                )}

                                {!loadingUsers && filteredUsers.length === 0 && (
                                    <div className="px-3 py-2 text-sm text-gray-500">
                                        No users found
                                    </div>
                                )}

                                {filteredUsers.map(user => (
                                    <div
                                        key={user.id}
                                        onClick={() => {
                                            setForm({
                                                ...form,
                                                headEmployeeId: user.id
                                            });
                                            setUserSearch("");
                                            setDropdownOpen(false);
                                        }}
                                        className="cursor-pointer px-3 py-2 text-sm hover:bg-blue-50"
                                    >
                                        {user.fullName}
                                    </div>
                                ))}

                            </div>
                        )}
                    </div>

                    <div className="flex items-center gap-2">

                        <input
                            type="checkbox"
                            checked={form.isActive}
                            onChange={(e) =>
                                setForm({ ...form, isActive: e.target.checked })
                            }
                        />

                        <label className="text-sm text-gray-700">
                            Active
                        </label>

                    </div>

                </div>

                {/* Footer */}
                <div className="flex justify-end gap-2 border-t px-6 py-4">

                    <button
                        onClick={onClose}
                        disabled={saving}
                        className="rounded-lg border px-4 py-2 text-sm hover:bg-gray-100 disabled:opacity-50"
                    >
                        Cancel
                    </button>

                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                        {saving ? "Saving..." : "Save"}
                    </button>

                </div>

            </div>

        </div>
    );
}