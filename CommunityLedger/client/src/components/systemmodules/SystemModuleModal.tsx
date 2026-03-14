import { useState } from "react";
import type { SaveSystemModuleDto, SystemModuleDto } from "../../types/systemmodule";

type Props = {
    open: boolean;
    saving: boolean;
    editingItem: SystemModuleDto | null;
    onClose: () => void;
    onSave: (dto: SaveSystemModuleDto) => Promise<void>;
};

const initialForm: SaveSystemModuleDto = {
    moduleId: 0,
    moduleCode: "",
    moduleName: "",
    displayOrder: null,
    isActive: true,
    icons: "",
    hasClaim: false,
    parentIcon: "",
    moduleLabels: "",
    hasChild: false,
    forClient: false,
    forAdmin: false,
};

function buildForm(editingItem: SystemModuleDto | null): SaveSystemModuleDto {
    if (!editingItem) return initialForm;

    return {
        moduleId: editingItem.moduleId,
        moduleCode: editingItem.moduleCode ?? "",
        moduleName: editingItem.moduleName ?? "",
        displayOrder: editingItem.displayOrder ?? null,
        isActive: editingItem.isActive,
        icons: editingItem.icons ?? "",
        hasClaim: editingItem.hasClaim,
        parentIcon: editingItem.parentIcon ?? "",
        moduleLabels: editingItem.moduleLabels ?? "",
        hasChild: editingItem.hasChild,
        forClient: editingItem.forClient,
        forAdmin: editingItem.forAdmin,
    };
}

type FormErrors = {
    moduleLabels?: string;
};

export default function SystemModuleModal({
    open,
    saving,
    editingItem,
    onClose,
    onSave,
}: Props) {
    const [form, setForm] = useState<SaveSystemModuleDto>(() => buildForm(editingItem));
    const [errors, setErrors] = useState<FormErrors>({});

    if (!open) return null;

    function updateField<K extends keyof SaveSystemModuleDto>(key: K, value: SaveSystemModuleDto[K]) {
        setForm((prev) => ({
            ...prev,
            [key]: value,
        }));
    }

    function validate(): boolean {
        const nextErrors: FormErrors = {};

        if (!form.moduleLabels || !form.moduleLabels.trim()) {
            nextErrors.moduleLabels = "Module Label is required.";
        }

        setErrors(nextErrors);
        return Object.keys(nextErrors).length === 0;
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();

        if (!validate()) return;

        await onSave({
            moduleId: form.moduleId ?? 0,
            moduleCode: form.moduleCode?.trim() || null,
            moduleName: form.moduleName?.trim() || null,
            displayOrder: form.displayOrder ?? null,
            isActive: !!form.isActive,
            icons: form.icons?.trim() || null,
            hasClaim: !!form.hasClaim,
            parentIcon: form.parentIcon?.trim() || null,
            moduleLabels: form.moduleLabels.trim(),
            hasChild: !!form.hasChild,
            forClient: !!form.forClient,
            forAdmin: !!form.forAdmin,
        });
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
            <div className="w-full max-w-4xl rounded-2xl bg-white shadow-2xl">
                <div className="flex items-center justify-between border-b px-6 py-4">
                    <h2 className="text-lg font-semibold text-gray-800">
                        {form.moduleId && form.moduleId > 0 ? "Edit System Module" : "Add System Module"}
                    </h2>

                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg px-3 py-1 text-sm text-gray-500 hover:bg-gray-100"
                    >
                        ✕
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="max-h-[85vh] overflow-y-auto p-6">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <div>
                            <label className="mb-1 block text-sm font-medium text-gray-700">Module Code</label>
                            <input
                                type="text"
                                value={form.moduleCode ?? ""}
                                onChange={(e) => updateField("moduleCode", e.target.value)}
                                className="w-full rounded-xl border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
                            />
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-medium text-gray-700">Module Name</label>
                            <input
                                type="text"
                                value={form.moduleName ?? ""}
                                onChange={(e) => updateField("moduleName", e.target.value)}
                                className="w-full rounded-xl border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
                            />
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-medium text-gray-700">Display Order</label>
                            <input
                                type="number"
                                value={form.displayOrder ?? ""}
                                onChange={(e) =>
                                    updateField("displayOrder", e.target.value === "" ? null : Number(e.target.value))
                                }
                                className="w-full rounded-xl border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
                            />
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-medium text-gray-700">Module Label</label>
                            <input
                                type="text"
                                value={form.moduleLabels ?? ""}
                                onChange={(e) => updateField("moduleLabels", e.target.value)}
                                className="w-full rounded-xl border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
                            />
                            {errors.moduleLabels ? (
                                <p className="mt-1 text-xs text-red-600">{errors.moduleLabels}</p>
                            ) : null}
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-medium text-gray-700">Icons</label>
                            <input
                                type="text"
                                value={form.icons ?? ""}
                                onChange={(e) => updateField("icons", e.target.value)}
                                className="w-full rounded-xl border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
                            />
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-medium text-gray-700">Parent Icon</label>
                            <input
                                type="text"
                                value={form.parentIcon ?? ""}
                                onChange={(e) => updateField("parentIcon", e.target.value)}
                                className="w-full rounded-xl border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
                            />
                        </div>
                    </div>

                    <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3">
                        <label className="flex items-center gap-2 rounded-xl border p-3">
                            <input
                                type="checkbox"
                                checked={!!form.isActive}
                                onChange={(e) => updateField("isActive", e.target.checked)}
                            />
                            <span className="text-sm text-gray-700">Is Active</span>
                        </label>

                        <label className="flex items-center gap-2 rounded-xl border p-3">
                            <input
                                type="checkbox"
                                checked={!!form.hasClaim}
                                onChange={(e) => updateField("hasClaim", e.target.checked)}
                            />
                            <span className="text-sm text-gray-700">Has Claim</span>
                        </label>

                        <label className="flex items-center gap-2 rounded-xl border p-3">
                            <input
                                type="checkbox"
                                checked={!!form.hasChild}
                                onChange={(e) => updateField("hasChild", e.target.checked)}
                            />
                            <span className="text-sm text-gray-700">Has Child</span>
                        </label>

                        <label className="flex items-center gap-2 rounded-xl border p-3">
                            <input
                                type="checkbox"
                                checked={!!form.forClient}
                                onChange={(e) => updateField("forClient", e.target.checked)}
                            />
                            <span className="text-sm text-gray-700">For Client</span>
                        </label>

                        <label className="flex items-center gap-2 rounded-xl border p-3">
                            <input
                                type="checkbox"
                                checked={!!form.forAdmin}
                                onChange={(e) => updateField("forAdmin", e.target.checked)}
                            />
                            <span className="text-sm text-gray-700">For Admin</span>
                        </label>
                    </div>

                    <div className="mt-6 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={saving}
                            className="rounded-xl border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={saving}
                            className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70"
                        >
                            {saving ? "Saving..." : "Save"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}