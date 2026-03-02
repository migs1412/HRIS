import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";

export default function DashboardLayout() {
    return (
        <div className="min-h-screen bg-white text-slate-800">
            {/* Topbar */}
            <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/80 backdrop-blur-md">
                <div className="mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">

                    <div className="flex items-center gap-3">
                        {/* Logo */}
                        <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-500 text-white grid place-items-center font-bold shadow-sm">
                            CL
                        </div>

                        {/* Brand */}
                        <div className="leading-tight">
                            <div className="text-sm font-semibold text-slate-900 tracking-tight">
                                CommunityLedger
                            </div>
                        </div>
                    </div>

                    {/* Right side (future area) */}
                    <div className="flex items-center gap-3">
                        {/* Placeholder for profile/avatar later */}
                    </div>

                </div>
            </header>

            {/* Body */}
            <div className=" mx-auto px-4 sm:px-6 py-6">
                <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-6">
                    <Sidebar />
                    <main className="min-w-0">
                        <Outlet />
                    </main>
                </div>
            </div>
        </div>
    );
}