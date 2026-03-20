import {  useState } from "react";
import type { PositionDto, SavePositionDto } from "../../types/position";

type Props = {
    open: boolean;
    saving: boolean;
    title: string;
    data: PositionDto | null;
    onClose: () => void;
    onSave: (dto: SavePositionDto) => Promise<void>;
};

const emptyForm: SavePositionDto = {
    id: undefined,
    positionName: "",
    positionCode: "",
    description: "",
    isActive: true
};

export default function PositionModal({
    open,
    saving,
    title,
    data,
    onClose,
    onSave
}: Props) {
    const [form, setForm] = useState<SavePositionDto>(() =>
        data
            ? {
                id: data.id,
                positionName: data.positionName,
                positionCode: data.positionCode ?? "",
                description: data.description ?? "",
                isActive: data.isActive
            }
            : emptyForm
    );

    async function handleSave() {

        if (!form.positionName.trim()) {
            alert("Position name is required.");
            return;
        }

        await onSave(form);

    }

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">

            <div className="w-full max-w-lg rounded-xl bg-white shadow-lg">

                <div className="border-b px-6 py-4">
                    <h3 className="text-lg font-semibold">{title}</h3>
                </div>

                <div className="space-y-4 px-6 py-5">

                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                            Position Name
                        </label>

                        <input
                            value={form.positionName}
                            onChange={(e) =>
                                setForm({ ...form, positionName: e.target.value })
                            }
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                        />
                    </div>

                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                            Position Code
                        </label>

                        <input
                            value={form.positionCode ?? ""}
                            onChange={(e) =>
                                setForm({ ...form, positionCode: e.target.value })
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