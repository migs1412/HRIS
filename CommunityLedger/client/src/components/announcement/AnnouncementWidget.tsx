import { useEffect, useState } from "react";
import { announcementsApi } from "../../api/announcementsApi";
import AnnouncementListModal from "./AnnouncementListModal";
import type { AnnouncementDto } from "../../types/announcement";

export default function AnnouncementWidget() {

    const [items, setItems] = useState<AnnouncementDto[]>([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);

    async function loadData() {

        try {

            const res = await announcementsApi.dashboard();
            setItems(res ?? []);

        } catch (err) {

            console.error("Failed to load announcements", err);

        } finally {

            setLoading(false);

        }

    }

    useEffect(() => {
        loadData();
    }, []);

    return (
        <>
            <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">

                {/* Header */}
                <div className="flex items-center justify-between border-b px-6 py-4">

                    <div>
                        <h3 className="text-sm font-semibold text-slate-800">
                            Announcements
                        </h3>

                        <p className="text-xs text-slate-500">
                            Latest company updates
                        </p>
                    </div>

                    <button
                        onClick={() => setModalOpen(true)}
                        className="text-xs font-semibold text-blue-600 hover:text-blue-800"
                    >
                        View All →
                    </button>

                </div>

                {/* Body */}
                <div className="divide-y">

                    {loading ? (

                        <div className="flex items-center justify-center py-10">
                            <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600" />
                        </div>

                    ) : items.length === 0 ? (

                        <div className="py-10 text-center text-sm text-slate-500">
                            No announcements available.
                        </div>

                    ) : (

                        items.map(a => (

                            <div
                                key={a.id}
                                className={`group relative border-l-4 px-6 py-4 transition
                                ${a.isPinned
                                        ? "border-amber-400 bg-amber-50 hover:bg-amber-100"
                                        : "border-transparent hover:bg-slate-50"
                                    }`}
                            >

                                <div className="flex items-start justify-between gap-4">

                                    <div className="flex items-start gap-3">

                                        <div className="mt-1 text-sm">
                                            {a.isPinned
                                                ? <span className="text-amber-500">📌</span>
                                                : <span className="text-slate-300">•</span>}
                                        </div>

                                        <div>

                                            <p className="text-sm font-semibold text-slate-800">
                                                {a.title}
                                            </p>

                                            <p className="mt-1 text-xs text-slate-500 line-clamp-2">
                                                {a.message}
                                            </p>

                                        </div>

                                    </div>

                                    <span className="text-xs text-slate-400 whitespace-nowrap">
                                        {new Date(a.publishDate).toLocaleDateString()}
                                    </span>

                                </div>

                            </div>

                        ))

                    )}

                </div>

            </div>

            <AnnouncementListModal
                open={modalOpen}
                onClose={() => setModalOpen(false)}
            />
        </>
    );
}