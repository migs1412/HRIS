import { useEffect, useMemo, useState } from "react";
import type { SiteDto } from "../../types/sites";
import { sitesApi } from "../../api/sitesApi";

type Props = {
    show: boolean;
    onClose: () => void;
    onSaved: () => void;
    initial?: SiteDto | null;
};

const emptySite: SiteDto = {
    id: 0,
    developerId: null,
    siteName: "",
    siteCode: "",
    isActive: true,
};

function getErrorMessage(err: unknown): string {
    if (err instanceof Error) return err.message;
    if (typeof err === "string") return err;
    return "Unknown error";
}

export default function SiteModal({ show, onClose, onSaved, initial }: Props) {
    const [form, setForm] = useState<SiteDto>(emptySite);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string>("");

    // ✅ developer lookup list for modal
    const [developers, setDevelopers] = useState<{ id: number; name: string }[]>(
        []
    );

    const isEdit = useMemo(() => (form.id ?? 0) > 0, [form.id]);

    useEffect(() => {
        if (!show) return;

        setError("");
        setSaving(false);

        const nextForm = initial ? { ...initial } : { ...emptySite };
        setForm(nextForm);

        // ✅ Load developers lookup for dropdown
        sitesApi
            .developerLookup()
            .then((list) => {
                setDevelopers(list);

                // ✅ Optional: auto-select first developer on CREATE only
                if (!initial && (nextForm.developerId == null || nextForm.developerId === 0)) {
                    if (list.length > 0) {
                        setForm((p) => ({ ...p, developerId: list[0].id }));
                    }
                }
            })
            .catch(() => setDevelopers([]));

        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [show, initial, onClose]);

    useEffect(() => {
        if (!show) return;
        const prev = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = prev;
        };
    }, [show]);

    function setField<K extends keyof SiteDto>(key: K, value: SiteDto[K]) {
        setForm((p) => ({ ...p, [key]: value }));
    }

    async function handleSave() {
        setError("");

        if (!form.developerId || form.developerId <= 0) {
            setError("Developer is required.");
            return;
        }

        if (!form.siteName?.trim()) {
            setError("Site Name is required.");
            return;
        }

        try {
            setSaving(true);

            await sitesApi.save({
                ...form,
                siteName: form.siteName.trim(),
                siteCode: form.siteCode?.trim() || null,
            });

            onSaved();
            onClose();
        } catch (e: unknown) {
            setError(getErrorMessage(e) || "Failed to save site.");
        } finally {
            setSaving(false);
        }
    }

    if (!show) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
                className="absolute inset-0 bg-black/40"
                onClick={() => !saving && onClose()}
            />

            <div className="relative w-full max-w-2xl rounded-2xl border border-gray-200 bg-white shadow-xl">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
                    <h2 className="text-base font-semibold text-gray-900">
                        {isEdit ? "Edit Site" : "Create Site"}
                    </h2>

                    <button
                        type="button"
                        className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50"
                        onClick={onClose}
                        disabled={saving}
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
                        {/* Developer Dropdown */}
                        <div className="md:col-span-12">
                            <label className="mb-1 block text-sm font-medium text-gray-700">
                                Developer
                            </label>
                            <select
                                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                                value={form.developerId ?? ""}
                                onChange={(e) =>
                                    setField("developerId", Number(e.target.value) || null)
                                }
                                disabled={saving}
                            >
                                <option value="">Select Developer</option>
                                {developers.map((d) => (
                                    <option key={d.id} value={d.id}>
                                        {d.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Site Name */}
                        <div className="md:col-span-8">
                            <label className="mb-1 block text-sm font-medium text-gray-700">
                                Site Name
                            </label>
                            <input
                                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                                value={form.siteName}
                                onChange={(e) => setField("siteName", e.target.value)}
                                disabled={saving}
                            />
                        </div>

                        {/* Site Code */}
                        <div className="md:col-span-4">
                            <label className="mb-1 block text-sm font-medium text-gray-700">
                                Site Code
                            </label>
                            <input
                                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                                value={form.siteCode ?? ""}
                                onChange={(e) => setField("siteCode", e.target.value)}
                                disabled={saving}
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
                        Close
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