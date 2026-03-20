import { useEffect, useState } from "react";
import ConfirmModal from "../../components/common/Confirm";
import Pagination from "../../components/common/Pagination";
import AnnouncementModal from "../../components/announcement/AnnouncementModal";
import AnnouncementTable from "../../components/announcement/AnnouncementTable";
import { announcementsApi } from "../../api/announcementsApi";
import type { AnnouncementDto, SaveAnnouncementDto } from "../../types/announcement";

export default function AnnouncementsPage() {

    const [items, setItems] = useState<AnnouncementDto[]>([]);
    const [pageNumber, setPageNumber] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [totalPages, setTotalPages] = useState(0);
    const [totalRecords, setTotalRecords] = useState(0);

    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const [modalOpen, setModalOpen] = useState(false);
    const [modalTitle, setModalTitle] = useState("Add Announcement");

    const [editingItem, setEditingItem] = useState<AnnouncementDto | null>(null);

    const [deleteOpen, setDeleteOpen] = useState(false);
    const [selectedDeleteItem, setSelectedDeleteItem] = useState<AnnouncementDto | null>(null);

    async function loadData() {

        setLoading(true);

        try {

            const res = await announcementsApi.listPaged(pageNumber, pageSize);

            setItems(res.items ?? []);
            setTotalPages(res.totalPages ?? 0);
            setTotalRecords(res.totalCount ?? 0);

        } finally {

            setLoading(false);

        }
    }

    useEffect(() => {
        loadData();
    }, [pageNumber, pageSize]);

    function handleAdd() {

        setModalTitle("Add Announcement");
        setEditingItem(null);
        setModalOpen(true);

    }

    function handleEdit(item: AnnouncementDto) {

        setModalTitle("Edit Announcement");
        setEditingItem(item);
        setModalOpen(true);

    }

    function handleAskDelete(item: AnnouncementDto) {

        setSelectedDeleteItem(item);
        setDeleteOpen(true);

    }

    async function handleSave(dto: SaveAnnouncementDto) {

        try {

            setSaving(true);

            await announcementsApi.save(dto);

            setModalOpen(false);
            setEditingItem(null);

            await loadData();

        } finally {

            setSaving(false);

        }
    }

    async function handleConfirmDelete() {

        if (!selectedDeleteItem) return;

        try {

            setDeleting(true);

            await announcementsApi.remove(selectedDeleteItem.id);

            setDeleteOpen(false);
            setSelectedDeleteItem(null);

            await loadData();

        } finally {

            setDeleting(false);

        }
    }

    return (
        <div className="p-6 space-y-6">

            <div className="flex justify-between">

                <h2 className="text-xl font-bold">
                    Announcements
                </h2>

                <button
                    onClick={handleAdd}
                    className="rounded-xl bg-orange-500 px-4 py-2 text-white"
                >
                    + Add Announcement
                </button>

            </div>

            <AnnouncementTable
                items={items}
                loading={loading}
                onEdit={handleEdit}
                onDelete={handleAskDelete}
            />

            <Pagination
                pageNumber={pageNumber}
                pageSize={pageSize}
                totalPages={totalPages}
                totalRecords={totalRecords}
                onPageChange={setPageNumber}
                onPageSizeChange={(size) => {
                    setPageSize(size);
                    setPageNumber(1);
                }}
            />

            <AnnouncementModal
                key={editingItem?.id ?? "new"}
                open={modalOpen}
                saving={saving}
                title={modalTitle}
                data={editingItem}
                onClose={() => setModalOpen(false)}
                onSave={handleSave}
            />

            <ConfirmModal
                open={deleteOpen}
                title="Delete Announcement"
                message={`Delete "${selectedDeleteItem?.title}"?`}
                confirmText="Delete"
                cancelText="Cancel"
                loading={deleting}
                onConfirm={handleConfirmDelete}
                onClose={() => setDeleteOpen(false)}
            />

        </div>
    );
}