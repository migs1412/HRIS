import type { LookupDto } from "../../types/lookup";

type Props = {
    items: LookupDto[];
    loading: boolean;
    lookupType?: string;
    onAdd: () => void;
    onEdit: (row: LookupDto) => void;
    onDelete: (row: LookupDto) => void;
};

export default function LookupTable({
    items,
    loading,
    lookupType,
    onAdd,
    onEdit,
    onDelete
}: Props) {

    return (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            {/* HEADER */}
            <div className="border-b border-slate-200 px-5 py-4">

                <div className="flex items-center justify-between">

                    <div>

                        <h3 className="text-sm font-semibold text-slate-800">
                            {lookupType || "Lookups"}
                        </h3>

                        <p className="mt-1 text-xs text-slate-500">
                            Manage lookup values.
                        </p>

                    </div>

                    <div className="flex items-center gap-3">

                        {!loading && items.length > 0 && (
                            <div className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                                {items.length} record{items.length > 1 ? "s" : ""}
                            </div>
                        )}

                        <button
                            type="button"
                            onClick={onAdd}
                            className="rounded-xl bg-orange-500 px-4 py-2 text-sm font-medium text-white hover:bg-orange-600"
                        >
                            + Add Lookup
                        </button>

                    </div>

                </div>

            </div>

            {/* TABLE */}
            <div className="overflow-x-auto">

                <table className="min-w-full divide-y divide-slate-200 text-sm">

                    <thead className="bg-slate-50">

                        <tr>

                            <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Name
                            </th>

                            <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Value
                            </th>

                            <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Sort
                            </th>

                            <th className="px-5 py-3 text-center text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Actions
                            </th>

                        </tr>

                    </thead>

                    <tbody className="divide-y divide-slate-100 bg-white">

                        {loading ? (

                            <tr>
                                <td colSpan={4} className="px-5 py-12 text-center">

                                    <div className="flex flex-col items-center justify-center gap-3">

                                        <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600" />

                                        <p className="text-sm font-medium text-slate-600">
                                            Loading lookups...
                                        </p>

                                    </div>

                                </td>
                            </tr>

                        ) : items.length === 0 ? (

                            <tr>
                                <td colSpan={4} className="px-5 py-14 text-center">

                                    <div className="mx-auto max-w-sm">

                                        <div className="mb-3 text-base font-semibold text-slate-700">
                                            No records found
                                        </div>

                                        <p className="text-sm text-slate-500">
                                            No lookup values available.
                                        </p>

                                    </div>

                                </td>
                            </tr>

                        ) : (

                            items.map((row) => (

                                <tr key={row.id} className="transition-colors hover:bg-slate-50/80">

                                    <td className="px-5 py-4 align-middle">

                                        <div className="font-medium text-slate-800">
                                            {row.name}
                                        </div>

                                    </td>

                                    <td className="px-5 py-4 align-middle text-slate-700">
                                        {row.value}
                                    </td>

                                    <td className="px-5 py-4 align-middle text-slate-700">
                                        {row.sort ?? "-"}
                                    </td>

                                    <td className="px-5 py-4 align-middle">

                                        <div className="flex items-center justify-center gap-2">

                                            <button
                                                type="button"
                                                onClick={() => onEdit(row)}
                                                className="inline-flex items-center rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-700 transition hover:bg-amber-100"
                                            >
                                                Edit
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => onDelete(row)}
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