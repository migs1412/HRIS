type Props = {
    pageNumber: number;
    pageSize: number;
    totalPages: number;
    totalRecords: number;
    onPageChange: (page: number) => void;
    onPageSizeChange: (pageSize: number) => void;
    className?: string;
};

export default function Pagination({
    pageNumber,
    pageSize,
    totalPages,
    totalRecords,
    onPageChange,
    onPageSizeChange,
    className = "",
}: Props) {
    return (
        <div className={`mt-4 flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm md:flex-row md:items-center md:justify-between ${className}`}>
            <div className="text-sm text-gray-600">
                Total Records: <span className="font-semibold">{totalRecords}</span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
                <select
                    value={pageSize}
                    onChange={(e) => onPageSizeChange(Number(e.target.value))}
                    className="rounded-xl border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                >
                    <option value={5}>5</option>
                    <option value={10}>10</option>
                    <option value={20}>20</option>
                    <option value={50}>50</option>
                </select>

                <button
                    type="button"
                    onClick={() => onPageChange(pageNumber - 1)}
                    disabled={pageNumber <= 1}
                    className="rounded-xl border border-gray-300 px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50"
                >
                    Previous
                </button>

                <span className="text-sm text-gray-700">
                    Page <span className="font-semibold">{pageNumber}</span> of{" "}
                    <span className="font-semibold">{totalPages || 1}</span>
                </span>

                <button
                    type="button"
                    onClick={() => onPageChange(pageNumber + 1)}
                    disabled={pageNumber >= totalPages}
                    className="rounded-xl border border-gray-300 px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50"
                >
                    Next
                </button>
            </div>
        </div>
    );
}