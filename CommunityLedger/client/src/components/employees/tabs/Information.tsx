import type { SaveEmployeeDto } from "../../../types/employee"

type DropdownItem = {
    id: number
    name: string
}

type Props = {
    form: SaveEmployeeDto
    setForm: React.Dispatch<React.SetStateAction<SaveEmployeeDto>>
    departments: DropdownItem[]
    positions: DropdownItem[]
    genders: DropdownItem[]
    maritalStatuses: DropdownItem[]
    errors: Record<string, string>
    touched: Record<string, boolean>
    handleFieldChange: (field: string, value: string) => void
    handleFieldBlur: (field: string, value: string) => void
    classNames?: any
}

export default function GeneralTab({
    form,
    setForm,
    departments,
    positions,
    genders,
    maritalStatuses,
    errors,
    touched,
    handleFieldChange,
    handleFieldBlur,
}: Props) {

    // Helper to check if field has error
    const hasError = (field: string) => errors[field] && touched[field];
    const getError = (field: string) => hasError(field) && (
        <p className="mt-1.5 text-xs text-red-500 flex items-center gap-1">
            <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {errors[field]}
        </p>
    );

    // Shared input classes matching EmploymentDetails
    const inputClasses = "w-full px-4 py-2.5 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition disabled:bg-gray-50 disabled:text-gray-400";
    const errorInputClasses = "w-full px-4 py-2.5 text-sm border border-red-300 rounded-xl focus:ring-2 focus:ring-red-500/20 focus:border-red-500 outline-none transition bg-red-50";
    const selectClasses = "w-full px-4 py-2.5 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition bg-white disabled:bg-gray-50 disabled:text-gray-400";

    return (
        <div className="space-y-6">
            {/* Personal Information Section */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 bg-gradient-to-r from-gray-50 to-white border-b border-gray-200">
                    <div>
                        <h3 className="text-lg font-semibold text-gray-900">Personal Information</h3>
                        <p className="text-sm text-gray-500 mt-0.5">Basic details about the employee</p>
                    </div>
                </div>
                <div className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                First Name <span className="text-red-500">*</span>
                            </label>
                            <input
                                placeholder="Enter first name"
                                value={form.firstName}
                                onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                                onBlur={() => handleFieldBlur('firstName', form.firstName || '')}
                                className={hasError('firstName') ? errorInputClasses : inputClasses}
                            />
                            {getError('firstName')}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Middle Name
                            </label>
                            <input
                                placeholder="Enter middle name"
                                value={form.middleName}
                                onChange={(e) => setForm({ ...form, middleName: e.target.value })}
                                className={inputClasses}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Last Name <span className="text-red-500">*</span>
                            </label>
                            <input
                                placeholder="Enter last name"
                                value={form.lastName}
                                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                                onBlur={() => handleFieldBlur('lastName', form.lastName || '')}
                                className={hasError('lastName') ? errorInputClasses : inputClasses}
                            />
                            {getError('lastName')}
                        </div>
                    </div>
                </div>
            </div>

            {/* Demographics Section */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 bg-gradient-to-r from-gray-50 to-white border-b border-gray-200">
                    <div>
                        <h3 className="text-lg font-semibold text-gray-900">Demographics</h3>
                        <p className="text-sm text-gray-500 mt-0.5">Personal characteristics and background</p>
                    </div>
                </div>
                <div className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Gender
                            </label>
                            <select
                                value={form.genderId ?? ""}
                                onChange={(e) => setForm({ ...form, genderId: e.target.value ? Number(e.target.value) : null })}
                                className={selectClasses}
                            >
                                <option value="">Select gender</option>
                                {genders.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Marital Status
                            </label>
                            <select
                                value={form.maritalStatus ?? ""}
                                onChange={(e) => setForm({ ...form, maritalStatus: e.target.value ? Number(e.target.value) : null })}
                                className={selectClasses}
                            >
                                <option value="">Select status</option>
                                {maritalStatuses.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Birth Date
                            </label>
                            <input
                                type="date"
                                value={form.birthDate}
                                onChange={(e) => setForm({ ...form, birthDate: e.target.value })}
                                className={inputClasses}
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Work Details Section */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 bg-gradient-to-r from-gray-50 to-white border-b border-gray-200">
                    <div>
                        <h3 className="text-lg font-semibold text-gray-900">Work Details</h3>
                        <p className="text-sm text-gray-500 mt-0.5">Employment and organizational information</p>
                    </div>
                </div>
                <div className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Employee Number
                            </label>
                            <input
                                placeholder="e.g., EMP-001"
                                value={form.employeeNumber}
                                onChange={(e) => setForm({ ...form, employeeNumber: e.target.value })}
                                className={inputClasses}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Department
                            </label>
                            <select
                                value={form.departmentId ?? ""}
                                onChange={(e) => setForm({ ...form, departmentId: e.target.value ? Number(e.target.value) : null })}
                                className={selectClasses}
                            >
                                <option value="">Select department</option>
                                {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Position
                            </label>
                            <select
                                value={form.positionId ?? ""}
                                onChange={(e) => setForm({ ...form, positionId: e.target.value ? Number(e.target.value) : null })}
                                className={selectClasses}
                            >
                                <option value="">Select position</option>
                                {positions.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                            </select>
                        </div>
                    </div>
                </div>
            </div>

            {/* Contact Details Section */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 bg-gradient-to-r from-gray-50 to-white border-b border-gray-200">
                    <div>
                        <h3 className="text-lg font-semibold text-gray-900">Contact Information</h3>
                        <p className="text-sm text-gray-500 mt-0.5">How to reach the employee</p>
                    </div>
                </div>
                <div className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Email Address <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="email"
                                placeholder="employee@company.com"
                                value={form.emailAddress}
                                onChange={(e) => handleFieldChange('emailAddress', e.target.value)}
                                onBlur={(e) => handleFieldBlur('emailAddress', e.target.value)}
                                className={hasError('emailAddress') ? errorInputClasses : inputClasses}
                            />
                            {getError('emailAddress')}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Phone Number <span className="text-red-500">*</span>
                            </label>
                            <input
                                placeholder="+1 (555) 000-0000"
                                value={form.phoneNumber}
                                onChange={(e) => handleFieldChange('phoneNumber', e.target.value)}
                                onBlur={(e) => handleFieldBlur('phoneNumber', e.target.value)}
                                className={hasError('phoneNumber') ? errorInputClasses : inputClasses}
                            />
                            {getError('phoneNumber')}
                        </div>
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Full Address
                            </label>
                            <textarea
                                rows={3}
                                placeholder="Street address, city, state, ZIP code"
                                value={form.address}
                                onChange={(e) => setForm({ ...form, address: e.target.value })}
                                className={inputClasses + " resize-none"}
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Emergency Contact Section */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 bg-gradient-to-r from-gray-50 to-white border-b border-gray-200">
                    <div>
                        <h3 className="text-lg font-semibold text-gray-900">Emergency Contact</h3>
                        <p className="text-sm text-gray-500 mt-0.5">Person to contact in case of emergency</p>
                    </div>
                </div>
                <div className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Contact Name
                            </label>
                            <input
                                placeholder="Full name of emergency contact"
                                value={form.emergencyContact}
                                onChange={(e) => setForm({ ...form, emergencyContact: e.target.value })}
                                className={inputClasses}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Contact Number <span className="text-red-500">*</span>
                            </label>
                            <input
                                placeholder="Emergency phone number"
                                value={form.emergencyContactNo}
                                onChange={(e) => handleFieldChange('emergencyContactNo', e.target.value)}
                                onBlur={(e) => handleFieldBlur('emergencyContactNo', e.target.value)}
                                className={hasError('emergencyContactNo') ? errorInputClasses : inputClasses}
                            />
                            {getError('emergencyContactNo')}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}