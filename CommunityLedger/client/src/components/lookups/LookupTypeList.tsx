import type { LookupTypeDto } from "../../types/lookup";

type Props = {
    items: LookupTypeDto[];
    selectedId?: number;
    onSelect: (row: LookupTypeDto) => void;
    onAdd: () => void;
    onEdit: (row: LookupTypeDto) => void;
};

export default function LookupTypeList({
    items,
    selectedId,
    onSelect,
    onAdd,
    onEdit
}: Props) {

    return (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            {/* HEADER */}
            <div className="border-b border-slate-200 px-5 py-4">

                <div className="flex items-center justify-between">

                    <div>
                        <h3 className="text-sm font-semibold text-slate-800">
                            Lookup Types
                        </h3>

                        <p className="mt-1 text-xs text-slate-500">
                            Select a lookup type to manage its values.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onAdd}
                        className="rounded-xl bg-orange-500 px-4 py-2 text-sm font-medium text-white hover:bg-orange-600"
                    >
                        + Add Type
                    </button>

                </div>

            </div>

            {/* LIST */}
            <div className="divide-y divide-slate-100 bg-white">

                {items.length === 0 ? (

                    <div className="px-5 py-14 text-center">

                        <div className="mb-3 text-base font-semibold text-slate-700">
                            No records found
                        </div>

                        <p className="text-sm text-slate-500">
                            No lookup types available.
                        </p>

                    </div>

                ) : (

                    items.map((row) => {

                        const selected = selectedId === row.id;

                        return (

                            <div
                                key={row.id}
                                onClick={() => onSelect(row)}
                                className={`flex w-full items-center justify-between px-5 py-4 text-left text-sm transition-colors cursor-pointer
                                ${selected
                                        ? "bg-blue-50 text-blue-700 font-semibold"
                                        : "text-slate-700 hover:bg-slate-50/80"
                                    }`}
                            >

                                <span>{row.name}</span>

                                <div className="flex items-center gap-3">

                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onEdit(row);
                                        }}
                                        className="inline-flex items-center rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-700 transition hover:bg-amber-100"
                                    >
                                        Edit
                                    </button>

                                    <span
                                        className={`text-lg ${selected
                                                ? "text-blue-600"
                                                : "text-slate-400"
                                            }`}
                                    >
                                        →
                                    </span>

                                </div>

                            </div>

                        );

                    })

                )}

            </div>

        </div>
    );
}