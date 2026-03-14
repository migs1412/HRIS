import type { SaveCompanyDto } from "../../types/company";

type Props = {
    form: SaveCompanyDto;
    setForm: React.Dispatch<React.SetStateAction<SaveCompanyDto>>;
};

export default function CompanyFormCard({ form, setForm }: Props) {

    return (
        <div className="grid grid-cols-1 gap-3">

            <input
                value={form.companyName}
                onChange={e => setForm(p => ({ ...p, companyName: e.target.value }))}
                placeholder="Company Name"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm
                           outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
            />

            <input
                value={form.companyCode}
                onChange={e => setForm(p => ({ ...p, companyCode: e.target.value }))}
                placeholder="Company Code"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm
                           outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
            />

            <input
                value={form.contactPerson}
                onChange={e => setForm(p => ({ ...p, contactPerson: e.target.value }))}
                placeholder="Contact Person"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm
                           outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
            />

            <input
                value={form.phoneNumber}
                onChange={e => setForm(p => ({ ...p, phoneNumber: e.target.value }))}
                placeholder="Phone"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm
                           outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
            />

            <input
                value={form.emailAddress}
                onChange={e => setForm(p => ({ ...p, emailAddress: e.target.value }))}
                placeholder="Email"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm
                           outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
            />

            <input
                value={form.address}
                onChange={e => setForm(p => ({ ...p, address: e.target.value }))}
                placeholder="Address"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm
                           outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
            />

            <label className="flex items-center gap-2 text-sm">

                <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={e => setForm(p => ({ ...p, isActive: e.target.checked }))}
                />

                Active

            </label>

        </div>
    );
}