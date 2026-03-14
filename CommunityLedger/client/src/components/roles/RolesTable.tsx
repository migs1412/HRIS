import type { RoleListDto } from "../../types/role";

type Props = {
    items: RoleListDto[];
    loading: boolean;
    onEdit: (item: RoleListDto) => void;
    onDelete: (item: RoleListDto) => void;
};

export default function RolesTable({ items, loading, onEdit, onDelete }: Props) {
    return (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            <div className="border-b border-slate-200 px-5 py-4">
                <div className="flex items-center justify-between">

                    <div>
                        <h3 className="text-sm font-semibold text-slate-800">
                            Roles List
                        </h3>
                        <p className="mt-1 text-xs text-slate-500">
                            Manage identity roles and their claims.
                        </p>
                    </div>

                    {!loading && items.length > 0 ? (
                        <div className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                            {items.length} record{items.length > 1 ? "s" : ""}
                        </div>
                    ) : null}

                </div>
            </div>

            <div className="overflow-x-auto">

                <table className="min-w-full divide-y divide-slate-200 text-sm">

                    <thead className="bg-slate-50">
                        <tr>

                            <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Role Name
                            </th>

                            <th className="px-5 py-3 text-center text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Actions
                            </th>

                        </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100 bg-white">

                        {loading ? (

                            <tr>
                                <td colSpan={2} className="px-5 py-12 text-center">
                                    <div className="flex flex-col items-center justify-center gap-3">
                                        <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600" />
                                        <p className="text-sm font-medium text-slate-600">
                                            Loading roles...
                                        </p>
                                    </div>
                                </td>
                            </tr>

                        ) : items.length === 0 ? (

                            <tr>
                                <td colSpan={2} className="px-5 py-14 text-center">
                                    <div className="mx-auto max-w-sm">
                                        <div className="mb-3 text-base font-semibold text-slate-700">
                                            No roles found
                                        </div>
                                        <p className="text-sm text-slate-500">
                                            No identity roles are currently available.
                                        </p>
                                    </div>
                                </td>
                            </tr>

                        ) : (

                            items.map((item) => (
                                <tr key={item.roleId} className="transition-colors hover:bg-slate-50/80">

                                    <td className="px-5 py-4 align-middle">
                                        <div className="font-medium text-slate-800">
                                            {item.name}
                                        </div>
                                    </td>

                                    <td className="px-5 py-4 align-middle">
                                        <div className="flex items-center justify-center gap-2">

                                            <button
                                                type="button"
                                                onClick={() => onEdit(item)}
                                                className="inline-flex items-center rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-700 transition hover:bg-amber-100"
                                            >
                                                Edit
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => onDelete(item)}
                                                className="inline-flex items-center rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100"
                                            >
                                                Delete
                                            </button>

                                        </div>
                                    </td>

                                </tr>
                            ))

                        )}

                    </tbody>

                </table>

            </div>

        </div>
    );
}