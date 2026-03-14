import { useState, useEffect } from "react";
import RoleClaimsMatrix from "./RoleClaimsMatrix";
import RoleFormCard from "./RoleFormCard";
import type { RoleClaimPermissionDto, RoleDto, SaveRoleDto } from "../../types/role";

type Props = {
    open: boolean;
    saving: boolean;
    loading: boolean;
    title: string;
    data: RoleDto | null;
    template: RoleClaimPermissionDto[];
    onClose: () => void;
    onSave: (dto: SaveRoleDto) => Promise<void>;
};

type RoleModalFormState = {
    roleId: number | null;
    name: string;
    permissions: RoleClaimPermissionDto[];
};

export default function RoleModal({
    open,
    saving,
    loading,
    title,
    data,
    template,
    onClose,
    onSave
}: Props) {

    const [form, setForm] = useState<RoleModalFormState>({
        roleId: null,
        name: "",
        permissions: []
    });

    const [error, setError] = useState("");

    useEffect(() => {
        if (!open) return;

        if (data) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setForm({
                roleId: data.roleId,
                name: data.name,
                permissions: data.permissions
            });
        } else if (template.length > 0) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setForm({
                roleId: null,
                name: "",
                permissions: template
            });
        }

        setError("");

    }, [open, data, template]);

    if (!open) return null;

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();

        if (!form.name.trim()) {
            setError("Role name is required.");
            return;
        }

        await onSave({
            roleId: form.roleId ?? undefined,
            name: form.name.trim(),
            permissions: form.permissions
        });
    }

    function updateName(name: string) {
        setForm(prev => ({ ...prev, name }));
    }

    function updatePermissions(items: RoleClaimPermissionDto[]) {
        setForm(prev => ({ ...prev, permissions: items }));
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
            <div className="bg-white rounded-xl w-full max-w-6xl shadow-xl">

                <div className="flex justify-between border-b p-4">
                    <h2 className="font-semibold">{title}</h2>

                    <button onClick={onClose}>✕</button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-6">

                    {error && (
                        <div className="text-red-600 text-sm">{error}</div>
                    )}

                    <RoleFormCard
                        roleName={form.name}
                        onRoleNameChange={updateName}
                        disabled={saving}
                    />

                    {loading ? (
                        <div>Loading permissions...</div>
                    ) : (
                        <RoleClaimsMatrix
                            items={form.permissions}
                            onChange={updatePermissions}
                            disabled={saving}
                        />
                    )}

                    <div className="flex justify-end gap-3">

                        <button
                            type="button"
                            onClick={onClose}
                            className="border px-4 py-2 rounded"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={saving}
                            className="bg-orange-500 text-white px-4 py-2 rounded"
                        >
                            {saving ? "Saving..." : "Save"}
                        </button>

                    </div>

                </form>
            </div>
        </div>
    );
}