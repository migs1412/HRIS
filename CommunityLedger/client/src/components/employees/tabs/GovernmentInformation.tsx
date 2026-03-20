// components/employees/tabs/GovernmentInformation.tsx
import { useEffect, useState } from "react";
import type { SaveEmployeeGovernmentInformationDto } from "../../../types/employee";

type Props = {
    employeeId?: number;
    employeeName?: string;
    data: SaveEmployeeGovernmentInformationDto;
    onChange: (val: SaveEmployeeGovernmentInformationDto) => void;
};

export default function GovernmentInformation({
    employeeId,
    employeeName,
    data,
    onChange
}: Props) {

    const [local, setLocal] = useState<SaveEmployeeGovernmentInformationDto>(data);

    // Sync parent data
    useEffect(() => {
        setLocal(data);
    }, [data]);

    const handleChange = (field: keyof SaveEmployeeGovernmentInformationDto, value: string) => {
        const updated = {
            ...local,
            [field]: value
        };
        setLocal(updated);
        onChange(updated);
    };

    // Shared input classes
    const inputClasses = "w-full px-4 py-2.5 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition disabled:bg-gray-50 disabled:text-gray-400";

    return (
        <div className="space-y-6">
            {/* Government Information Section */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 bg-gradient-to-r from-gray-50 to-white border-b border-gray-200">
                    <div>
                        <h3 className="text-lg font-semibold text-gray-900">Government Information</h3>
                        <p className="text-sm text-gray-500 mt-0.5">
                            Government-issued identification numbers for {employeeName || "employee"}
                        </p>
                    </div>
                </div>
                <div className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
                        {/* SSS Number */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                SSS Number
                            </label>
                            <input
                                type="text"
                                className={inputClasses}
                                value={local.sssNo}
                                disabled={!employeeId}
                                placeholder="12-3456789-0"
                                onChange={(e) => handleChange("sssNo", e.target.value)}
                            />
                          
                        </div>

                        {/* TIN Number */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                TIN Number
                            </label>
                            <input
                                type="text"
                                className={inputClasses}
                                value={local.tin}
                                disabled={!employeeId}
                                placeholder="123-456-789-000"
                                onChange={(e) => handleChange("tin", e.target.value)}
                            />
                           
                        </div>

                        {/* PhilHealth Number */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                PhilHealth Number
                            </label>
                            <input
                                type="text"
                                className={inputClasses}
                                value={local.philHealthNo}
                                disabled={!employeeId}
                                placeholder="12-345678910-2"
                                onChange={(e) => handleChange("philHealthNo", e.target.value)}
                            />
                          
                        </div>

                        {/* Pag-IBIG / HDMF Number */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Pag-IBIG / HDMF Number
                            </label>
                            <input
                                type="text"
                                className={inputClasses}
                                value={local.hdmfNo}
                                disabled={!employeeId}
                                placeholder="1234-567890123"
                                onChange={(e) => handleChange("hdmfNo", e.target.value)}
                            />
                           
                        </div>

                        {/* RDO Number */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                RDO Number
                            </label>
                            <input
                                type="text"
                                className={inputClasses}
                                value={local.rdoNo}
                                disabled={!employeeId}
                                placeholder="123"
                                onChange={(e) => handleChange("rdoNo", e.target.value)}
                            />
                            <p className="mt-1 text-xs text-gray-500">Revenue District Office number</p>
                        </div>

                        {/* PRC License Number */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                PRC License Number
                            </label>
                            <input
                                type="text"
                                className={inputClasses}
                                value={local.prcLicenseNo}
                                disabled={!employeeId}
                                placeholder="123456"
                                onChange={(e) => handleChange("prcLicenseNo", e.target.value)}
                            />
                            <p className="mt-1 text-xs text-gray-500">Professional Regulation Commission license number</p>
                        </div>

                        {/* Passport Number */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Passport Number
                            </label>
                            <input
                                type="text"
                                className={inputClasses}
                                value={local.passportNo}
                                disabled={!employeeId}
                                placeholder="P1234567"
                                onChange={(e) => handleChange("passportNo", e.target.value)}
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
                                    <p className="text-xs text-blue-700 mt-0.5">Please save the employee information first to add government details</p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}