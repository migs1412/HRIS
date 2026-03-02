import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import type {
    EmployeeDto,
    EmployeeBasicInfoDto,
    EmployeeGovernmentInfoDto,
    EmployeeCompensationDto,
    EmployeeSalaryHistoryDto,
    EmployeeDocumentDto,
} from "../../types/employeesMasterlist";
import { employeeMasterlistApi } from "../../api/employeeMasterlistApi";

import MasterTab from "./tabs/MasterTab";
import BasicInfoTab from "./tabs/BasicInfoTab";
import GovernmentTab from "./tabs/GovernmentTab";
import CompensationTab from "./tabs/CompensationTab";
import SalaryHistoryTab from "./tabs/SalaryHistoryTab";
import DocumentsTab from "./tabs/DocumentsTab";
import UserAccountTab from "./tabs/UserAccountTab";
type TabKey = "master" | "account" | "basic" | "gov" | "comp" | "salary" | "docs";

function getErrorMessage(err: unknown) {
    if (err instanceof Error) return err.message;
    return String(err);
}

const emptyEmployee: EmployeeDto = {
    id: 0,
    userId: null,
    employeeNo: "",
    firstName: "",
    middleName: null,
    lastName: "",
    suffix: null,
    email: null,
    mobileNo: null,
    companyLookupId: null,
    officeLookupId: null,
    departmentLookupId: null,
    divisionLookupId: null,
    jobPositionLookupId: null,
    employmentTypeLookupId: null,
    employeeStatusLookupId: null,
    hireDate: null,
    regularizationDate: null,
    separationDate: null,
    isActive: true,
};

const emptyBasic: EmployeeBasicInfoDto = {
    birthDate: null,
    genderLookupId: null,
    civilStatusLookupId: null,
    nationalityLookupId: null,
    addressLine1: null,
    addressLine2: null,
    city: null,
    province: null,
    zipCode: null,
    emergencyContactName: null,
    emergencyContactNo: null,
    emergencyContactRelationshipLookupId: null,
    photoUrl: null,
};

const emptyGov: EmployeeGovernmentInfoDto = {
    sssNo: null,
    philHealthNo: null,
    pagIbigNo: null,
    tin: null,
    rdoCode: null,
    taxStatusLookupId: null,
};

const emptyComp: EmployeeCompensationDto = {
    payFrequencyLookupId: null,
    monthlyRate: null,
    dailyRate: null,
    hourlyRate: null,
    allowancesTotal: null,
    bankName: null,
    bankAccountNo: null,
};

export default function EmployeeMasterlistFormPage() {
    const navigate = useNavigate();
    const params = useParams<{ id?: string }>();

    const isEdit = useMemo(() => !!params.id, [params.id]);
    const employeeId = useMemo(() => Number(params.id ?? 0), [params.id]);

    const [tab, setTab] = useState<TabKey>("master");

    const [form, setForm] = useState<EmployeeDto>(emptyEmployee);
    const [basic, setBasic] = useState<EmployeeBasicInfoDto>(emptyBasic);
    const [gov, setGov] = useState<EmployeeGovernmentInfoDto>(emptyGov);
    const [comp, setComp] = useState<EmployeeCompensationDto>(emptyComp);
    const [salary, setSalary] = useState<EmployeeSalaryHistoryDto[]>([]);
    const [docs, setDocs] = useState<EmployeeDocumentDto[]>([]);

    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const canUseTabs = form.id > 0;

    useEffect(() => {
        (async () => {
            setError("");
            setTab("master");
            setForm(emptyEmployee);
            setBasic(emptyBasic);
            setGov(emptyGov);
            setComp(emptyComp);
            setSalary([]);
            setDocs([]);

            if (!isEdit) return;
            if (!employeeId || Number.isNaN(employeeId)) {
                setError("Invalid employee id.");
                return;
            }

            try {
                setLoading(true);

                const master = await employeeMasterlistApi.getById(employeeId);
                setForm({ ...emptyEmployee, ...master });

                const [b, g, c, s, d] = await Promise.all([
                    employeeMasterlistApi.getBasicInfo(employeeId),
                    employeeMasterlistApi.getGovernmentInfo(employeeId),
                    employeeMasterlistApi.getCompensation(employeeId),
                    employeeMasterlistApi.getSalaryHistory(employeeId),
                    employeeMasterlistApi.getDocuments(employeeId),
                ]);

                setBasic(b ?? emptyBasic);
                setGov(g ?? emptyGov);
                setComp(c ?? emptyComp);
                setSalary(s ?? []);
                setDocs(d ?? []);
            } catch (e) {
                setError(getErrorMessage(e));
            } finally {
                setLoading(false);
            }
        })();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isEdit, employeeId]);

    async function saveMaster() {
        try {
            setSaving(true);
            setError("");

            if (!form.employeeNo.trim()) throw new Error("Employee No is required.");
            if (!form.firstName.trim()) throw new Error("First Name is required.");
            if (!form.lastName.trim()) throw new Error("Last Name is required.");

            if (!isEdit) {
                const res = await employeeMasterlistApi.create(form);
                const id = res.id ?? 0;

                setForm((p) => ({ ...p, id }));

                // after create: move to edit route so refresh works
                navigate(`/Employees/Edit/${id}`, { replace: true });
            } else {
                await employeeMasterlistApi.update(form.id, form);
            }
        } catch (e) {
            setError(getErrorMessage(e));
        } finally {
            setSaving(false);
        }
    }

    async function saveBasic() {
        if (!form.id) return;
        try {
            setSaving(true);
            setError("");
            await employeeMasterlistApi.saveBasicInfo(form.id, basic);
        } catch (e) {
            setError(getErrorMessage(e));
        } finally {
            setSaving(false);
        }
    }

    async function saveGov() {
        if (!form.id) return;
        try {
            setSaving(true);
            setError("");
            await employeeMasterlistApi.saveGovernmentInfo(form.id, gov);
        } catch (e) {
            setError(getErrorMessage(e));
        } finally {
            setSaving(false);
        }
    }

    async function saveComp() {
        if (!form.id) return;
        try {
            setSaving(true);
            setError("");
            await employeeMasterlistApi.saveCompensation(form.id, comp);
        } catch (e) {
            setError(getErrorMessage(e));
        } finally {
            setSaving(false);
        }
    }

    // ✅ bring back Salary + Docs handlers (you were using them below)
    async function addSalaryRow(row: Omit<EmployeeSalaryHistoryDto, "id">) {
        if (!form.id) return;
        try {
            setSaving(true);
            setError("");
            await employeeMasterlistApi.addSalaryHistory(form.id, row);
            const items = await employeeMasterlistApi.getSalaryHistory(form.id);
            setSalary(items ?? []);
        } catch (e) {
            setError(getErrorMessage(e));
        } finally {
            setSaving(false);
        }
    }

    async function deleteSalaryRow(id: number) {
        if (!form.id) return;
        try {
            setSaving(true);
            setError("");
            await employeeMasterlistApi.deleteSalaryHistory(form.id, id);
            const items = await employeeMasterlistApi.getSalaryHistory(form.id);
            setSalary(items ?? []);
        } catch (e) {
            setError(getErrorMessage(e));
        } finally {
            setSaving(false);
        }
    }

    async function addDocRow(row: Omit<EmployeeDocumentDto, "id">) {
        if (!form.id) return;
        try {
            setSaving(true);
            setError("");
            await employeeMasterlistApi.addDocument(form.id, row);
            const items = await employeeMasterlistApi.getDocuments(form.id);
            setDocs(items ?? []);
        } catch (e) {
            setError(getErrorMessage(e));
        } finally {
            setSaving(false);
        }
    }

    async function deleteDocRow(id: number) {
        if (!form.id) return;
        try {
            setSaving(true);
            setError("");
            await employeeMasterlistApi.deleteDocument(form.id, id);
            const items = await employeeMasterlistApi.getDocuments(form.id);
            setDocs(items ?? []);
        } catch (e) {
            setError(getErrorMessage(e));
        } finally {
            setSaving(false);
        }
    }

    const tabs: { key: TabKey; label: string; disabled?: boolean }[] = [
        { key: "master", label: "Master" },
        { key: "account", label: "User Account", disabled: !canUseTabs },
        { key: "basic", label: "Basic Info", disabled: !canUseTabs },
        { key: "gov", label: "Government", disabled: !canUseTabs },
        { key: "comp", label: "Compensation", disabled: !canUseTabs },
        { key: "salary", label: "Salary History", disabled: !canUseTabs },
        { key: "docs", label: "Documents", disabled: !canUseTabs },
    ];

    return (
        <div className="p-6">
            {/* Header */}
            <div className="mb-4 flex items-center justify-between">
                <div>
                    <h1 className="text-xl font-semibold text-gray-900">
                        {isEdit ? "Edit Employee" : "Add Employee"}
                    </h1>
                </div>

                <button
                    onClick={() => navigate("/Employees")}
                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                    Back
                </button>
            </div>

            {error ? (
                <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                    {error}
                </div>
            ) : null}

            {loading ? (
                <div className="text-sm text-gray-600">Loading...</div>
            ) : (
                <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
                    <div className="p-4">
                        {/* Tabs */}
                        <div className="mb-4 flex flex-wrap gap-2">
                            {tabs.map((t) => {
                                const active = t.key === tab;
                                return (
                                    <button
                                        key={t.key}
                                        onClick={() => !t.disabled && setTab(t.key)}
                                        disabled={!!t.disabled}
                                        className={[
                                            "rounded-lg px-3 py-2 text-sm font-medium border",
                                            active
                                                ? "bg-blue-600 text-white border-blue-600"
                                                : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50",
                                            t.disabled ? "opacity-40 cursor-not-allowed hover:bg-white" : "",
                                        ].join(" ")}
                                    >
                                        {t.label}
                                    </button>
                                );
                            })}
                        </div>

                        {/* Body */}
                        {tab === "master" ? (
                            <MasterTab value={form} onChange={setForm} saving={saving} onSave={saveMaster} />
                        ) : null}
                            {tab === "account" ? (
                                <UserAccountTab
                                    employeeId={form.id}
                                    userId={form.userId}
                                    emailFromMaster={form.email}
                                    saving={saving}
                                    onLinked={(newUserId) => setForm((p) => ({ ...p, userId: newUserId }))}
                                />
                            ) : null}
                        {tab === "basic" ? (
                            <BasicInfoTab value={basic} onChange={setBasic} saving={saving} onSave={saveBasic} />
                        ) : null}

                        {tab === "gov" ? (
                            <GovernmentTab value={gov} onChange={setGov} saving={saving} onSave={saveGov} />
                        ) : null}

                        {tab === "comp" ? (
                            <CompensationTab value={comp} onChange={setComp} saving={saving} onSave={saveComp} />
                        ) : null}

                        {tab === "salary" ? (
                            <SalaryHistoryTab
                                saving={saving}
                                items={salary}
                                onAdd={addSalaryRow}
                                onDelete={deleteSalaryRow}
                            />
                        ) : null}

                        {tab === "docs" ? (
                            <DocumentsTab saving={saving} items={docs} onAdd={addDocRow} onDelete={deleteDocRow} />
                        ) : null}
                    </div>
                </div>
            )}
        </div>
    );
}