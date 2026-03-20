import { useEffect, useRef, useState } from "react";

export default function TopbarRequestsDropdown() {
    const [openMenu, setOpenMenu] = useState(false);
    const menuRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setOpenMenu(false);
            }
        }

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const items = [
<<<<<<< HEAD
        "My Leaves",
        "My Certificate of Attendance",
        "My Schedule Adjustments",
        "My Overtimes",
        "My Undertimes",
        "My Official Businesses",
=======
        "Leaves",
        "Certificate of Attendance",
        "Schedule Adjustments",
        "Overtimes",
        "Undertimes",
        "Official Businesses",
>>>>>>> 27a06ed (Additional)
    ];

    return (
        <div className="relative" ref={menuRef}>
            <button
                type="button"
                onClick={() => setOpenMenu((prev) => !prev)}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50"
            >
<<<<<<< HEAD
                My Requests
=======
                Requests
>>>>>>> 27a06ed (Additional)
                <span
                    className={`text-xs transition-transform duration-200 ${openMenu ? "rotate-180" : ""
                        }`}
                >
                    ▼
                </span>
            </button>

            {openMenu && (
                <div className="absolute right-0 mt-2 w-64 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg">
                    {items.map((item) => (
                        <button
                            key={item}
                            type="button"
                            className="block w-full px-4 py-3 text-left text-sm text-slate-700 transition hover:bg-slate-50"
                            onClick={() => setOpenMenu(false)}
                        >
                            {item}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}