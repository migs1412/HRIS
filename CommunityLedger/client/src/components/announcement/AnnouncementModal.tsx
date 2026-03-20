import { useEffect, useState } from "react";
import type { AnnouncementDto, SaveAnnouncementDto } from "../../types/announcement";

type Props = {
    open: boolean;
    saving: boolean;
    title: string;
    data: AnnouncementDto | null;
    onClose: () => void;
    onSave: (dto: SaveAnnouncementDto) => Promise<void>;
};

const emptyForm: SaveAnnouncementDto = {
    id: undefined,
    title: "",
    message: "",
    isPinned: false,
    publishDate: new Date().toISOString(),
    expiryDate: null,
    isActive: true
};

export default function AnnouncementModal({
    open,
    saving,
    title,
    data,
    onClose,
    onSave
}: Props) {

    const [form, setForm] = useState<SaveAnnouncementDto>(emptyForm);

    useEffect(() => {

        if (!open) return;

        setForm(
            data
                ? {
                    id: data.id,
                    title: data.title,
                    message: data.message,
                    isPinned: data.isPinned,
                    publishDate: data.publishDate,
                    expiryDate: data.expiryDate ?? null,
                    isActive: data.isActive
                }
                : emptyForm
        );

    }, [open, data]);

    async function handleSave() {

        if (!form.title.trim()) {
            alert("Title is required.");
            return;
        }

        await onSave(form);

    }

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">

            <div className="w-full max-w-lg rounded-xl bg-white shadow-lg">

                {/* Header */}
                <div className="border-b px-6 py-4">
                    <h3 className="text-lg font-semibold">
                        {title}
                    </h3>
                </div>

                {/* Body */}
                <div className="space-y-4 px-6 py-5">

                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                            Title
                        </label>

                        <input
                            value={form.title}
                            onChange={(e) =>
                                setForm({ ...form, title: e.target.value })
                            }
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                        />
                    </div>

                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                            Message
                        </label>

                        <textarea
                            rows={4}
                            value={form.message}
                            onChange={(e) =>
                                setForm({ ...form, message: e.target.value })
                            }
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                            Expiry Date
                        </label>

                        <input
                            type="date"
                            value={
                                form.expiryDate
                                    ? new Date(form.expiryDate).toISOString().split("T")[0]
                                    : ""
                            }
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    expiryDate: e.target.value
                                        ? new Date(e.target.value).toISOString()
                                        : null
                                })
                            }
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                        />
                    </div>
                    <div className="flex items-center gap-2">

                        <input
                            type="checkbox"
                            checked={form.isPinned}
                            onChange={(e) =>
                                setForm({ ...form, isPinned: e.target.checked })
                            }
                        />

                        <label className="text-sm text-gray-700">
                            Pin Announcement
                        </label>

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

                {/* Footer */}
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