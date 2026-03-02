// src/components/modals/DeveloperModal.tsx
import { useEffect, useMemo, useState } from "react";
import type { DeveloperDto } from "../../types/developer";
import { developersApi } from "../../api/developersApi";

type Props = {
    show: boolean;
    onClose: () => void;
    onSaved: () => void;
    initial?: DeveloperDto | null;
};

const emptyDeveloper: DeveloperDto = {
    id: 0,
    developerName: "",
    developerCode: "",
    address: "",
    phoneNumber: "",
    emailAddress: "",
    isActive: true,
    createdBy: null,
    updatedBy: null,
    createdDate: null,
    updatedDate: null,
};

function getErrorMessage(err: unknown): string {
    if (err instanceof Error) return err.message;
    if (typeof err === "string") return err;
    if (err && typeof err === "object") {
        const maybeMsg = (err as { message?: unknown }).message;
        if (typeof maybeMsg === "string") return maybeMsg;
    }
    return "Unknown error";
}

export default function DeveloperModal({ show, onClose, onSaved, initial }: Props) {
    const [form, setForm] = useState<DeveloperDto>(emptyDeveloper);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const isEdit = useMemo(() => (form.id ?? 0) > 0, [form.id]);

    // TODO: replace with auth user id
    const currentUserId = 1;

    useEffect(() => {
        if (!show) return;

        setError("");
        setSaving(false);
        setForm(initial ? { ...initial } : { ...emptyDeveloper });

        // ESC to close
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape" && !saving) onClose();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [show, initial, onClose, saving]);

    // lock scroll
    useEffect(() => {
        if (!show) return;
        const prev = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = prev;
        };
    }, [show]);

    function setField<K extends keyof DeveloperDto>(key: K, value: DeveloperDto[K]) {
        setForm((p) => ({ ...p, [key]: value }));
    }

    function validate(): string {
        if (!form.developerName?.trim()) return "Developer Name is required.";
        if (!form.developerCode?.trim()) return "Developer Code is required.";
        return "";
    }

    async function handleSave() {
        const v = validate();
        if (v) {
            setError(v);
            return;
        }

        setError("");
        setSaving(true);

        try {
            const payload: DeveloperDto = {
                ...form,
                developerName: form.developerName.trim(),
                developerCode: form.developerCode.trim(),
                phoneNumber: form.phoneNumber?.trim() || "",
                emailAddress: form.emailAddress?.trim() || "",
                address: form.address?.trim() || "",
                isActive: !!form.isActive,
                createdBy: isEdit ? form.createdBy : currentUserId,
                updatedBy: isEdit ? currentUserId : null,
            };

            await developersApi.save(payload);

            onSaved();
            onClose();
        } catch (e: unknown) {
            setError(getErrorMessage(e) || "Failed to save developer.");
        } finally {
            setSaving(false);
        }
    }

    if (!show) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="developer-modal-title"
        >
            {/* Overlay */}
            <div
                className="absolute inset-0 bg-black/40"
                onClick={() => !saving && onClose()}
            />

            {/* Modal */}
            <div className="relative w-full max-w-3xl rounded-2xl border border-gray-200 bg-white shadow-xl">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
                    <h2 id="developer-modal-title" className="text-base font-semibold text-gray-900">
                        {isEdit ? "Edit Developer" : "Create Developer"}
                    </h2>

                    <button
                        type="button"
                        className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50"
                        onClick={onClose}
                        disabled={saving}
                        aria-label="Close"
                    >
                        ✕
                    </button>
                </div>

                {/* Body */}
                <div className="px-5 py-4">
                    {error && (
                        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">
                            {error}
                        </div>
                    )}

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                        <div className="md:col-span-6">
                            <label className="mb-1 block text-sm font-medium text-gray-700">
                                Developer Name <span className="text-red-600">*</span>
                            </label>
                            <input
                                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                                value={form.developerName ?? ""}
                                onChange={(e) => setField("developerName", e.target.value)}
                                disabled={saving}
                                placeholder="e.g., Ayala Land"
                            />
                        </div>

                        <div className="md:col-span-3">
                            <label className="mb-1 block text-sm font-medium text-gray-700">
                                Developer Code <span className="text-red-600">*</span>
                            </label>
                            <input
                                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                                value={form.developerCode ?? ""}
                                onChange={(e) => setField("developerCode", e.target.value)}
                                disabled={saving}
                                placeholder="e.g., ALI"
                            />
                        </div>

                        <div className="md:col-span-3">
                            <label className="mb-1 block text-sm font-medium text-gray-700">Status</label>
                            <select
                                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                                value={(form.isActive ?? true) ? "true" : "false"}
                                onChange={(e) => setField("isActive", e.target.value === "true")}
                                disabled={saving}
                            >
                                <option value="true">Active</option>
                                <option value="false">Inactive</option>
                            </select>
                        </div>

                        <div className="md:col-span-6">
                            <label className="mb-1 block text-sm font-medium text-gray-700">Phone Number</label>
                            <input
                                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                                value={form.phoneNumber ?? ""}
                                onChange={(e) => setField("phoneNumber", e.target.value)}
                                disabled={saving}
                                placeholder="e.g., 0917xxxxxxx"
                            />
                        </div>

                        <div className="md:col-span-6">
                            <label className="mb-1 block text-sm font-medium text-gray-700">Email Address</label>
                            <input
                                type="email"
                                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                                value={form.emailAddress ?? ""}
                                onChange={(e) => setField("emailAddress", e.target.value)}
                                disabled={saving}
                                placeholder="e.g., info@developer.com"
                            />
                        </div>

                        <div className="md:col-span-12">
                            <label className="mb-1 block text-sm font-medium text-gray-700">Address</label>
                            <textarea
                                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                                value={form.address ?? ""}
                                onChange={(e) => setField("address", e.target.value)}
                                disabled={saving}
                                rows={3}
                                placeholder="Office address..."
                            />
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-end gap-2 border-t border-gray-100 px-5 py-4">
                    <button
                        type="button"
                        className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                        onClick={onClose}
                        disabled={saving}
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                        onClick={handleSave}
                        disabled={saving}
                    >
                        {saving ? "Saving..." : "Save"}
                    </button>
                </div>
            </div>
        </div>
    );
}