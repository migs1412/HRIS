import type { EmployeeCompensationDto } from "../../../types/employeesMasterlist";
import { inputBase } from "./ui";

export default function CompensationTab(props: {
    value: EmployeeCompensationDto;
    onChange: React.Dispatch<React.SetStateAction<EmployeeCompensationDto>>;
    saving: boolean;
    onSave: () => void;
}) {
    const { value: comp, onChange: setComp, saving, onSave } = props;

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                    <label className="text-xs text-gray-600">PayFrequencyLookupId</label>
                    <input
                        type="number"
                        className={inputBase()}
                        value={comp.payFrequencyLookupId ?? ""}
                        onChange={(e) => setComp((p) => ({ ...p, payFrequencyLookupId: e.target.value === "" ? null : Number(e.target.value) }))}
                    />
                </div>

                <div>
                    <label className="text-xs text-gray-600">Monthly Rate</label>
                    <input
                        className={inputBase()}
                        inputMode="decimal"
                        value={comp.monthlyRate ?? ""}
                        onChange={(e) => setComp((p) => ({ ...p, monthlyRate: e.target.value === "" ? null : Number(e.target.value) }))}
                    />
                </div>

                <div>
                    <label className="text-xs text-gray-600">Daily Rate</label>
                    <input
                        className={inputBase()}
                        inputMode="decimal"
                        value={comp.dailyRate ?? ""}
                        onChange={(e) => setComp((p) => ({ ...p, dailyRate: e.target.value === "" ? null : Number(e.target.value) }))}
                    />
                </div>

                <div>
                    <label className="text-xs text-gray-600">Hourly Rate</label>
                    <input
                        className={inputBase()}
                        inputMode="decimal"
                        value={comp.hourlyRate ?? ""}
                        onChange={(e) => setComp((p) => ({ ...p, hourlyRate: e.target.value === "" ? null : Number(e.target.value) }))}
                    />
                </div>

                <div>
                    <label className="text-xs text-gray-600">Allowances Total</label>
                    <input
                        className={inputBase()}
                        inputMode="decimal"
                        value={comp.allowancesTotal ?? ""}
                        onChange={(e) => setComp((p) => ({ ...p, allowancesTotal: e.target.value === "" ? null : Number(e.target.value) }))}
                    />
                </div>

                <div>
                    <label className="text-xs text-gray-600">Bank Name</label>
                    <input className={inputBase()} value={comp.bankName ?? ""} onChange={(e) => setComp((p) => ({ ...p, bankName: e.target.value || null }))} />
                </div>

                <div>
                    <label className="text-xs text-gray-600">Bank Account No</label>
                    <input className={inputBase()} value={comp.bankAccountNo ?? ""} onChange={(e) => setComp((p) => ({ ...p, bankAccountNo: e.target.value || null }))} />
                </div>
            </div>

            <div className="flex justify-end">
                <button
                    onClick={onSave}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                    disabled={saving}
                >
                    {saving ? "Saving..." : "Save Compensation"}
                </button>
            </div>
        </div>
    );
}