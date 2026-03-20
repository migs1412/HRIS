import { useEffect, useState } from "react";
import ConfirmModal from "../../components/common/Confirm";
import LookupTypeList from "../../components/lookups/LookupTypeList";
import LookupTable from "../../components/lookups/LookupTable";
import LookupModal from "../../components/lookups/LookupModal";
import LookupTypeModal from "../../components/lookups/LookupTypeModal";
import { lookupsApi } from "../../api/lookupsApi";

import type {
    LookupDto,
    LookupTypeDto,
    SaveLookupDto,
    SaveLookupTypeDto
} from "../../types/lookup";

export default function LookupsPage() {

    const [types, setTypes] = useState<LookupTypeDto[]>([]);
    const [selectedType, setSelectedType] = useState<LookupTypeDto | null>(null);

    const [items, setItems] = useState<LookupDto[]>([]);
    const [loading, setLoading] = useState(false);

    const [typeModalOpen, setTypeModalOpen] = useState(false);
    const [lookupModalOpen, setLookupModalOpen] = useState(false);

    const [editingLookup, setEditingLookup] = useState<LookupDto | null>(null);
    const [editingType, setEditingType] = useState<LookupTypeDto | null>(null);

    const [deleteOpen, setDeleteOpen] = useState(false);
    const [selectedDelete, setSelectedDelete] = useState<LookupDto | null>(null);

    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const [errorMessage, setErrorMessage] = useState("");
    const [typeSearchText, setTypeSearchText] = useState("");
    const [typeSearch, setTypeSearch] = useState("");

    async function loadTypes() {

        try {

            const res = await lookupsApi.listTypesPaged(
                1,
                100,
                typeSearch || undefined
            );

            const data = res.items ?? [];

            setTypes(data);

            if (!selectedType && data.length > 0)
                setSelectedType(data[0]);

        } catch (err) {

            setErrorMessage(
                err instanceof Error
                    ? err.message
                    : "Failed to load lookup types."
            );

        }
    }

    async function loadLookups() {

        if (!selectedType) return;

        try {

            setLoading(true);

            const res = await lookupsApi.listPaged(
                selectedType.id,
                1,
                100,
                ""
            );

            setItems(res.items ?? []);

        } catch (err) {

            setErrorMessage(
                err instanceof Error
                    ? err.message
                    : "Failed to load lookups."
            );

        } finally {

            setLoading(false);

        }
    }

    useEffect(() => {
        loadTypes();
    }, [typeSearch]);

    useEffect(() => {
        loadLookups();
    }, [selectedType]);

    function handleAddLookup() {

        if (!selectedType) return;

        setEditingLookup(null);
        setLookupModalOpen(true);
    }

    function handleEditLookup(item: LookupDto) {

        setEditingLookup(item);
        setLookupModalOpen(true);
    }

    function handleAddType() {

        setEditingType(null);
        setTypeModalOpen(true);
    }

    async function handleSaveLookup(dto: SaveLookupDto) {

        try {

            setSaving(true);

            await lookupsApi.save(dto);

            setLookupModalOpen(false);
            setEditingLookup(null);

            await loadLookups();

        } finally {

            setSaving(false);

        }
    }

    async function handleSaveType(dto: SaveLookupTypeDto) {

        try {

            setSaving(true);

            await lookupsApi.saveType(dto);

            setTypeModalOpen(false);
            setEditingType(null);

            await loadTypes();

        } finally {

            setSaving(false);

        }
    }

    async function handleConfirmDelete() {

        if (!selectedDelete) return;

        try {

            setDeleting(true);

            await lookupsApi.remove(selectedDelete.id);

            setDeleteOpen(false);
            setSelectedDelete(null);

            await loadLookups();

        } finally {

            setDeleting(false);

        }
    }

    return (

        <div className="min-h-screen bg-slate-100 p-6">

            <div className="mx-auto max-w-7xl">

                {/* HEADER */}
                <div className="mb-6 rounded-2xl bg-white p-5 shadow-sm">

                    <h2 className="text-xl font-bold text-slate-800">
                        Lookup Maintenance
                    </h2>

                    <p className="text-sm text-slate-500 mt-1">
                        Manage system lookup values.
                    </p>

                    {errorMessage && (
                        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                            {errorMessage}
                        </div>
                    )}

                </div>

                <div className="grid grid-cols-12 gap-6">

                    {/* LOOKUP TYPES */}
                    <div className="col-span-4 space-y-3">

                        <div className="relative">

                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    setTypeSearch(typeSearchText.trim());
                                }}
                                className="flex gap-2"
                            >

                                <input
                                    type="text"
                                    value={typeSearchText}
                                    onChange={(e) => setTypeSearchText(e.target.value)}
                                    placeholder="Search lookup type..."
                                    className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                                />

                                <button
                                    type="submit"
                                    className="rounded-xl bg-slate-800 px-4 py-2 text-sm text-white hover:bg-slate-900"
                                >
                                    Search
                                </button>

                            </form>

                            {typeSearch && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setTypeSearch("");
                                        setTypeSearchText("");
                                    }}
                                    className="text-xs text-blue-600 hover:underline"
                                >
                                    Clear search
                                </button>
                            )}

                        </div>

                        <LookupTypeList
                            items={types}
                            selectedId={selectedType?.id}
                            onSelect={setSelectedType}
                            onAdd={handleAddType}
                            onEdit={(row) => {
                                setEditingType(row);
                                setTypeModalOpen(true);
                            }}
                        />

                    </div>

                    {/* LOOKUPS */}
                    <div className="col-span-8">

                        <LookupTable
                            items={items}
                            loading={loading}
                            lookupType={selectedType?.name}
                            onAdd={handleAddLookup}
                            onEdit={handleEditLookup}
                            onDelete={(row) => {
                                setSelectedDelete(row);
                                setDeleteOpen(true);
                            }}
                        />

                    </div>

                </div>

                {/* LOOKUP MODAL */}
                <LookupModal
                    key={editingLookup?.id ?? "new"}
                    open={lookupModalOpen}
                    saving={saving}
                    data={editingLookup}
                    lookupTypeId={selectedType?.id ?? 0}
                    items={items}
                    onClose={() => setLookupModalOpen(false)}
                    onSave={handleSaveLookup}
                />

                {/* TYPE MODAL */}
                <LookupTypeModal
                    open={typeModalOpen}
                    saving={saving}
                    data={editingType}
                    onClose={() => setTypeModalOpen(false)}
                    onSave={handleSaveType}
                />

                {/* DELETE */}
                <ConfirmModal
                    open={deleteOpen}
                    title="Delete Lookup"
                    message={`Delete "${selectedDelete?.name}" ?`}
                    confirmText="Delete"
                    cancelText="Cancel"
                    loading={deleting}
                    onConfirm={handleConfirmDelete}
                    onClose={() => setDeleteOpen(false)}
                />

            </div>

        </div>

    );
}