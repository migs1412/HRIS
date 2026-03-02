import { useState } from "react";
import type { EmployeeDocumentDto } from "../../../types/employeesMasterlist";
import { inputBase } from "./ui";

export default function DocumentsTab(props: {
    saving: boolean;
    items: EmployeeDocumentDto[];
    onAdd: (row: Omit<EmployeeDocumentDto, "id">) => void;
    onDelete: (id: number) => void;
}) {
    const [documentTypeId, setDocumentTypeId] = useState("");
    const [fileName, setFileName] = useState("");
    const [fileUrl, setFileUrl] = useState("");
    const [issuedDate, setIssuedDate] = useState("");
    const [expiryDate, setExpiryDate] = useState("");
    const [remarks, setRemarks] = useState("");

    return (
        <div className="space-y-4">
            <div className="rounded-lg border border-gray-200 p-4">
                <div className="text-sm font-semibold text-gray-900">Add Document</div>

                <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
                    <div>
                        <label className="text-xs text-gray-600">DocumentTypeId *</label>
                        <input className={inputBase()} value={documentTypeId} onChange={(e) => setDocumentTypeId(e.target.value)} />
                    </div>
                    <div>
                        <label className="text-xs text-gray-600">File Name</label>
                        <input className={inputBase()} value={fileName} onChange={(e) => setFileName(e.target.value)} />
                    </div>
                    <div>
                        <label className="text-xs text-gray-600">File URL *</label>
                        <input className={inputBase()} value={fileUrl} onChange={(e) => setFileUrl(e.target.value)} />
                    </div>
                    <div>
                        <label className="text-xs text-gray-600">Issued Date</label>
                        <input type="date" className={inputBase()} value={issuedDate} onChange={(e) => setIssuedDate(e.target.value)} />
                    </div>
                    <div>
                        <label className="text-xs text-gray-600">Expiry Date</label>
                        <input type="date" className={inputBase()} value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} />
                    </div>
                    <div>
                        <label className="text-xs text-gray-600">Remarks</label>
                        <input className={inputBase()} value={remarks} onChange={(e) => setRemarks(e.target.value)} />
                    </div>
                </div>

                <div className="mt-3 flex justify-end">
                    <button
                        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                        disabled={props.saving || !fileUrl.trim() || !documentTypeId}
                        onClick={() => {
                            props.onAdd({
                                documentTypeId: Number(documentTypeId),
                                fileName: fileName || "",
                                fileUrl: fileUrl.trim(),
                                issuedDate: issuedDate || null,
                                expiryDate: expiryDate || null,
                                statusLookupId: null,
                                remarks: remarks ? remarks : null,
                            });
                            setDocumentTypeId("");
                            setFileName("");
                            setFileUrl("");
                            setIssuedDate("");
                            setExpiryDate("");
                            setRemarks("");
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
                            <th className="px-3 py-3">TypeId</th>
                            <th className="px-3 py-3">File</th>
                            <th className="px-3 py-3">Issued</th>
                            <th className="px-3 py-3">Expiry</th>
                            <th className="px-3 py-3 text-right">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {props.items.length === 0 ? (
                            <tr>
                                <td className="px-3 py-8 text-center text-gray-500" colSpan={5}>
                                    No documents.
                                </td>
                            </tr>
                        ) : (
                            props.items.map((x) => (
                                <tr key={x.id} className="hover:bg-gray-50">
                                    <td className="px-3 py-3">{x.documentTypeId}</td>
                                    <td className="px-3 py-3">
                                        <div className="font-medium text-gray-900">{x.fileName || "-"}</div>
                                        <div className="break-all text-xs text-gray-500">{x.fileUrl}</div>
                                    </td>
                                    <td className="px-3 py-3">{(x.issuedDate ?? "").slice(0, 10) || "-"}</td>
                                    <td className="px-3 py-3">{(x.expiryDate ?? "").slice(0, 10) || "-"}</td>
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