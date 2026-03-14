import type { SystemModuleDto } from "../../types/systemmodule";

type Props = {
    items: SystemModuleDto[];
    loading: boolean;
    onEdit: (item: SystemModuleDto) => void;
    onDelete: (item: SystemModuleDto) => void;
};

function StatusBadge({
    text,
    variant,
}: {
    text: string;
    variant: "success" | "danger" | "neutral" | "blue";
}) {
    const styles = {
        success: "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200",
        danger: "bg-red-50 text-red-700 ring-1 ring-inset ring-red-200",
        neutral: "bg-slate-50 text-slate-700 ring-1 ring-inset ring-slate-200",
        blue: "bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-200",
    };

    return (
        <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${styles[variant]}`}>
            {text}
        </span>
    );
}

export default function SystemModulesTable({ items, loading, onEdit, onDelete }: Props) {
    return (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 px-5 py-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h3 className="text-sm font-semibold text-slate-800">System Modules List</h3>
                        <p className="mt-1 text-xs text-slate-500">
                            View, update, and manage system navigation modules.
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
                            <th className="whitespace-nowrap px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Parent
                            </th>
                            <th className="whitespace-nowrap px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Action
                            </th>
                            <th className="whitespace-nowrap px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Nav Label
                            </th>
                            <th className="whitespace-nowrap px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Order
                            </th>
                            <th className="whitespace-nowrap px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Status
                            </th>
                            <th className="whitespace-nowrap px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Client
                            </th>
                            <th className="whitespace-nowrap px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Admin
                            </th>
                            <th className="whitespace-nowrap px-5 py-3 text-center text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Actions
                            </th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100 bg-white">
                        {loading ? (
                            <tr>
                                <td colSpan={8} className="px-5 py-12 text-center">
                                    <div className="flex flex-col items-center justify-center gap-3">
                                        <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600" />
                                        <p className="text-sm font-medium text-slate-600">Loading system modules...</p>
                                    </div>
                                </td>
                            </tr>
                        ) : items.length === 0 ? (
                            <tr>
                                <td colSpan={8} className="px-5 py-14 text-center">
                                    <div className="mx-auto max-w-sm">
                                        <div className="mb-3 text-base font-semibold text-slate-700">No records found</div>
                                        <p className="text-sm text-slate-500">
                                            No system modules matched your current search or filter.
                                        </p>
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            items.map((item) => (
                                <tr key={item.moduleId} className="transition-colors hover:bg-slate-50/80">
                                    <td className="px-5 py-4 align-middle">
                                        <div className="font-medium text-slate-700">{item.moduleCode || "-"}</div>
                                    </td>

                                    <td className="px-5 py-4 align-middle">
                                        <div className="max-w-[220px] truncate font-medium text-slate-800">
                                            {item.moduleName || "-"}
                                        </div>
                                    </td>

                                    <td className="px-5 py-4 align-middle">
                                        <div className="max-w-[240px] truncate text-slate-700">{item.moduleLabels}</div>
                                    </td>

                                    <td className="px-5 py-4 align-middle">
                                        <span className="inline-flex min-w-[2.25rem] justify-center rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                                            {item.displayOrder ?? "-"}
                                        </span>
                                    </td>

                                    <td className="px-5 py-4 align-middle">
                                        <StatusBadge
                                            text={item.isActive ? "Active" : "Inactive"}
                                            variant={item.isActive ? "success" : "danger"}
                                        />
                                    </td>

                                    <td className="px-5 py-4 align-middle">
                                        <StatusBadge
                                            text={item.forClient ? "Enabled" : "Disabled"}
                                            variant={item.forClient ? "blue" : "neutral"}
                                        />
                                    </td>

                                    <td className="px-5 py-4 align-middle">
                                        <StatusBadge
                                            text={item.forAdmin ? "Enabled" : "Disabled"}
                                            variant={item.forAdmin ? "blue" : "neutral"}
                                        />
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