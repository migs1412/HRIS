import type { PositionDto } from "../../types/position";

type Props = {
    items: PositionDto[];
    loading: boolean;
    onEdit: (row: PositionDto) => void;
    onDelete: (row: PositionDto) => void;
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

export default function PositionTable({
    items,
    loading,
    onEdit,
    onDelete
}: Props) {

    return (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            <div className="border-b border-slate-200 px-5 py-4">
                <h3 className="text-sm font-semibold text-slate-800">
                    Position List
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                    View and manage positions.
                </p>
            </div>

            <div className="overflow-x-auto">

                <table className="min-w-full divide-y divide-slate-200 text-sm">

                    <thead className="bg-slate-50">
                        <tr>

                            <th className="px-5 py-3 text-left text-xs font-semibold uppercase text-slate-500">
                                Position
                            </th>

                            <th className="px-5 py-3 text-left text-xs font-semibold uppercase text-slate-500">
                                Code
                            </th>

                            <th className="px-5 py-3 text-left text-xs font-semibold uppercase text-slate-500">
                                Description
                            </th>

                            <th className="px-5 py-3 text-left text-xs font-semibold uppercase text-slate-500">
                                Status
                            </th>

                            <th className="px-5 py-3 text-center text-xs font-semibold uppercase text-slate-500">
                                Actions
                            </th>

                        </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100 bg-white">

                        {loading ? (

                            <tr>
                                <td colSpan={5} className="px-5 py-12 text-center">
                                    Loading positions...
                                </td>
                            </tr>

                        ) : items.length === 0 ? (

                            <tr>
                                <td colSpan={5} className="px-5 py-14 text-center">
                                    No positions found
                                </td>
                            </tr>

                        ) : (

                            items.map((row) => (
                                <tr key={row.id} className="hover:bg-slate-50">

                                    <td className="px-5 py-4 font-medium text-slate-800">
                                        {row.positionName}
                                    </td>

                                    <td className="px-5 py-4 text-slate-700">
                                        {row.positionCode || "-"}
                                    </td>

                                    <td className="px-5 py-4 text-slate-700">
                                        {row.description || "-"}
                                    </td>

                                    <td className="px-5 py-4">
                                        <StatusBadge
                                            text={row.isActive ? "Active" : "Inactive"}
                                            variant={row.isActive ? "success" : "danger"}
                                        />
                                    </td>

                                    <td className="px-5 py-4 text-center">

                                        <button
                                            onClick={() => onEdit(row)}
                                            className="mr-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 hover:bg-amber-100"
                                        >
                                            Edit
                                        </button>

                                        <button
                                            onClick={() => onDelete(row)}
                                            className="rounded-lg border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-100"
                                        >
                                            Delete
                                        </button>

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