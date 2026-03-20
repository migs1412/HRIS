import { useEffect, useState, useCallback, useRef } from "react";
import { employeesApi } from "../../api/employeesApi";
import type {
    EmployeeDto,
    SaveEmployeeDto,
    EmploymentDetailsDto,
    SaveEmployeeGovernmentInformationDto
} from "../../types/employee";
import GeneralTab from "../../components/employees/tabs/Information";
import EmploymentDetails from "../../components/employees/tabs/EmploymentDetails";
import { ScheduleTab } from "../../components/employees/tabs/EmployeeSchedule";
import GovernmentInformation from "../../components/employees/tabs/GovernmentInformation";

type DropdownItem = {
    id: number;
    name: string;
};

type Props = {
    open: boolean;
    saving: boolean;
    title: string;
    data: EmployeeDto | null;
    onClose: () => void;
    onSave: (dto: SaveEmployeeDto) => Promise<any>;
};

const API_BASE = "https://localhost:44333";

const emptyForm: SaveEmployeeDto = {
    id: undefined,
    employeeNumber: "",
    firstName: "",
    middleName: "",
    lastName: "",
    emailAddress: "",
    phoneNumber: "",
    address: "",
    departmentId: undefined,
    positionId: undefined,
    genderId: undefined,
    maritalStatus: undefined,
    birthDate: "",
    emergencyContact: "",
    emergencyContactNo: "",
    profilePicture: "",
    photoFile: null,
    isActive: true
};

export default function EmployeeModal({
    open,
    saving,
    title,
    data,
    onClose,
    onSave
}: Props) {

    const [form, setForm] = useState<SaveEmployeeDto>(emptyForm);
    const [activeTab, setActiveTab] = useState<"general" | "employment" | "schedule" | "government">("general");
    const [isLoadingEmployment, setIsLoadingEmployment] = useState(false);
    const [isLoadingGovernment, setIsLoadingGovernment] = useState(false);
    const [isSavingEmployment, setIsSavingEmployment] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [employment, setEmployment] = useState<EmploymentDetailsDto>({
        employeeInformationId: 0,
        employmentStatus: 0,
        userType: 0,
        hireDate: "",
        regularizationDate: "",
        employeeRemarks: ""
    });

    const [government, setGovernment] = useState<SaveEmployeeGovernmentInformationDto>({
        sssNo: "",
        tin: "",
        philHealthNo: "",
        hdmfNo: "",
        rdoNo: "",
        prcLicenseNo: "",
        passportNo: ""
    });

    const [departments, setDepartments] = useState<DropdownItem[]>([]);
    const [positions, setPositions] = useState<DropdownItem[]>([]);
    const [genders, setGenders] = useState<DropdownItem[]>([]);
    const [maritalStatuses, setMaritalStatuses] = useState<DropdownItem[]>([]);

    const [preview, setPreview] = useState("/default-avatar.png");

    const [errors, setErrors] = useState<Record<string, string>>({});
    const [touched, setTouched] = useState<Record<string, boolean>>({});

    const loadDropdowns = useCallback(async () => {
        try {
            const res = await employeesApi.dropdowns();
            setDepartments(res.departments);
            setPositions(res.positions);
            setGenders(res.genders);
            setMaritalStatuses(res.maritalStatuses);
        } catch (error) {
            console.error("Failed to load dropdowns:", error);
        }
    }, []);

    // Handle field change with validation
    const handleFieldChange = useCallback((field: string, value: string) => {
        setForm(prev => ({ ...prev, [field]: value }));

        // Clear error when user starts typing
        if (errors[field]) {
            setErrors(prev => {
                const newErrors = { ...prev };
                delete newErrors[field];
                return newErrors;
            });
        }
    }, [errors]);

    // Handle field blur with validation
    const handleFieldBlur = useCallback((field: string, value: string) => {
        setTouched(prev => ({ ...prev, [field]: true }));

        let error = "";

        switch (field) {
            case "firstName":
                if (!value.trim()) error = "First name is required";
                break;
            case "lastName":
                if (!value.trim()) error = "Last name is required";
                break;
            case "emailAddress":
                if (!value.trim()) {
                    error = "Email address is required";
                } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
                    error = "Invalid email address";
                }
                break;
            case "phoneNumber":
                if (!value.trim()) {
                    error = "Phone number is required";
                } else if (!/^[\d\s+-]+$/.test(value)) {
                    error = "Invalid phone number";
                }
                break;
            case "emergencyContactNo":
                if (!value.trim()) error = "Emergency contact number is required";
                break;
        }

        setErrors(prev => ({ ...prev, [field]: error }));
    }, []);

    // Handle profile picture upload
    const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (!file.type.startsWith('image/')) {
                alert('Please upload an image file');
                return;
            }

            if (file.size > 5 * 1024 * 1024) {
                alert('File size must be less than 5MB');
                return;
            }

            setForm(prev => ({ ...prev, photoFile: file }));
        }
    };

    // LOAD FORM
    useEffect(() => {
        if (!open) return;

        setForm(data ? {
            ...data,
            birthDate: data.birthDate?.substring(0, 10) ?? "",
            photoFile: null
        } : emptyForm);

        setErrors({});
        setTouched({});
        loadDropdowns();
        setActiveTab("general");
    }, [open, data, loadDropdowns]);

    // LOAD EMPLOYMENT - only when employee has an ID
    useEffect(() => {
        if (!data?.id) return;

        setIsLoadingEmployment(true);
        employeesApi.getEmploymentDetails(data.id)
            .then(res => {
                if (res) {
                    setEmployment(res);
                } else {
                    setEmployment({
                        employeeInformationId: data.id,
                        employmentStatus: 0,
                        userType: 0,
                        hireDate: "",
                        regularizationDate: "",
                        employeeRemarks: ""
                    });
                }
            })
            .catch(error => {
                console.error("Failed to load employment details:", error);
            })
            .finally(() => {
                setIsLoadingEmployment(false);
            });
    }, [data?.id]);

    // LOAD GOVERNMENT INFORMATION - only when employee has an ID
    useEffect(() => {
        if (!data?.id) return;

        setIsLoadingGovernment(true);
        employeesApi.getGovernmentInformation(data.id)
            .then(res => {
                if (res) {
                    setGovernment({
                        sssNo: res.sssNo || "",
                        tin: res.tin || "",
                        philHealthNo: res.philHealthNo || "",
                        hdmfNo: res.hdmfNo || "",
                        rdoNo: res.rdoNo || "",
                        prcLicenseNo: res.prcLicenseNo || "",
                        passportNo: res.passportNo || ""
                    });
                } else {
                    setGovernment({
                        sssNo: "",
                        tin: "",
                        philHealthNo: "",
                        hdmfNo: "",
                        rdoNo: "",
                        prcLicenseNo: "",
                        passportNo: ""
                    });
                }
            })
            .catch(error => {
                console.error("Failed to load government information:", error);
            })
            .finally(() => {
                setIsLoadingGovernment(false);
            });
    }, [data?.id]);

    // IMAGE PREVIEW
    useEffect(() => {
        if (form.photoFile) {
            const url = URL.createObjectURL(form.photoFile);
            setPreview(url);
            return () => URL.revokeObjectURL(url);
        }

        if (form.profilePicture) {
            setPreview(`${API_BASE}${form.profilePicture}`);
            return;
        }

        setPreview("/default-avatar.png");
    }, [form.photoFile, form.profilePicture]);

    const handleEmploymentChange = (val: EmploymentDetailsDto) => {
        setEmployment(val);
    };

    const handleGovernmentChange = (val: SaveEmployeeGovernmentInformationDto) => {
        setGovernment(val);
    };

    const handleSave = async () => {
        // Validate required fields
        const requiredFields = ["firstName", "lastName", "emailAddress", "phoneNumber", "emergencyContactNo"];
        let hasError = false;

        requiredFields.forEach(field => {
            if (!form[field as keyof SaveEmployeeDto]) {
                handleFieldBlur(field, "");
                hasError = true;
            }
        });

        if (hasError) {
            alert("Please fill in all required fields");
            return;
        }

        try {
            setIsSavingEmployment(true);

            // Upload photo if exists
            let photoPath = form.profilePicture;
            if (form.photoFile) {
                try {
                    console.log("Uploading photo:", form.photoFile.name, form.photoFile.type, form.photoFile.size);
                    photoPath = await employeesApi.uploadPhoto(form.photoFile);
                    console.log("Photo uploaded successfully:", photoPath);
                } catch (uploadError) {
                    console.error("Photo upload failed:", uploadError);
                    alert("Failed to upload photo. The employee will be saved without a profile picture.");
                }
            }

            // Save general information
            const dto: SaveEmployeeDto = {
                ...form,
                profilePicture: photoPath
            };

            console.log("Saving employee data:", dto);
            const saved = await onSave(dto);
            console.log("Save response:", saved);

            const employeeId = saved?.id ?? form.id;

            if (!employeeId) {
                throw new Error("No employee ID returned from save");
            }

            // Update form with the new ID
            setForm(prev => ({ ...prev, id: employeeId }));

            // Save employment details if there's any data
            const employmentToSave = {
                ...employment,
                employeeInformationId: employeeId
            };

            const hasEmploymentData =
                employmentToSave.employmentStatus !== 0 ||
                employmentToSave.userType !== 0 ||
                (employmentToSave.hireDate && employmentToSave.hireDate.trim() !== "") ||
                (employmentToSave.employeeRemarks && employmentToSave.employeeRemarks.trim() !== "");

            if (hasEmploymentData) {
                console.log("Saving employment details:", employmentToSave);
                await employeesApi.saveEmploymentDetails(employmentToSave);
                console.log("Employment details saved successfully");
            }

            // Save government information if there's any data
            const governmentToSave: SaveEmployeeGovernmentInformationDto = {};
            if (government.sssNo?.trim()) governmentToSave.sssNo = government.sssNo.trim();
            if (government.tin?.trim()) governmentToSave.tin = government.tin.trim();
            if (government.philHealthNo?.trim()) governmentToSave.philHealthNo = government.philHealthNo.trim();
            if (government.hdmfNo?.trim()) governmentToSave.hdmfNo = government.hdmfNo.trim();
            if (government.rdoNo?.trim()) governmentToSave.rdoNo = government.rdoNo.trim();
            if (government.prcLicenseNo?.trim()) governmentToSave.prcLicenseNo = government.prcLicenseNo.trim();
            if (government.passportNo?.trim()) governmentToSave.passportNo = government.passportNo.trim();

            const hasGovernmentData = Object.keys(governmentToSave).length > 0;

            if (hasGovernmentData) {
                console.log("Saving government information:", governmentToSave);
                await employeesApi.saveGovernmentInformation(employeeId, governmentToSave);
                console.log("Government information saved successfully");
            }

            // Close modal on success
            onClose();

        } catch (err) {
            console.error("Save failed:", err);
            alert(err instanceof Error ? err.message : "Failed to save employee. Please try again.");
        } finally {
            setIsSavingEmployment(false);
        }
    };

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="w-full max-w-7xl bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">

                {/* HEADER */}
                <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center shrink-0">
                    <h2 className="font-semibold text-xl text-gray-900">{title}</h2>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 transition-colors p-1 hover:bg-gray-100 rounded-lg"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* PROFILE SECTION */}
                <div className="px-6 py-6 border-b border-gray-100 shrink-0 bg-gradient-to-r from-gray-50 to-white">
                    <div className="flex items-center gap-6">
                        <div className="relative group">
                            <img
                                src={preview}
                                alt="Profile"
                                className="h-24 w-24 rounded-full object-cover border-4 border-white shadow-lg"
                            />
                            <button
                                onClick={() => fileInputRef.current?.click()}
                                className="absolute inset-0 bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                            >
                                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                            </button>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                onChange={handlePhotoUpload}
                                className="hidden"
                            />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-700">Profile Picture</p>
                            <p className="text-xs text-gray-500 mt-1">Click on the camera icon to change</p>
                            <p className="text-xs text-gray-400 mt-2">PNG, JPG, GIF up to 5MB</p>
                        </div>
                    </div>
                </div>

                {/* TABS */}
                <div className="border-b border-gray-100 shrink-0 px-6">
                    <div className="flex gap-8 overflow-x-auto">
                        <button
                            onClick={() => setActiveTab("general")}
                            className={`
                                relative py-4 text-sm font-medium transition-all duration-200 whitespace-nowrap
                                ${activeTab === "general"
                                    ? "text-orange-600"
                                    : "text-gray-500 hover:text-gray-700"
                                }
                            `}
                        >
                            General Information
                            {activeTab === "general" && (
                                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-orange-500 rounded-full transition-all duration-200" />
                            )}
                        </button>
                        <button
                            onClick={() => setActiveTab("employment")}
                            disabled={!data?.id && !form.id}
                            className={`
                                relative py-4 text-sm font-medium transition-all duration-200 whitespace-nowrap
                                ${activeTab === "employment"
                                    ? "text-orange-600"
                                    : "text-gray-500 hover:text-gray-700"
                                }
                                ${!data?.id && !form.id ? "opacity-50 cursor-not-allowed" : ""}
                            `}
                            title={!data?.id && !form.id ? "Save employee first to add employment details" : ""}
                        >
                            Employment Details
                            {activeTab === "employment" && (
                                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-orange-500 rounded-full transition-all duration-200" />
                            )}
                        </button>
                        <button
                            onClick={() => setActiveTab("schedule")}
                            disabled={!data?.id && !form.id}
                            className={`
                                relative py-4 text-sm font-medium transition-all duration-200 whitespace-nowrap
                                ${activeTab === "schedule"
                                    ? "text-orange-600"
                                    : "text-gray-500 hover:text-gray-700"
                                }
                                ${!data?.id && !form.id ? "opacity-50 cursor-not-allowed" : ""}
                            `}
                            title={!data?.id && !form.id ? "Save employee first to add schedule" : ""}
                        >
                            Schedule
                            {activeTab === "schedule" && (
                                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-orange-500 rounded-full transition-all duration-200" />
                            )}
                        </button>
                        <button
                            onClick={() => setActiveTab("government")}
                            disabled={!data?.id && !form.id}
                            className={`
                                relative py-4 text-sm font-medium transition-all duration-200 whitespace-nowrap
                                ${activeTab === "government"
                                    ? "text-orange-600"
                                    : "text-gray-500 hover:text-gray-700"
                                }
                                ${!data?.id && !form.id ? "opacity-50 cursor-not-allowed" : ""}
                            `}
                            title={!data?.id && !form.id ? "Save employee first to add government information" : ""}
                        >
                            Government Information
                            {activeTab === "government" && (
                                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-orange-500 rounded-full transition-all duration-200" />
                            )}
                        </button>
                    </div>
                </div>

                {/* TAB CONTENT */}
                <div className="flex-1 overflow-y-auto bg-gray-50">
                    {activeTab === "general" && (
                        <div className="p-6">
                            <GeneralTab
                                form={form}
                                setForm={setForm}
                                departments={departments}
                                positions={positions}
                                genders={genders}
                                maritalStatuses={maritalStatuses}
                                errors={errors}
                                touched={touched}
                                handleFieldChange={handleFieldChange}
                                handleFieldBlur={handleFieldBlur}
                            />
                        </div>
                    )}

                    {activeTab === "employment" && (
                        <div className="p-6">
                            {isLoadingEmployment ? (
                                <div className="flex justify-center items-center py-12">
                                    <div className="animate-spin rounded-full h-8 w-8 border-2 border-orange-500 border-t-transparent"></div>
                                    <span className="ml-3 text-gray-600">Loading employment details...</span>
                                </div>
                            ) : !data?.id && !form.id ? (
                                <div className="text-center py-12 bg-white rounded-2xl border border-gray-200 shadow-sm">
                                    <div className="text-gray-400 mb-4">
                                        <svg className="w-20 h-20 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                        </svg>
                                    </div>
                                    <p className="text-gray-600 font-medium mb-2">No employee selected</p>
                                    <p className="text-sm text-gray-500">Please save the general information first to add employment details</p>
                                </div>
                            ) : (
                                <EmploymentDetails
                                    key={employment.employeeInformationId}
                                    employeeId={form.id || data?.id}
                                    data={employment}
                                    departmentId={form.departmentId}
                                    onChange={handleEmploymentChange}
                                />
                            )}
                        </div>
                    )}

                    {activeTab === "schedule" && (
                        <div className="p-6">
                            {!data?.id && !form.id ? (
                                <div className="text-center py-12 bg-white rounded-2xl border border-gray-200 shadow-sm">
                                    <div className="text-gray-400 mb-4">
                                        <svg className="w-20 h-20 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                    </div>
                                    <p className="text-gray-600 font-medium mb-2">No employee selected</p>
                                    <p className="text-sm text-gray-500">Please save the general information first to set up schedule</p>
                                </div>
                            ) : (
                                <ScheduleTab
                                    employeeId={form.id || data?.id || 0}
                                    employeeName={`${form.firstName} ${form.lastName}`.trim() || "Employee"}
                                />
                            )}
                        </div>
                    )}

                    {activeTab === "government" && (
                        <div className="p-6">
                            {isLoadingGovernment ? (
                                <div className="flex justify-center items-center py-12">
                                    <div className="animate-spin rounded-full h-8 w-8 border-2 border-orange-500 border-t-transparent"></div>
                                    <span className="ml-3 text-gray-600">Loading government information...</span>
                                </div>
                            ) : !data?.id && !form.id ? (
                                <div className="text-center py-12 bg-white rounded-2xl border border-gray-200 shadow-sm">
                                    <div className="text-gray-400 mb-4">
                                        <svg className="w-20 h-20 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                        </svg>
                                    </div>
                                    <p className="text-gray-600 font-medium mb-2">No employee selected</p>
                                    <p className="text-sm text-gray-500">Please save the general information first to add government details</p>
                                </div>
                            ) : (
                                <GovernmentInformation
                                    employeeId={form.id || data?.id}
                                    employeeName={`${form.firstName} ${form.lastName}`.trim() || "Employee"}
                                    data={government}
                                    onChange={handleGovernmentChange}
                                />
                            )}
                        </div>
                    )}
                </div>

                {/* FOOTER */}
                <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-3 shrink-0 bg-white">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSave}
                        disabled={saving || isSavingEmployment}
                        className="px-4 py-2 text-sm font-medium text-white bg-orange-500 rounded-lg hover:bg-orange-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm flex items-center gap-2"
                    >
                        {(saving || isSavingEmployment) ? (
                            <>
                                <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                </svg>
                                Saving...
                            </>
                        ) : (
                            "Save Employee"
                        )}
                    </button>
                </div>

            </div>
        </div>
    );
}