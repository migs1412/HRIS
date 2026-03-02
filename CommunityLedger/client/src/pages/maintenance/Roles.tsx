// src/pages/maintenance/RolesPage.tsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { adminAccessApi } from "../../api/adminAccessApi";
import type { RoleDto } from "../../types/role";


function getErrorMessage(err: unknown) {
    if (err instanceof Error) return err.message;
    return String(err);
}

export default function RolesPage() {
    const nav = useNavigate();

    const [roles, setRoles] = useState<RoleDto[]>([]);
    const [loading, setLoading] = useState(false);
    //const [ setDeletingId] = useState<number | null>(null);

    async function load() {
        setLoading(true);
        try {
            const data = await adminAccessApi.listRoles();
            setRoles(data);
        } catch (e) {
            alert(getErrorMessage(e));
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        load();
    }, []);

    //async function onDelete(id: number) {
    //    const ok = confirm("Delete this role?");
    //    if (!ok) return;

    //    setDeletingId(id);
    //    try {
    //        await adminAccessApi.deleteRole(id);
    //        await load();
    //    } catch (e) {
    //        alert(getErrorMessage(e));
    //    } finally {
    //        setDeletingId(null);
    //    }
    //}

    return (
        <div className="p-6">
            {/* Header (same as DevelopersPage) */}
            <div className="mb-4 flex items-center justify-between">
                <h1 className="text-xl font-semibold text-gray-900">Roles</h1>

                <button
                    onClick={() => nav("/Maintenance/Roles/New")}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                >
                    + New Role
                </button>
            </div>

            {/* Optional description card (matches Developers search card look) */}
            <div className="mb-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                <div className="text-sm text-gray-700">
                    Manage roles and their permissions.
                </div>
            </div>

            {/* Table card (same as DevelopersPage) */}
            <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
                <div className="p-4">
                    {loading ? (
                        <div className="text-sm text-gray-600">Loading...</div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-gray-50 text-xs font-semibold uppercase tracking-wide text-gray-600">
                                    <tr>
                                        <th className="px-3 py-3">#</th>
                                        <th className="px-3 py-3">Name</th>
                                        <th className="px-3 py-3">Created By</th>
                                        <th className="px-3 py-3">Created Date</th>
                                        <th className="px-3 py-3">Updated By</th>
                                        <th className="px-3 py-3">Actions</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-gray-100">
                                    {roles.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan={6}
                                                className="px-3 py-10 text-center text-gray-500"
                                            >
                                                No roles found.
                                            </td>
                                        </tr>
                                    ) : (
                                        roles.map((r, idx) => (
                                            <tr key={r.id} className="hover:bg-gray-50">
                                                <td className="px-3 py-3 text-gray-700">{idx + 1}</td>

                                                <td className="px-3 py-3">
                                                    <div className="flex items-center gap-2">
                                                        <div className="leading-tight">
                                                            <div className="font-medium text-gray-900">
                                                                {r.name}
                                                            </div>
                                                            {r.description ? (
                                                                <div className="text-xs text-gray-500">
                                                                    {r.description}
                                                                </div>
                                                            ) : null}
                                                        </div>
                                                    </div>
                                                </td>

                                                {/* placeholders until backend exposes these */}
                                                <td className="px-3 py-3 text-gray-600">System Generated</td>
                                                <td className="px-3 py-3 text-gray-600">-</td>
                                                <td className="px-3 py-3 text-gray-600">System Generated</td>

                                                <td className="px-3 py-3">
                                                    <div className="flex gap-2">
                                                        <button
                                                            onClick={() => nav(`/Maintenance/Roles/${r.id}`)}
                                                            className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
                                                        >
                                                            Edit
                                                        </button>

                                                     
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}