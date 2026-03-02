import { useEffect, useMemo, useState } from "react";
import { userDevelopersApi } from "../../api/userDevelopersApi";
import type { UserDeveloperDto } from "../../types/userDevelopers";
import ConfirmModal from "../../components/modals/ConfirmModal";
type Props = {
    show: boolean;
    developerId: number;
    developerName: string;
    onClose: () => void;
    onSaved: () => void;
};

function getErrorMessage(err: unknown) {
    if (err instanceof Error) return err.message;
    return String(err);
}

function uniqByUserId(rows: UserDeveloperDto[]) {
    const map = new Map<number, UserDeveloperDto>();
    for (const r of rows) map.set(r.userId, r);
    return Array.from(map.values());
}

export default function DeveloperAssignUsersModal({
    show,
    developerId,
    developerName,
    onClose,
    onSaved,
}: Props) {
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [results, setResults] = useState<UserDeveloperDto[]>([]);
    // ✅ details of currently assigned users (so we can display)
    const [assigned, setAssigned] = useState<UserDeveloperDto[]>([]);

    // selected userIds
    const [selected, setSelected] = useState<Set<number>>(new Set());

    const selectedCount = selected.size;
    const selectedIds = useMemo(() => Array.from(selected.values()), [selected]);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [confirmTarget, setConfirmTarget] = useState<UserDeveloperDto | null>(null);
    const assignedSorted = useMemo(() => {
        return [...assigned].sort((a, b) => {
            const an = (a.userName ?? "").toLowerCase();
            const bn = (b.userName ?? "").toLowerCase();
            return an.localeCompare(bn);
        });
    }, [assigned]);

    useEffect(() => {
        if (!show) return;
        if (!developerId) return;

        setError("");
        setSearch("");
        setResults([]);
        setAssigned([]);
        setSelected(new Set());

        (async () => {
            setLoading(true);
            try {
                const rows = await userDevelopersApi.listByDeveloper(developerId);

                // rows here should include userName/email from your list endpoint
                setAssigned(rows);

                const ids = new Set<number>((rows ?? []).map((x) => x.userId));
                setSelected(ids);
            } catch (e) {
                setError(getErrorMessage(e));
            } finally {
                setLoading(false);
            }
        })();
    }, [show, developerId]);
    function askRemove(u: UserDeveloperDto) {
        setConfirmTarget(u);
        setConfirmOpen(true);
    }
    function addAssignedDetail(u: UserDeveloperDto) {
        // Add to assigned list so it appears immediately (even before save)
        setAssigned((prev) => {
            const next = uniqByUserId([
                ...prev,
                {
                    userId: u.userId,
                    userName: u.userName ?? null,
                    email: u.email ?? null,
                    // keep other fields optional
                    id: u.id ?? 0,
                    developerId,
                    developerName: developerName ?? null,
                } as UserDeveloperDto,
            ]);
            return next;
        });
    }

    function removeAssignedDetail(userId: number) {
        setAssigned((prev) => prev.filter((x) => x.userId !== userId));
    }

    function toggle(userId: number, detail?: UserDeveloperDto) {
        setSelected((prev) => {
            const next = new Set(prev);

            if (next.has(userId)) {
                next.delete(userId);
                removeAssignedDetail(userId); // ✅ remove from assigned panel
            } else {
                next.add(userId);
                if (detail) addAssignedDetail(detail); // ✅ add to assigned panel
            }

            return next;
        });
    }

    async function doSearch() {
        const s = search.trim();
        setError("");

        if (!s) {
            setResults([]);
            return;
        }

        setLoading(true);
        try {
            const res = await userDevelopersApi.searchUsers(s);
            setResults(res ?? []);
        } catch (e) {
            setError(getErrorMessage(e));
        } finally {
            setLoading(false);
        }
    }

    async function onSave() {
        setError("");
        setSaving(true);
        try {
            await userDevelopersApi.sync({
                developerId,
                userIds: selectedIds,
            });
            onSaved();
            onClose();
        } catch (e) {
            setError(getErrorMessage(e));
        } finally {
            setSaving(false);
        }
    }

    if (!show) return null;

    return (
        <div className="fixed inset-0 z-50">
            <div className="absolute inset-0 bg-black/50" onClick={saving ? undefined : onClose} />
            <div className="absolute inset-0 flex items-center justify-center p-4">
                <div className="w-full max-w-4xl rounded-2xl border border-gray-200 bg-white shadow-xl">
                    {/* Header */}
                    <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
                        <div>
                            <div className="text-lg font-semibold text-gray-900">Assign Users</div>
                            <div className="text-sm text-gray-600">
                                Developer: <b>{developerName}</b> • Selected: <b>{selectedCount}</b>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={onClose}
                            disabled={saving}
                            className="rounded-lg px-3 py-1.5 text-gray-600 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            ✕
                        </button>
                    </div>

                    {/* Body */}
                    <div className="space-y-4 p-6">
                        {error ? (
                            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">
                                {error}
                            </div>
                        ) : null}

                        {/* ✅ Assigned Employees (existing users under this developer) */}
                        <div className="rounded-xl border border-gray-200 overflow-hidden">
                            <div className="bg-gray-50 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-gray-600">
                                Assigned Employees
                            </div>

                            <div className="max-h-48 overflow-auto">
                                {loading ? (
                                    <div className="p-4 text-sm text-gray-600">Loading...</div>
                                ) : assignedSorted.length === 0 ? (
                                    <div className="p-4 text-sm text-gray-500">
                                        No employees assigned yet.
                                    </div>
                                ) : (
                                    <table className="w-full text-left text-sm">
                                        <thead className="bg-white text-xs font-semibold uppercase tracking-wide text-gray-600">
                                            <tr>
                                                <th className="px-4 py-3">User</th>
                                                <th className="px-4 py-3">Email</th>
                                                <th className="px-4 py-3 w-28">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100">
                                            {assignedSorted.map((u) => (
                                                <tr key={u.userId} className="hover:bg-gray-50">
                                                    <td className="px-4 py-3 font-medium text-gray-900">
                                                        {u.userName ?? "-"}
                                                    </td>
                                                    <td className="px-4 py-3 text-gray-700">
                                                        {u.email ?? "-"}
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <button
                                                            type="button"
                                                            disabled={saving}
                                                            onClick={() => askRemove(u)}
                                                            className="rounded-lg border border-red-600 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
                                                        >
                                                            Remove
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                )}
                            </div>
                        </div>

                        {/* Search box */}
                        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                            <div className="flex flex-col gap-3 md:flex-row">
                                <input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    onKeyDown={(e) => e.key === "Enter" && doSearch()}
                                    placeholder="Search username/email..."
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                                    disabled={saving}
                                />

                                <div className="flex gap-2">
                                    <button
                                        type="button"
                                        onClick={doSearch}
                                        disabled={saving}
                                        className="rounded-lg border border-blue-600 px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50 disabled:opacity-50"
                                    >
                                        Search
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setResults([])}
                                        disabled={saving}
                                        className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                                    >
                                        Clear
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Results list */}
                        <div className="overflow-hidden rounded-xl border border-gray-200">
                            <div className="bg-gray-50 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-gray-600">
                                Search Results
                            </div>

                            <div className="max-h-96 overflow-auto">
                                {loading ? (
                                    <div className="p-4 text-sm text-gray-600">Loading...</div>
                                ) : results.length === 0 ? (
                                    <div className="p-4 text-sm text-gray-500">
                                        Type a search and press Enter.
                                    </div>
                                ) : (
                                    <table className="w-full text-left text-sm">
                                        <thead className="bg-white text-xs font-semibold uppercase tracking-wide text-gray-600">
                                            <tr>
                                                <th className="px-4 py-3 w-10"> </th>
                                                <th className="px-4 py-3">User</th>
                                                <th className="px-4 py-3">Email</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100">
                                            {results.map((u, idx) => {
                                                const id = u.userId;
                                                const checked = selected.has(id);

                                                return (
                                                    <tr key={`${id}-${idx}`} className="hover:bg-gray-50">
                                                        <td className="px-4 py-3">
                                                            <input
                                                                type="checkbox"
                                                                checked={checked}
                                                                onChange={() => toggle(id, u)} // ✅ pass detail so assigned panel updates
                                                                disabled={saving}
                                                                className="h-4 w-4"
                                                            />
                                                        </td>
                                                        <td className="px-4 py-3 font-medium text-gray-900">
                                                            {u.userName ?? "-"}
                                                        </td>
                                                        <td className="px-4 py-3 text-gray-700">
                                                            {u.email ?? "-"}
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-end gap-2 border-t border-gray-200 px-6 py-4">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={saving}
                            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="button"
                            onClick={onSave}
                            disabled={saving}
                            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                        >
                            {saving ? "Saving..." : "Save"}
                        </button>
                    </div>
                </div>
                <ConfirmModal
                    show={confirmOpen}
                    title="Remove user"
                    message={
                        `Are you sure you want to remove this user from "${developerName}"?\n\n` +
                        `User: ${confirmTarget?.userName ?? "-"}\n` +
                        `Email: ${confirmTarget?.email ?? "-"}`
                    }
                    confirmText="Remove"
                    cancelText="Cancel"
                    variant="danger"
                    loading={saving}
                    onCancel={() => {
                        setConfirmOpen(false);
                        setConfirmTarget(null);
                    }}
                    onConfirm={async () => {
                        if (!confirmTarget) return;

                        const userId = confirmTarget.userId;

                        try {
                            setSaving(true);

                            // ✅ Persist removal (immediate save)
                            const nextIds = selectedIds.filter((id) => id !== userId);
                            await userDevelopersApi.sync({ developerId, userIds: nextIds });

                            // ✅ Reload assigned from DB to match server
                            const rows = await userDevelopersApi.listByDeveloper(developerId);
                            setAssigned(rows);
                            setSelected(new Set(rows.map((x) => x.userId)));

                            setConfirmOpen(false);
                            setConfirmTarget(null);
                        } catch (e) {
                            setError(getErrorMessage(e));
                        } finally {
                            setSaving(false);
                        }
                    }}
                />
            </div>
        </div>
    );
}