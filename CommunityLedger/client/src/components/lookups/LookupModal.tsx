import { useState, useEffect } from "react";
import type { LookupDto, SaveLookupDto } from "../../types/lookup";

type Props = {
    open: boolean
    saving: boolean
    lookupTypeId: number
    items: LookupDto[]
    data: LookupDto | null
    onClose: () => void
    onSave: (dto: SaveLookupDto) => Promise<void>
}

export default function LookupModal({
    open,
    saving,
    lookupTypeId,
    items,
    data,
    onClose,
    onSave
}: Props) {

    function buildInitialState(): SaveLookupDto {

        const nextValue =
            items.length > 0
                ? Math.max(...items.map(x => x.value)) + 1
                : 1;

        const nextSort =
            items.length > 0
                ? Math.max(...items.map(x => x.sort ?? 0)) + 1
                : 1;

        return {
            id: data?.id ?? 0,
            lookupTypeId,
            name: data?.name ?? "",
            value: data?.value ?? nextValue,
            sort: data?.sort ?? nextSort
        };
    }

    const [form, setForm] = useState<SaveLookupDto>(buildInitialState);

    // Reset form when modal opens or editing changes
    useEffect(() => {
        if (!open) return;
        setForm(buildInitialState());
    }, [open, data, items, lookupTypeId]);

    if (!open) return null;

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        await onSave(form);
    }

    return (

        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">

            <form
                onSubmit={handleSubmit}
                className="w-full max-w-lg rounded-2xl bg-white shadow-xl"
            >

                {/* HEADER */}
                <div className="border-b px-6 py-4">

                    <h3 className="text-lg font-semibold text-slate-800">
                        {form.id === 0 ? "Add Lookup Value" : "Edit Lookup Value"}
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                        Define the lookup value used by the system.
                    </p>

                </div>

                {/* BODY */}
                <div className="space-y-5 px-6 py-5">

                    <div>

                        <label className="mb-1 block text-xs font-medium text-slate-600">
                            Name
                        </label>

                        <input
                            value={form.name}
                            onChange={(e) =>
                                setForm({ ...form, name: e.target.value })
                            }
                            placeholder="Example: Female"
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                        />

                    </div>

                    <div>

                        <label className="mb-1 block text-xs font-medium text-slate-600">
                            Value (System Code)
                        </label>

                        <input
                            type="number"
                            value={form.value}
                            onChange={(e) =>
                                setForm({ ...form, value: Number(e.target.value) })
                            }
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                        />

                        <p className="mt-1 text-xs text-slate-400">
                            Suggested automatically based on existing values.
                        </p>

                    </div>

                    <div>

                        <label className="mb-1 block text-xs font-medium text-slate-600">
                            Sort Order (Display Order)
                        </label>

                        <input
                            type="number"
                            value={form.sort ?? 0}
                            onChange={(e) =>
                                setForm({ ...form, sort: Number(e.target.value) })
                            }
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                        />

                    </div>

                </div>

                {/* FOOTER */}
                <div className="flex justify-end gap-2 border-t px-6 py-4">

                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg border border-slate-300 px-4 py-2 text-sm hover:bg-slate-50"
                    >
                        Cancel
                    </button>

                    <button
                        disabled={saving}
                        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
                    >
                        Save
                    </button>

                </div>

            </form>

        </div>
    );
}