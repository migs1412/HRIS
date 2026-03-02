import { useEffect, useMemo, useState } from "react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import { getNavigation } from "../../apiClient";
import type { NavGroup } from "../../types/navigation";

function buildRoute(moduleName: string) {
    return `/${moduleName}`;
}

export default function Sidebar() {
    const navigate = useNavigate();
    const location = useLocation();

    const [groups, setGroups] = useState<NavGroup[]>([]);
    const [loading, setLoading] = useState(true);

    // ✅ mobile drawer state
    const [mobileOpen, setMobileOpen] = useState(false);

    // Modern SaaS link styles
    const linkBase =
        "block rounded-2xl px-4 py-2.5 text-sm transition border";
    const linkActive =
        "bg-sky-50 text-sky-800 border-sky-200 shadow-[inset_0_0_0_1px_rgba(14,165,233,0.15)]";
    const linkIdle =
        "border-transparent text-slate-700 hover:bg-slate-50 hover:text-slate-900";

    const handleLogout = () => {
        localStorage.removeItem("token");
        navigate("/");
    };

    // load nav
    useEffect(() => {
        (async () => {
            try {
                setLoading(true);
                const data = await getNavigation();
                setGroups(data);
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    // ✅ close drawer when route changes
    useEffect(() => {
        setMobileOpen(false);
    }, [location.pathname]);

    const content = useMemo(() => {
        return (
            <div className="rounded-3xl border border-slate-200 bg-white p-3 flex flex-col h-full shadow-sm">
                <div className="px-3 pt-3 pb-2 text-[11px] font-medium tracking-wide text-slate-500">
                    NAVIGATION
                </div>

                {loading && (
                    <div className="px-4 py-2 text-sm text-slate-500">Loading…</div>
                )}

                {!loading && (
                    <div className="space-y-2 overflow-y-auto flex-1 min-h-0 pr-1">
                        {groups.map((g) => {
                            if (!g.hasDropdown) {
                                const first = g.items[0];
                                return (
                                    <NavLink
                                        key={g.moduleCode}
                                        to={buildRoute(first.moduleName)}
                                        className={({ isActive }) =>
                                            `${linkBase} ${isActive ? linkActive : linkIdle}`
                                        }
                                    >
                                        {first.moduleLabel}
                                    </NavLink>
                                );
                            }

                            return (
                                <DropdownGroup
                                    key={g.moduleCode}
                                    group={g}
                                    linkBase={linkBase}
                                    linkIdle={linkIdle}
                                    linkActive={linkActive}
                                    currentPath={location.pathname}
                                />
                            );
                        })}
                    </div>
                )}

                <div className="mt-auto pt-3">
                    <div className="h-px bg-slate-200 mb-3" />
                    <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full rounded-2xl px-4 py-2.5 text-sm transition text-red-600 hover:bg-red-50 text-left border border-transparent hover:border-red-200"
                    >
                        Logout
                    </button>
                </div>
            </div>
        );
    }, [groups, loading, location.pathname]);

    return (
        <>
            {/* ✅ MOBILE: modern burger button */}
            <div className="lg:hidden">
                <button
                    type="button"
                    onClick={() => setMobileOpen(true)}
                    className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-700 shadow-sm hover:bg-slate-50 hover:text-slate-900 transition"
                    aria-label="Open menu"
                >
                    <span className="text-lg leading-none">☰</span>
                    <span className="font-medium">Menu</span>
                </button>
            </div>

            {/* ✅ DESKTOP: normal sidebar */}
            <aside className="hidden lg:block">
                <div className="sticky top-24">
                    <div className="min-h-[calc(100vh-7rem)]">{content}</div>
                </div>
            </aside>

            {/* ✅ MOBILE DRAWER */}
            {mobileOpen && (
                <div className="lg:hidden fixed inset-0 z-50">
                    {/* backdrop */}
                    <button
                        type="button"
                        className="absolute inset-0 bg-black/40"
                        aria-label="Close menu"
                        onClick={() => setMobileOpen(false)}
                    />

                    {/* panel */}
                    <div className="absolute left-0 top-0 h-full w-[340px] max-w-[88vw] p-4">
                        <div className="h-full rounded-3xl bg-white shadow-2xl overflow-hidden border border-slate-200">
                            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200">
                                <div className="font-semibold text-slate-900">Navigation</div>
                                <button
                                    type="button"
                                    onClick={() => setMobileOpen(false)}
                                    className="h-10 w-10 rounded-2xl border border-slate-200 text-slate-700 hover:bg-slate-50 transition"
                                    aria-label="Close menu"
                                >
                                    ✕
                                </button>
                            </div>

                            <div className="p-3 h-[calc(100%-56px)]">{content}</div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

function DropdownGroup({
    group,
    linkBase,
    linkIdle,
    linkActive,
    currentPath,
}: {
    group: NavGroup;
    linkBase: string;
    linkIdle: string;
    linkActive: string;
    currentPath: string;
}) {
    const groupIsActive = group.items.some((m) => {
        const path = `/${m.moduleCode}/${m.moduleName}`;
        return currentPath === path || currentPath.startsWith(path + "/");
    });

    const [manualOpen, setManualOpen] = useState(false);
    const open = groupIsActive || manualOpen;

    return (
        <div className="rounded-2xl border border-slate-200 bg-slate-50">
            <button
                type="button"
                className={`${linkBase} ${groupIsActive ? linkActive : linkIdle
                    } w-full text-left flex items-center justify-between`}
                onClick={() => setManualOpen((x) => !x)}
            >
                <span className={groupIsActive ? "text-slate-900" : "text-slate-700"}>
                    {group.moduleCode}
                </span>
                <span className="text-slate-500">{open ? "▾" : "▸"}</span>
            </button>

            {open && (
                <div className="pb-2 px-2 space-y-1">
                    {group.items.map((m) => (
                        <NavLink
                            key={`${m.moduleCode}-${m.moduleName}`}
                            to={`/${m.moduleCode}/${m.moduleName}`}
                            className={({ isActive }) =>
                                `block rounded-xl px-3 py-2 text-sm transition border ${isActive
                                    ? "bg-white text-sky-800 border-sky-200"
                                    : "border-transparent text-slate-700 hover:bg-white hover:border-slate-200 hover:text-slate-900"
                                }`
                            }
                        >
                            {m.moduleLabel}
                        </NavLink>
                    ))}
                </div>
            )}
        </div>
    );
}