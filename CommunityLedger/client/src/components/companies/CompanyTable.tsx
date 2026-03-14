import type { CompanyDto } from "../../types/company";

type Props = {
    items: CompanyDto[];
    loading: boolean;
    onEdit: (c: CompanyDto) => void;
    onDelete: (c: CompanyDto) => void;
};

function StatusBadge({
    text,
    variant,
}: {
    text: string;
    variant: "success" | "danger";
}) {
    const styles = {
        success: "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200",
        danger: "bg-red-50 text-red-700 ring-1 ring-inset ring-red-200",
    };

    return (
        <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${styles[variant]}`}>
            {text}
        </span>
    );
}

export default function CompanyTable({ items, loading, onEdit, onDelete }: Props) {
    return (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            <div className="border-b border-slate-200 px-5 py-4">
                <div className="flex items-center justify-between">

                    <div>
                        <h3 className="text-sm font-semibold text-slate-800">
                            Company List
                        </h3>
                        <p className="mt-1 text-xs text-slate-500">
                            View and manage registered companies.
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
                                Company
                            </th>

                            <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Code
                            </th>

                            <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Contact
                            </th>

                            <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Phone
                            </th>

                            <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Status
                            </th>

                            <th className="px-5 py-3 text-center text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Actions
                            </th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100 bg-white">

                        {loading ? (
                            <tr>
                                <td colSpan={6} className="px-5 py-12 text-center">
                                    <div className="flex flex-col items-center justify-center gap-3">
                                        <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600" />
                                        <p className="text-sm font-medium text-slate-600">
                                            Loading companies...
                                        </p>
                                    </div>
                                </td>
                            </tr>

                        ) : items.length === 0 ? (

                            <tr>
                                <td colSpan={6} className="px-5 py-14 text-center">
                                    <div className="mx-auto max-w-sm">
                                        <div className="mb-3 text-base font-semibold text-slate-700">
                                            No records found
                                        </div>
                                        <p className="text-sm text-slate-500">
                                            No companies available.
                                        </p>
                                    </div>
                                </td>
                            </tr>

                        ) : (

                            items.map((x) => (
                                <tr key={x.id} className="transition-colors hover:bg-slate-50/80">

                                    <td className="px-5 py-4 align-middle">
                                        <div className="font-medium text-slate-800">
                                            {x.companyName}
                                        </div>
                                    </td>

                                    <td className="px-5 py-4 align-middle text-slate-700">
                                        {x.companyCode}
                                    </td>

                                    <td className="px-5 py-4 align-middle text-slate-700">
                                        {x.contactPerson}
                                    </td>

                                    <td className="px-5 py-4 align-middle text-slate-700">
                                        {x.phoneNumber}
                                    </td>

                                    <td className="px-5 py-4 align-middle">
                                        <StatusBadge
                                            text={x.isActive ? "Active" : "Inactive"}
                                            variant={x.isActive ? "success" : "danger"}
                                        />
                                    </td>

                                    <td className="px-5 py-4 align-middle">
                                        <div className="flex items-center justify-center gap-2">

                                            <button
                                                type="button"
                                                onClick={() => onEdit(x)}
                                                className="inline-flex items-center rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-700 transition hover:bg-amber-100"
                                            >
                                                Edit
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => onDelete(x)}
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