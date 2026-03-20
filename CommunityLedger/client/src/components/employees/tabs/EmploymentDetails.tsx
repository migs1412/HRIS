import { useEffect, useState } from "react";
import { employeesApi } from "../../../api/employeesApi";
import type { EmploymentDetailsDto } from "../../../types/employee";

type DropdownItem = {
    id: number;
    name: string;
};

type Props = {
    employeeId?: number;
    data: EmploymentDetailsDto;
    departmentId?: number | null; // Add departmentId to get the supervisor
    onChange: (val: EmploymentDetailsDto) => void;
};

export default function EmploymentDetails({
    employeeId,
    data,
    departmentId,
    onChange
}: Props) {

    const [local, setLocal] = useState<EmploymentDetailsDto>(data);
    const [employmentStatuses, setEmploymentStatuses] = useState<DropdownItem[]>([]);
    const [userTypes, setUserTypes] = useState<DropdownItem[]>([]);
    const [supervisor, setSupervisor] = useState<string>("");
    const [isLoadingSupervisor, setIsLoadingSupervisor] = useState(false);

    // Format date for input field (YYYY-MM-DD)
    const formatDateForInput = (date: string | null | undefined): string => {
        if (!date) return "";

        if (typeof date === 'string' && /^\d{4}-\d{2}-\d{2}/.test(date)) {
            return date.substring(0, 10);
        }

        try {
            const parsedDate = new Date(date);
            if (!isNaN(parsedDate.getTime())) {
                return parsedDate.toISOString().split('T')[0];
            }
        } catch (e) {
            console.error("Date parsing error:", e);
        }

        return "";
    };

    // Sync parent data with proper date formatting
    useEffect(() => {
        setLocal({
            ...data,
            hireDate: formatDateForInput(data.hireDate),
            regularizationDate: formatDateForInput(data.regularizationDate)
        });
    }, [data]);

    // Load dropdowns
    useEffect(() => {
        const load = async () => {
            try {
                const status = await employeesApi.getLookups("Employment Type");
                const roles = await employeesApi.getRoles();
                setEmploymentStatuses(status || []);
                setUserTypes(roles || []);
            } catch (error) {
                console.error("Failed to load dropdowns:", error);
            }
        };
        load();
    }, []);

    // Load supervisor based on department
    useEffect(() => {
        const loadSupervisor = async () => {
            if (!departmentId) {
                setSupervisor("");
                return;
            }

            setIsLoadingSupervisor(true);
            try {
                const deptSupervisor = await employeesApi.getDepartmentSupervisor(departmentId);
                setSupervisor(deptSupervisor || "No supervisor assigned");
            } catch (error) {
                console.error("Failed to load supervisor:", error);
                setSupervisor("Unavailable");
            } finally {
                setIsLoadingSupervisor(false);
            }
        };

        loadSupervisor();
    }, [departmentId]);

    const handleChange = (field: keyof EmploymentDetailsDto, value: any) => {
        const updated = {
            ...local,
            [field]: value,
            employeeInformationId: employeeId
        };
        setLocal(updated);
        onChange(updated);
    };

    // Shared input classes
    const inputClasses = "w-full px-4 py-2.5 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition disabled:bg-gray-50 disabled:text-gray-400";
    const selectClasses = "w-full px-4 py-2.5 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition bg-white disabled:bg-gray-50 disabled:text-gray-400";
    const readonlyClasses = "w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl bg-gray-50 text-gray-700 cursor-not-allowed";

    return (
        <div className="space-y-6">
            {/* Employment Details Section */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 bg-gradient-to-r from-gray-50 to-white border-b border-gray-200">
                    <div>
                        <h3 className="text-lg font-semibold text-gray-900">Employment Details</h3>
                        <p className="text-sm text-gray-500 mt-0.5">Configure employee work information</p>
                    </div>
                </div>
                <div className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {/* Employment Status */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Employment Status
                                <span className="text-red-500 ml-1">*</span>
                            </label>
                            <select
                                className={selectClasses}
                                value={local.employmentStatus || ""}
                                disabled={!employeeId}
                                onChange={(e) => {
                                    handleChange("employmentStatus", Number(e.target.value));
                                }}
                            >
                                <option value="">Select employment status</option>
                                {employmentStatuses.map(x => (
                                    <option key={x.id} value={x.id}>{x.name}</option>
                                ))}
                            </select>
                        </div>

                        {/* User Type */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                User Type
                                <span className="text-red-500 ml-1">*</span>
                            </label>
                            <select
                                className={selectClasses}
                                value={local.userType || ""}
                                disabled={!employeeId}
                                onChange={(e) => {
                                    handleChange("userType", Number(e.target.value));
                                }}
                            >
                                <option value="">Select user type</option>
                                {userTypes.map(x => (
                                    <option key={x.id} value={x.id}>{x.name}</option>
                                ))}
                            </select>
                        </div>

                        {/* Supervisor Field - Read Only */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Department Supervisor
                            </label>
                            <input
                                type="text"
                                className={readonlyClasses}
                                value={isLoadingSupervisor ? "Loading..." : supervisor}
                                disabled
                                readOnly
                            />
                            {departmentId && !isLoadingSupervisor && (
                                <p className="mt-1 text-xs text-gray-500">
                                    Based on the selected department
                                </p>
                            )}
                        </div>

                        {/* Hire Date */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Hire Date
                                <span className="text-red-500 ml-1">*</span>
                            </label>
                            <input
                                type="date"
                                className={inputClasses}
                                value={local.hireDate || ""}
                                disabled={!employeeId}
                                onChange={(e) => {
                                    handleChange("hireDate", e.target.value);
                                }}
                            />
                        </div>

                        {/* Regularization Date */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Regularization Date
                            </label>
                            <input
                                type="date"
                                className={inputClasses}
                                value={local.regularizationDate || ""}
                                disabled={!employeeId}
                                onChange={(e) => {
                                    handleChange("regularizationDate", e.target.value);
                                }}
                            />
                        </div>

                        {/* Remarks - Full Width */}
                        <div className="lg:col-span-3">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Remarks
                            </label>
                            <textarea
                                rows={3}
                                className={inputClasses + " resize-none"}
                                value={local.employeeRemarks || ""}
                                disabled={!employeeId}
                                placeholder="Add any additional notes or comments..."
                                onChange={(e) => handleChange("employeeRemarks", e.target.value)}
                            />
                        </div>
                    </div>

                    {/* Info Alert for disabled state */}
                    {!employeeId && (
                        <div className="mt-6 p-4 bg-blue-50 border border-blue-100 rounded-xl">
                            <div className="flex items-start gap-3">
                                <svg className="h-5 w-5 text-blue-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <div>
                                    <p className="text-sm font-medium text-blue-900">Employee not saved yet</p>
                                    <p className="text-xs text-blue-700 mt-0.5">Please save the employee information first to enable employment details</p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}