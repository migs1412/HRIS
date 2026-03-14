import type { RoleClaimPermissionDto } from "../../types/role"

type Props = {
    items: RoleClaimPermissionDto[]
    onChange: (items: RoleClaimPermissionDto[]) => void
    disabled?: boolean
}

export default function RoleClaimsMatrix({ items, onChange, disabled }: Props) {

    function toggle(index: number, field: keyof RoleClaimPermissionDto) {
        const updated = [...items]

        updated[index] = {
            ...updated[index],
            [field]: !updated[index][field]
        }

        // if disabling module, clear permissions
        if (field === "enabled" && !updated[index].enabled) {
            updated[index].read = false
            updated[index].write = false
            updated[index].create = false
            updated[index].delete = false
            updated[index].import = false
            updated[index].export = false
        }

        onChange(updated)
    }

    return (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            <div className="overflow-x-auto">
                <table className="min-w-full text-sm text-left">

                    <thead className="bg-slate-50 text-slate-700">
                        <tr>
                            <th className="px-4 py-3">Module</th>
                            <th className="px-4 py-3 text-center">Enabled</th>
                            <th className="px-4 py-3 text-center">Read</th>
                            <th className="px-4 py-3 text-center">Write</th>
                            <th className="px-4 py-3 text-center">Create</th>
                            <th className="px-4 py-3 text-center">Delete</th>
                            <th className="px-4 py-3 text-center">Import</th>
                            <th className="px-4 py-3 text-center">Export</th>
                        </tr>
                    </thead>

                    <tbody>

                        {items.map((row, index) => (
                            <tr key={row.moduleId} className="border-t">

                                <td className="px-4 py-3 font-medium text-slate-700">
                                    {row.moduleLabel || row.moduleName}
                                </td>

                                <td className="text-center">
                                    <input
                                        type="checkbox"
                                        checked={row.enabled}
                                        disabled={disabled}
                                        onChange={() => toggle(index, "enabled")}
                                    />
                                </td>

                                <td className="text-center">
                                    <input
                                        type="checkbox"
                                        checked={row.read}
                                        disabled={!row.enabled || disabled}
                                        onChange={() => toggle(index, "read")}
                                    />
                                </td>

                                <td className="text-center">
                                    <input
                                        type="checkbox"
                                        checked={row.write}
                                        disabled={!row.enabled || disabled}
                                        onChange={() => toggle(index, "write")}
                                    />
                                </td>

                                <td className="text-center">
                                    <input
                                        type="checkbox"
                                        checked={row.create}
                                        disabled={!row.enabled || disabled}
                                        onChange={() => toggle(index, "create")}
                                    />
                                </td>

                                <td className="text-center">
                                    <input
                                        type="checkbox"
                                        checked={row.delete}
                                        disabled={!row.enabled || disabled}
                                        onChange={() => toggle(index, "delete")}
                                    />
                                </td>

                                <td className="text-center">
                                    <input
                                        type="checkbox"
                                        checked={row.import}
                                        disabled={!row.enabled || disabled}
                                        onChange={() => toggle(index, "import")}
                                    />
                                </td>

                                <td className="text-center">
                                    <input
                                        type="checkbox"
                                        checked={row.export}
                                        disabled={!row.enabled || disabled}
                                        onChange={() => toggle(index, "export")}
                                    />
                                </td>

                            </tr>
                        ))}

                    </tbody>

                </table>
            </div>
        </div>
    )
}