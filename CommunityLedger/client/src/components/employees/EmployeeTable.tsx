import { useState } from "react";
import type { EmployeeDto } from "../../types/employee";

const API_BASE = "https://localhost:44333";
const AVATAR_COLORS = [
    'bg-blue-100 text-blue-600', 'bg-green-100 text-green-600', 'bg-amber-100 text-amber-600',
    'bg-purple-100 text-purple-600', 'bg-pink-100 text-pink-600', 'bg-indigo-100 text-indigo-600'
];

type Props = {
    items: EmployeeDto[]
    loading: boolean
    onEdit: (row: EmployeeDto) => void
    onDelete: (row: EmployeeDto) => void
}

export default function EmployeeTable({ items, loading, onEdit, onDelete }: Props) {
    const [page, setPage] = useState(1);
    const [imgErrors, setImgErrors] = useState<Set<number>>(new Set());
    const perPage = 8;

    const start = (page - 1) * perPage;
    const currentItems = items.slice(start, start + perPage);
    const totalPages = Math.ceil(items.length / perPage);

    const getInitials = (name: string = '') =>
        name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

    return (
        <div className="space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-lg font-semibold text-slate-800">Employee Directory</h2>
                    <p className="text-sm text-slate-500 mt-0.5">
                        {items.length} employee{items.length !== 1 && 's'} total
                    </p>
                </div>
                <span className="text-sm text-slate-500">Page {page} of {totalPages || 1}</span>
            </div>

            {/* Grid */}
            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {[...Array(4)].map((_, i) => (
                        <div key={i} className="bg-white rounded-xl border border-slate-200 p-5 animate-pulse">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-slate-200 rounded-full" />
                                <div className="flex-1 space-y-2">
                                    <div className="h-4 bg-slate-200 rounded w-3/4" />
                                    <div className="h-3 bg-slate-200 rounded w-1/2" />
                                </div>
                            </div>
                            <div className="mt-4 space-y-2">
                                <div className="h-3 bg-slate-200 rounded w-full" />
                                <div className="h-3 bg-slate-200 rounded w-2/3" />
                            </div>
                            <div className="mt-4 flex gap-2">
                                <div className="h-8 bg-slate-200 rounded-lg w-16" />
                                <div className="h-8 bg-slate-200 rounded-lg w-16" />
                            </div>
                        </div>
                    ))}
                </div>
            ) : items.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
                    <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-10 h-10 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                    </div>
                    <h3 className="text-lg font-medium text-slate-800 mb-1">No employees found</h3>
                    <p className="text-sm text-slate-500">Add your first employee to get started</p>
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                        {currentItems.map(emp => {
                            const hasImg = emp.profilePicture && !imgErrors.has(emp.id);
                            const initials = getInitials(emp.fullName);
                            const color = AVATAR_COLORS[emp.fullName?.length % AVATAR_COLORS.length];

                            return (
                                <div key={emp.id} className="group bg-white rounded-xl border border-slate-200 hover:border-orange-200 hover:shadow-lg transition-all">
                                    {/* Header */}
                                    <div className="p-5 pb-3">
                                        <div className="flex items-start justify-between">
                                            <div className="flex items-center gap-3">
                                                {hasImg ? (
                                                    <img src={`${API_BASE}${emp.profilePicture}`} alt={emp.fullName}
                                                        className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-sm ring-2 ring-gray-200"
                                                        onError={() => setImgErrors(prev => new Set(prev).add(emp.id))} />
                                                ) : (
                                                    <div className={`w-12 h-12 rounded-full ${color} flex items-center justify-center font-semibold text-lg shadow-sm ring-2 ring-gray-200`}>
                                                        {initials}
                                                    </div>
                                                )}
                                                <div>
                                                    <h3 className="font-semibold text-slate-800 group-hover:text-orange-600 transition-colors">
                                                        {emp.fullName}
                                                    </h3>
                                                    <p className="text-xs text-slate-500 mt-0.5">ID: {emp.employeeNumber}</p>
                                                </div>
                                            </div>
                                            {emp.isActive && (
                                                <span className="flex items-center gap-1 text-xs text-green-600 bg-green-50 px-2 py-1 rounded-full">
                                                    <span className="w-1.5 h-1.5 bg-green-500 rounded-full" /> Active
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Body */}
                                    <div className="px-5 py-3 bg-slate-50/50 border-y border-slate-100 space-y-2">
                                        <div className="flex items-center gap-2 text-sm">
                                            <svg className="w-4 h-4 text-slate-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                            </svg>
                                            <span className="text-slate-600 truncate">
                                                {emp.departmentName || 'No Dept'}
                                                {emp.positionName && ` • ${emp.positionName}`}
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-2 text-sm">
                                            <svg className="w-4 h-4 text-slate-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                            </svg>
                                            <span className="text-slate-600 truncate">{emp.emailAddress}</span>
                                        </div>

                                        {emp.phoneNumber && (
                                            <div className="flex items-center gap-2 text-sm">
                                                <svg className="w-4 h-4 text-slate-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                                </svg>
                                                <span className="text-slate-600 truncate">{emp.phoneNumber}</span>
                                            </div>
                                        )}
                                    </div>

                                    {/* Footer */}
                                    <div className="px-5 py-3 bg-white flex gap-2 justify-center">
                                        <button onClick={() => onEdit(emp)}
                                            className="flex-1 px-3 py-2 text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200 rounded-lg hover:bg-amber-100 hover:border-amber-300 transition-colors flex items-center justify-center gap-1">
                                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                            </svg>
                                            View
                                        </button>
                                        {/*<button onClick={() => onDelete(emp)}*/}
                                        {/*    className="flex-1 px-3 py-2 text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 hover:border-red-300 transition-colors flex items-center justify-center gap-1">*/}
                                        {/*    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">*/}
                                        {/*        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />*/}
                                        {/*    </svg>*/}
                                        {/*    Delete*/}
                                        {/*</button>*/}
                                    </div>
                                </div>
                            )
                        })}
                    </div>

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <div className="flex items-center justify-between border-t border-slate-200 bg-white px-4 py-3 sm:px-6 rounded-lg mt-4">
                            <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
                                <p className="text-sm text-slate-700">
                                    Showing <span className="font-medium">{start + 1}</span> to{' '}
                                    <span className="font-medium">{Math.min(start + perPage, items.length)}</span>{' '}
                                    of <span className="font-medium">{items.length}</span> results
                                </p>
                                <nav className="isolate inline-flex -space-x-px rounded-md shadow-sm">
                                    <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                                        className="relative inline-flex items-center rounded-l-md px-2 py-2 text-slate-400 ring-1 ring-inset ring-slate-300 hover:bg-slate-50 disabled:opacity-50">
                                        <span className="sr-only">Previous</span>
                                        <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                            <path fillRule="evenodd" d="M12.79 5.23a.75.75 0 01-.02 1.06L8.832 10l3.938 3.71a.75.75 0 11-1.04 1.08l-4.5-4.25a.75.75 0 010-1.08l4.5-4.25a.75.75 0 011.06.02z" />
                                        </svg>
                                    </button>

                                    {[...Array(totalPages)].map((_, i) => {
                                        const p = i + 1;
                                        if (p === 1 || p === totalPages || (p >= page - 1 && p <= page + 1)) {
                                            return (
                                                <button key={p} onClick={() => setPage(p)}
                                                    className={`relative inline-flex items-center px-4 py-2 text-sm font-semibold ${page === p
                                                        ? 'z-10 bg-orange-500 text-white'
                                                        : 'text-slate-900 ring-1 ring-inset ring-slate-300 hover:bg-slate-50'}`}>
                                                    {p}
                                                </button>
                                            );
                                        } else if (p === page - 2 || p === page + 2) {
                                            return <span key={p} className="relative inline-flex items-center px-4 py-2 text-sm font-semibold text-slate-700 ring-1 ring-inset ring-slate-300">...</span>;
                                        }
                                        return null;
                                    })}

                                    <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                                        className="relative inline-flex items-center rounded-r-md px-2 py-2 text-slate-400 ring-1 ring-inset ring-slate-300 hover:bg-slate-50 disabled:opacity-50">
                                        <span className="sr-only">Next</span>
                                        <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                            <path fillRule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" />
                                        </svg>
                                    </button>
                                </nav>
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}