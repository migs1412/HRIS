import { useState } from "react";
import type { EmployeeSalaryHistoryDto } from "../../../types/employeesMasterlist";
import { inputBase } from "./ui";

export default function SalaryHistoryTab(props: {
    saving: boolean;
    items: EmployeeSalaryHistoryDto[];
    onAdd: (row: Omit<EmployeeSalaryHistoryDto, "id">) => void;
    onDelete: (id: number) => void;
}) {
    const [effectiveDate, setEffectiveDate] = useState("");
    const [monthlyRate, setMonthlyRate] = useState("");
    const [reason, setReason] = useState("");

    return (
        <div className="space-y-4">
            <div className="rounded-lg border border-gray-200 p-4">
                <div className="text-sm font-semibold text-gray-900">Add Salary History</div>
                <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
                    <div>
                        <label className="text-xs text-gray-600">Effective Date</label>
                        <input type="date" className={inputBase()} value={effectiveDate} onChange={(e) => setEffectiveDate(e.target.value)} />
                    </div>
                    <div>
                        <label className="text-xs text-gray-600">Monthly Rate</label>
                        <input className={inputBase()} value={monthlyRate} onChange={(e) => setMonthlyRate(e.target.value)} />
                    </div>
                    <div>
                        <label className="text-xs text-gray-600">Reason</label>
                        <input className={inputBase()} value={reason} onChange={(e) => setReason(e.target.value)} />
                    </div>
                </div>

                <div className="mt-3 flex justify-end">
                    <button
                        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                        disabled={props.saving || !effectiveDate}
                        onClick={() => {
                            props.onAdd({
                                effectiveDate,
                                monthlyRate: monthlyRate === "" ? null : Number(monthlyRate),
                                reason: reason ? reason : null,
                            });
                            setEffectiveDate("");
                            setMonthlyRate("");
                            setReason("");
                        }}
                    >
                        Add
                    </button>
                </div>
            </div>

            <div className="overflow-x-auto rounded-lg border border-gray-200">
                <table className="w-full text-left text-sm">
                    <thead className="bg-gray-50 text-xs font-semibold uppercase tracking-wide text-gray-600">
                        <tr>
                            <th className="px-3 py-3">Effective</th>
                            <th className="px-3 py-3">Monthly Rate</th>
                            <th className="px-3 py-3">Reason</th>
                            <th className="px-3 py-3 text-right">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {props.items.length === 0 ? (
                            <tr>
                                <td className="px-3 py-8 text-center text-gray-500" colSpan={4}>
                                    No salary history.
                                </td>
                            </tr>
                        ) : (
                            props.items.map((x) => (
                                <tr key={x.id} className="hover:bg-gray-50">
                                    <td className="px-3 py-3">{(x.effectiveDate ?? "").slice(0, 10)}</td>
                                    <td className="px-3 py-3">{x.monthlyRate ?? "-"}</td>
                                    <td className="px-3 py-3">{x.reason ?? "-"}</td>
                                    <td className="px-3 py-3 text-right">
                                        <button
                                            className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-50"
                                            disabled={props.saving}
                                            onClick={() => props.onDelete(x.id)}
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}