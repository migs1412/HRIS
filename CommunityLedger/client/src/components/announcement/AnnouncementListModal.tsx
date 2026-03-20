import { useEffect, useState } from "react";
import { announcementsApi } from "../../api/announcementsApi";
import type { AnnouncementDto } from "../../types/announcement";

type Props = {
    open: boolean;
    onClose: () => void;
};

export default function AnnouncementListModal({ open, onClose }: Props) {

    const [items, setItems] = useState<AnnouncementDto[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {

        if (!open) return;

        loadData();

    }, [open]);

    async function loadData() {

        try {

            setLoading(true);

            const res = await announcementsApi.publicList();
            setItems(res ?? []);

        } catch (err) {

            console.error("Failed to load announcements", err);

        } finally {

            setLoading(false);

        }

    }

    if (!open) return null;

    return (

        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">

            <div className="w-full max-w-3xl rounded-2xl bg-white shadow-xl ring-1 ring-slate-200">

                {/* Header */}
                <div className="flex items-center justify-between border-b px-6 py-4">

                    <h3 className="text-lg font-semibold text-slate-800">
                        Company Announcements
                    </h3>

                    <button
                        onClick={onClose}
                        className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                    >
                        ✕
                    </button>

                </div>

                {/* Body */}
                <div className="max-h-[500px] space-y-4 overflow-y-auto px-6 py-6">

                    {loading ? (

                        <div className="flex justify-center py-10">
                            <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600" />
                        </div>

                    ) : items.length === 0 ? (

                        <div className="text-center text-sm text-slate-500">
                            No announcements available.
                        </div>

                    ) : (

                        items.map(a => (

                            <div
                                key={a.id}
                                className={`rounded-xl border-l-4 p-5 shadow-sm transition
                                ${a.isPinned
                                        ? "border-amber-400 bg-amber-50"
                                        : "border-slate-200 bg-white hover:shadow-md"}
                                `}
                            >

                                <div className="flex items-start justify-between">

                                    <div className="flex items-start gap-2">

                                        {a.isPinned && (
                                            <span className="text-amber-500 text-sm">📌</span>
                                        )}

                                        <h4 className="text-sm font-semibold text-slate-800">
                                            {a.title}
                                        </h4>

                                    </div>

                                    <span className="text-xs text-slate-400">
                                        {new Date(a.publishDate).toLocaleDateString()}
                                    </span>

                                </div>

                                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                                    {a.message}
                                </p>

                            </div>

                        ))

                    )}

                </div>

                {/* Footer */}
                <div className="flex justify-end border-t px-6 py-4">

                    <button
                        onClick={onClose}
                        className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50"
                    >
                        Close
                    </button>

                </div>

            </div>

        </div>

    );

}