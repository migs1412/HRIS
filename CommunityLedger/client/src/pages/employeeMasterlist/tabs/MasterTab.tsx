import type { EmployeeDto } from "../../../types/employeesMasterlist";
import { inputBase } from "./ui";

export default function MasterTab(props: {
    value: EmployeeDto;
    onChange: React.Dispatch<React.SetStateAction<EmployeeDto>>;
    saving: boolean;
    onSave: () => void;
}) {
    const { value: form, onChange: setForm, saving, onSave } = props;

    return (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
                <label className="text-xs text-gray-600">Employee No *</label>
                <input
                    className={inputBase()}
                    value={form.employeeNo}
                    onChange={(e) => setForm((p) => ({ ...p, employeeNo: e.target.value }))}
                />
            </div>

            <div className="flex items-end gap-3">
                <label className="flex items-center gap-2 text-sm text-gray-700">
                    <input
                        type="checkbox"
                        checked={form.isActive}
                        onChange={(e) => setForm((p) => ({ ...p, isActive: e.target.checked }))}
                    />
                    Active
                </label>
            </div>

            <div>
                <label className="text-xs text-gray-600">First Name *</label>
                <input
                    className={inputBase()}
                    value={form.firstName}
                    onChange={(e) => setForm((p) => ({ ...p, firstName: e.target.value }))}
                />
            </div>

            <div>
                <label className="text-xs text-gray-600">Last Name *</label>
                <input
                    className={inputBase()}
                    value={form.lastName}
                    onChange={(e) => setForm((p) => ({ ...p, lastName: e.target.value }))}
                />
            </div>

            <div>
                <label className="text-xs text-gray-600">Middle Name</label>
                <input
                    className={inputBase()}
                    value={form.middleName ?? ""}
                    onChange={(e) => setForm((p) => ({ ...p, middleName: e.target.value || null }))}
                />
            </div>

            <div>
                <label className="text-xs text-gray-600">Suffix</label>
                <input
                    className={inputBase()}
                    value={form.suffix ?? ""}
                    onChange={(e) => setForm((p) => ({ ...p, suffix: e.target.value || null }))}
                />
            </div>

            <div>
                <label className="text-xs text-gray-600">Email</label>
                <input
                    className={inputBase()}
                    value={form.email ?? ""}
                    onChange={(e) => setForm((p) => ({ ...p, email: e.target.value || null }))}
                />
            </div>

            <div>
                <label className="text-xs text-gray-600">Mobile No</label>
                <input
                    className={inputBase()}
                    value={form.mobileNo ?? ""}
                    onChange={(e) => setForm((p) => ({ ...p, mobileNo: e.target.value || null }))}
                />
            </div>

            {/* If you want: add the lookupId + dates here too (companyLookupId, etc.) */}

            <div className="md:col-span-2 flex justify-end">
                <button
                    onClick={onSave}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                    disabled={saving}
                >
                    {saving ? "Saving..." : "Save Master"}
                </button>
            </div>
        </div>
    );
}