import { useState, useEffect } from "react";
import type { LookupTypeDto, SaveLookupTypeDto } from "../../types/lookup";

type Props = {
    open: boolean
    saving: boolean
    data: LookupTypeDto | null
    onClose: () => void
    onSave: (dto: SaveLookupTypeDto) => Promise<void>
}

export default function LookupTypeModal({
    open,
    saving,
    data,
    onClose,
    onSave
}: Props) {

    const [name, setName] = useState("");
    const [error, setError] = useState("");

    // Reset form when modal opens or editing changes
    useEffect(() => {
        if (!open) return;

        setName(data?.name ?? "");
        setError("");

    }, [open, data]);

    if (!open) return null;

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();

        setError("");

        if (!name.trim()) {
            setError("Lookup type name is required.");
            return;
        }

        try {

            await onSave({
                id: data?.id ?? 0,
                name: name.trim()
            });

        } catch (err) {

            const message =
                err instanceof Error
                    ? err.message
                    : "Lookup type already exists.";

            setError(message);
        }
    }

    return (

        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">

            <form
                onSubmit={handleSubmit}
                className="w-full max-w-md rounded-2xl bg-white p-7 shadow-xl ring-1 ring-slate-200"
            >

                <h3 className="mb-5 text-lg font-semibold text-slate-800">
                    {data ? "Edit Type" : "Add Type"}
                </h3>

                {/* ERROR MESSAGE */}
                {error && (
                    <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                        {error}
                    </div>
                )}

                <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Lookup Type Name"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

                <div className="mt-6 flex justify-end gap-3">

                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
                    >
                        Cancel
                    </button>

                    <button
                        disabled={saving}
                        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-60"
                    >
                        Save
                    </button>

                </div>

            </form>

        </div>
    );
}