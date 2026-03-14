import React, { useEffect,useState } from "react";
import { login } from "../../apiClient";
import { useNavigate } from "react-router-dom";

function getErrorMessage(error: unknown): string {
    if (error instanceof Error) return error.message;
    return String(error);
}

export default function AdminAuthPage() {
    const [loading, setLoading] = useState(false);
    const [msg, setMsg] = useState("");
    const [msgType, setMsgType] = useState<"success" | "error" | "">("");
    const navigate = useNavigate();
    const [emailOrUsername, setEmailOrUsername] = useState("");
    const [password, setPassword] = useState("");
    const [rememberMe, setRememberMe] = useState(true);
    const [showPassword, setShowPassword] = useState(false);
    const [machineId, setMachineId] = useState("");
    const canSubmit = emailOrUsername.trim().length > 0 && password.length > 0;
   
    async function onSubmit(e: React.FormEvent) {
        e.preventDefault();
        setMsg("");
        setMsgType("");
        setLoading(true);

        try {
            await login(emailOrUsername.trim(), password);
            window.dispatchEvent(new Event("auth-changed"));
            navigate("/home");
        } catch (err) {
            setMsgType("error");
            setMsg(getErrorMessage(err));
        } finally {
            setLoading(false);
        }
    }
    useEffect(() => {
        fetch("https://localhost:44333/api/auth/machine-id")
            .then((res) => res.json())
            .then((data) => setMachineId(data.machineId))
            .catch(() => { });
    }, []);

    return (
        <div className="min-h-screen w-full bg-slate-100 text-slate-800 relative overflow-hidden">
            {/* background accents */}
            <div className="absolute inset-0">
                <div className="absolute -top-32 -left-32 h-96 w-96 rounded-full bg-blue-200/50 blur-3xl" />
                <div className="absolute -bottom-40 -right-40 h-[520px] w-[520px] rounded-full bg-cyan-200/50 blur-3xl" />
            </div>

            <div className="relative z-10 min-h-screen flex">
                {/* LEFT: info panel (hidden on mobile) */}
                <aside className="hidden lg:flex w-1/2 p-12 xl:p-16">
                    <div className="w-full flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-10 shadow-lg">
                        <div>
                            {/* Brand */}
                            <div className="flex items-center gap-3">
                                <div className="h-11 w-11 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center font-extrabold text-slate-800">
                                    CL
                                </div>
                                <div>
                                    <div className="text-base font-semibold text-slate-900">
                                        CommunityLedger
                                    </div>
                                </div>
                            </div>

                            <h1 className="mt-10 text-4xl font-semibold leading-tight text-slate-900">
                                Manage your community with confidence.
                            </h1>
                            <p className="mt-4 text-slate-600 max-w-xl">
                                Access billing, member records, announcements, reports, and audit
                                logs — all in one secure workspace.
                            </p>

                            <div className="mt-10 space-y-4">
                                <InfoItem
                                    title="Role-based access"
                                    desc="Admin permissions and protected routes."
                                />
                                <InfoItem
                                    title="Audit-ready actions"
                                    desc="Track logins, edits, exports, and approvals."
                                />
                                <InfoItem
                                    title="Fast operations"
                                    desc="Search, filter, and manage records efficiently."
                                />
                            </div>
                        </div>

                        <div className="text-sm text-slate-500">
                            Secure • Internal Use Only • Protected by Policy
                        </div>
                    </div>
                </aside>

                {/* RIGHT: login card (full width on mobile) */}
                <main className="w-full lg:w-1/2 flex items-center justify-center px-5 sm:px-10 py-10">
                    <div className="w-full max-w-md">
                        {/* Mobile brand header */}
                        <div className="lg:hidden flex items-center gap-3 mb-8">
                            <div className="h-11 w-11 rounded-2xl bg-white border border-slate-200 flex items-center justify-center font-extrabold text-slate-800 shadow-sm">
                                CL
                            </div>
                            <div>
                                <div className="text-base font-semibold text-slate-900">
                                    CommunityLedger
                                </div>
                                <div className="text-sm text-slate-500">Admin Console</div>
                            </div>
                        </div>

                        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xl">
                            <div className="flex items-start justify-between gap-4">
                                <div>
                                    <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900">
                                        Login
                                    </h2>
                                    <p className="mt-2 text-sm text-slate-500">
                                        Use your admin credentials to continue.
                                    </p>
                                </div>
                            </div>

                            {msg && (
                                <div
                                    className={[
                                        "mt-6 rounded-2xl border px-4 py-3 text-sm",
                                        msgType === "success"
                                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                            : "border-rose-200 bg-rose-50 text-rose-700",
                                    ].join(" ")}
                                >
                                    {msg}
                                </div>
                            )}

                            <form onSubmit={onSubmit} className="mt-7 space-y-5">
                                <div>
                                    <label className="text-sm font-medium text-slate-700">
                                        Email
                                    </label>
                                    <input
                                        className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
                                        value={emailOrUsername}
                                        onChange={(e) => setEmailOrUsername(e.target.value)}
                                        placeholder="admin@hoa.com or admin.user"
                                        autoComplete="username"
                                        inputMode="email"
                                    />
                                </div>

                                <div>
                                    <label className="text-sm font-medium text-slate-700">
                                        Password
                                    </label>

                                    <div className="relative mt-2">
                                        <input
                                            type={showPassword ? "text" : "password"}
                                            className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 pr-20 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            placeholder="••••••••"
                                            autoComplete="current-password"
                                        />

                                        <button
                                            type="button"
                                            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100"
                                            onClick={() => setShowPassword((s) => !s)}
                                            aria-label={
                                                showPassword ? "Hide password" : "Show password"
                                            }
                                        >
                                            {showPassword ? "Hide" : "Show"}
                                        </button>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between gap-3 text-sm">
                                    <label className="flex items-center gap-2 text-slate-600 select-none">
                                        <input
                                            type="checkbox"
                                            checked={rememberMe}
                                            onChange={(e) => setRememberMe(e.target.checked)}
                                            className="h-4 w-4 accent-blue-600"
                                        />
                                        Keep me signed in
                                    </label>

                                    <button
                                        type="button"
                                        className="text-blue-600 hover:text-blue-700"
                                        onClick={() =>
                                            setMsg(
                                                "Contact your system administrator to reset your password."
                                            )
                                        }
                                    >
                                        Forgot password?
                                    </button>
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading || !canSubmit}
                                    className="w-full rounded-2xl bg-blue-600 text-white py-3 font-semibold hover:bg-blue-700 transition shadow-md"
                                >
                                    {loading ? "Signing in..." : "Sign in"}
                                </button>

                                <div className="pt-2">
                                    <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-500">
                                        Tip: Use a strong password and enable MFA if your system
                                        supports it.
                                    </div>
                                </div>
                            </form>
                            <div className="mt-6 border-t pt-4 text-center">
                                <div className="text-xs text-slate-500">Machine ID</div>

                                <div className="mt-1 font-mono text-xs text-slate-700 break-all">
                                    {machineId || "Loading..."}
                                </div>

                                <button
                                    type="button"
                                    onClick={() => navigator.clipboard.writeText(machineId)}
                                    className="mt-2 text-xs text-blue-600 hover:underline"
                                >
                                    Copy Machine ID
                                </button>
                            </div>
                        </div>

                        <div className="mt-6 text-center text-xs text-slate-500">
                            © {new Date().getFullYear()} CommunityLedger
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}

function InfoItem({ title, desc }: { title: string; desc: string }) {
    return (
        <div className="flex gap-3">
            <div className="mt-0.5 h-9 w-9 rounded-2xl border border-slate-200 bg-slate-50 flex items-center justify-center">
                <span className="text-sm text-slate-700">✓</span>
            </div>
            <div>
                <div className="font-semibold text-slate-900">{title}</div>
                <div className="text-sm text-slate-500">{desc}</div>
            </div>
        </div>
    );
}