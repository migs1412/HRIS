type Props = {
    roleName: string;
    onRoleNameChange: (value: string) => void;
    disabled?: boolean;
};

export default function RoleFormCard({ roleName, onRoleNameChange, disabled = false }: Props) {
    return (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 px-5 py-4">
                <h2 className="text-base font-semibold text-slate-800">Role Information</h2>
                <p className="mt-1 text-sm text-slate-500">Enter the role name before assigning permissions.</p>
            </div>

            <div className="p-5">
                <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">Role Name</label>
                    <input
                        type="text"
                        value={roleName}
                        onChange={(e) => onRoleNameChange(e.target.value)}
                        disabled={disabled}
                        placeholder="Enter role name"
                        className="w-full rounded-xl border border-slate-300 px-4 py-2.5 outline-none focus:border-blue-500 disabled:bg-slate-100"
                    />
                </div>
            </div>
        </div>
    );
}