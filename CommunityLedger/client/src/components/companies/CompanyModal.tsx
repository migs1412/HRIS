import { useState } from "react";
import type { SaveCompanyDto } from "../../types/company";
import CompanyFormCard from "./CompanyFormCard";

type Props = {
    open: boolean;
    saving: boolean;
    loading: boolean;
    title: string;
    data: SaveCompanyDto | null;
    onClose: () => void;
    onSave: (dto: SaveCompanyDto) => Promise<void>;
};

const emptyForm: SaveCompanyDto = {
    id: 0,
    companyName: "",
    companyCode: "",
    address: "",
    phoneNumber: "",
    emailAddress: "",
    contactPerson: "",
    isActive: true
};

export default function CompanyModal({
    open,
    saving,
    loading,
    title,
    data,
    onClose,
    onSave
}: Props) {

    const [form, setForm] = useState<SaveCompanyDto>(() => data ?? emptyForm);

    if (!open) return null;

    async function submit() {
        await onSave(form);
    }

    return (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40">

            <div className="w-[520px] rounded-xl bg-white p-6 shadow-lg space-y-4">

                <h2 className="text-lg font-semibold">
                    {title}
                </h2>

                {loading ? (
                    <div className="text-sm text-gray-500">Loading...</div>
                ) : (
                    <CompanyFormCard form={form} setForm={setForm} />
                )}

                <div className="flex justify-end gap-2 pt-2">

                    <button
                        onClick={onClose}
                        disabled={saving}
                        className="rounded-lg border border-gray-300 px-3 py-1 text-sm"
                    >
                        Cancel
                    </button>

                    <button
                        onClick={submit}
                        disabled={saving || loading}
                        className="rounded-lg bg-blue-600 px-4 py-1 text-sm text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                        {saving ? "Saving..." : "Save"}
                    </button>

                </div>

            </div>

        </div>
    );
}