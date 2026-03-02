import type { EmployeeGovernmentInfoDto } from "../../../types/employeesMasterlist";
import { inputBase } from "./ui";

export default function GovernmentTab(props: {
    value: EmployeeGovernmentInfoDto;
    onChange: React.Dispatch<React.SetStateAction<EmployeeGovernmentInfoDto>>;
    saving: boolean;
    onSave: () => void;
}) {
    const { value: gov, onChange: setGov, saving, onSave } = props;

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                    <label className="text-xs text-gray-600">SSS No</label>
                    <input className={inputBase()} value={gov.sssNo ?? ""} onChange={(e) => setGov((p) => ({ ...p, sssNo: e.target.value || null }))} />
                </div>

                <div>
                    <label className="text-xs text-gray-600">PhilHealth No</label>
                    <input className={inputBase()} value={gov.philHealthNo ?? ""} onChange={(e) => setGov((p) => ({ ...p, philHealthNo: e.target.value || null }))} />
                </div>

                <div>
                    <label className="text-xs text-gray-600">Pag-IBIG No</label>
                    <input className={inputBase()} value={gov.pagIbigNo ?? ""} onChange={(e) => setGov((p) => ({ ...p, pagIbigNo: e.target.value || null }))} />
                </div>

                <div>
                    <label className="text-xs text-gray-600">TIN</label>
                    <input className={inputBase()} value={gov.tin ?? ""} onChange={(e) => setGov((p) => ({ ...p, tin: e.target.value || null }))} />
                </div>

                <div>
                    <label className="text-xs text-gray-600">RDO Code</label>
                    <input className={inputBase()} value={gov.rdoCode ?? ""} onChange={(e) => setGov((p) => ({ ...p, rdoCode: e.target.value || null }))} />
                </div>

                <div>
                    <label className="text-xs text-gray-600">TaxStatusLookupId</label>
                    <input
                        type="number"
                        className={inputBase()}
                        value={gov.taxStatusLookupId ?? ""}
                        onChange={(e) => setGov((p) => ({ ...p, taxStatusLookupId: e.target.value === "" ? null : Number(e.target.value) }))}
                    />
                </div>
            </div>

            <div className="flex justify-end">
                <button
                    onClick={onSave}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                    disabled={saving}
                >
                    {saving ? "Saving..." : "Save Government Info"}
                </button>
            </div>
        </div>
    );
}