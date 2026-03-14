import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Requests from "./Requests";
export default function DashboardLayout() {
    return (
        <div className="min-h-screen bg-white text-slate-800">
            <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/80 backdrop-blur-md">
                <div className="mx-auto flex items-center justify-between px-4 py-3 sm:px-6">
                    <div className="flex items-center gap-3">
                        <div className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-500 font-bold text-white shadow-sm">
                            CL
                        </div>

                        <div className="leading-tight">
                            <div className="text-sm font-semibold tracking-tight text-slate-900">
                                CommunityLedger
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <Requests />
                    </div>
                </div>
            </header>

            <div className="mx-auto px-4 py-6 sm:px-6">
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-[260px_1fr]">
                    <Sidebar />
                    <main className="min-w-0">
                        <Outlet />
                    </main>
                </div>
            </div>
        </div>
    );
}