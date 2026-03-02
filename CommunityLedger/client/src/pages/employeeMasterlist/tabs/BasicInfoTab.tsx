import type { EmployeeBasicInfoDto } from "../../../types/employeesMasterlist";
import { inputBase } from "./ui";

export default function BasicInfoTab(props: {
    value: EmployeeBasicInfoDto;
    onChange: React.Dispatch<React.SetStateAction<EmployeeBasicInfoDto>>;
    saving: boolean;
    onSave: () => void;
}) {
    const { value: basic, onChange: setBasic, saving, onSave } = props;

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                    <label className="text-xs text-gray-600">Birth Date</label>
                    <input
                        type="date"
                        className={inputBase()}
                        value={(basic.birthDate ?? "").slice(0, 10)}
                        onChange={(e) => setBasic((p) => ({ ...p, birthDate: e.target.value || null }))}
                    />
                </div>

                <div>
                    <label className="text-xs text-gray-600">GenderLookupId</label>
                    <input
                        type="number"
                        className={inputBase()}
                        value={basic.genderLookupId ?? ""}
                        onChange={(e) =>
                            setBasic((p) => ({ ...p, genderLookupId: e.target.value === "" ? null : Number(e.target.value) }))
                        }
                    />
                </div>

                <div>
                    <label className="text-xs text-gray-600">CivilStatusLookupId</label>
                    <input
                        type="number"
                        className={inputBase()}
                        value={basic.civilStatusLookupId ?? ""}
                        onChange={(e) =>
                            setBasic((p) => ({ ...p, civilStatusLookupId: e.target.value === "" ? null : Number(e.target.value) }))
                        }
                    />
                </div>

                <div>
                    <label className="text-xs text-gray-600">NationalityLookupId</label>
                    <input
                        type="number"
                        className={inputBase()}
                        value={basic.nationalityLookupId ?? ""}
                        onChange={(e) =>
                            setBasic((p) => ({ ...p, nationalityLookupId: e.target.value === "" ? null : Number(e.target.value) }))
                        }
                    />
                </div>

                <div>
                    <label className="text-xs text-gray-600">Address Line 1</label>
                    <input
                        className={inputBase()}
                        value={basic.addressLine1 ?? ""}
                        onChange={(e) => setBasic((p) => ({ ...p, addressLine1: e.target.value || null }))}
                    />
                </div>

                <div>
                    <label className="text-xs text-gray-600">Address Line 2</label>
                    <input
                        className={inputBase()}
                        value={basic.addressLine2 ?? ""}
                        onChange={(e) => setBasic((p) => ({ ...p, addressLine2: e.target.value || null }))}
                    />
                </div>

                <div>
                    <label className="text-xs text-gray-600">City</label>
                    <input
                        className={inputBase()}
                        value={basic.city ?? ""}
                        onChange={(e) => setBasic((p) => ({ ...p, city: e.target.value || null }))}
                    />
                </div>

                <div>
                    <label className="text-xs text-gray-600">Province</label>
                    <input
                        className={inputBase()}
                        value={basic.province ?? ""}
                        onChange={(e) => setBasic((p) => ({ ...p, province: e.target.value || null }))}
                    />
                </div>

                <div>
                    <label className="text-xs text-gray-600">Zip Code</label>
                    <input
                        className={inputBase()}
                        value={basic.zipCode ?? ""}
                        onChange={(e) => setBasic((p) => ({ ...p, zipCode: e.target.value || null }))}
                    />
                </div>

                <div>
                    <label className="text-xs text-gray-600">Photo URL</label>
                    <input
                        className={inputBase()}
                        value={basic.photoUrl ?? ""}
                        onChange={(e) => setBasic((p) => ({ ...p, photoUrl: e.target.value || null }))}
                    />
                </div>
            </div>

            <div className="rounded-lg border border-gray-200 p-4">
                <div className="text-sm font-semibold text-gray-900">Emergency Contact</div>
                <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                        <label className="text-xs text-gray-600">Name</label>
                        <input
                            className={inputBase()}
                            value={basic.emergencyContactName ?? ""}
                            onChange={(e) => setBasic((p) => ({ ...p, emergencyContactName: e.target.value || null }))}
                        />
                    </div>
                    <div>
                        <label className="text-xs text-gray-600">Contact No</label>
                        <input
                            className={inputBase()}
                            value={basic.emergencyContactNo ?? ""}
                            onChange={(e) => setBasic((p) => ({ ...p, emergencyContactNo: e.target.value || null }))}
                        />
                    </div>
                    <div>
                        <label className="text-xs text-gray-600">RelationshipLookupId</label>
                        <input
                            type="number"
                            className={inputBase()}
                            value={basic.emergencyContactRelationshipLookupId ?? ""}
                            onChange={(e) =>
                                setBasic((p) => ({
                                    ...p,
                                    emergencyContactRelationshipLookupId: e.target.value === "" ? null : Number(e.target.value),
                                }))
                            }
                        />
                    </div>
                </div>
            </div>

            <div className="flex justify-end">
                <button
                    onClick={onSave}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                    disabled={saving}
                >
                    {saving ? "Saving..." : "Save Basic Info"}
                </button>
            </div>
        </div>
    );
}