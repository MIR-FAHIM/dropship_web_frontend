import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Loader2, Save } from "lucide-react";
import { useUpdateMyProfileInfoMutation } from "../../../redux/features/user";

const field = "w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#158E72] focus:border-transparent";

/** Profile → Info: name, shop / page name (printed on invoices) and address. */
const ProfileInfoTab = ({ profile }) => {
  const [form, setForm] = useState({ name: "", business_name: "", address: "" });
  const [error, setError] = useState("");
  const [save, { isLoading }] = useUpdateMyProfileInfoMutation();

  useEffect(() => {
    if (profile) {
      setForm({ name: profile.name || "", business_name: profile.business_name || "", address: profile.address || "" });
    }
  }, [profile]);

  const set = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));
  const dirty =
    profile && (form.name !== (profile.name || "") || form.business_name !== (profile.business_name || "") || form.address !== (profile.address || ""));

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.name.trim()) return setError("আপনার নাম দিন।");
    if (!form.business_name.trim()) return setError("শপ বা পেইজ নাম দিন।");
    try {
      const res = await save({ name: form.name.trim(), business_name: form.business_name.trim(), address: form.address.trim() }).unwrap();
      toast.success(res?.message || "সেভ হয়েছে");
    } catch (err) {
      const msg = err?.data?.message || "সেভ করা যায়নি";
      setError(msg);
      toast.error(msg);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <div>
        <label htmlFor="pf-name" className="block text-sm font-semibold text-gray-800">
          আপনার নাম <span className="text-red-500">*</span>
        </label>
        <input id="pf-name" value={form.name} onChange={set("name")} maxLength={255} className={`${field} mt-1.5`} />
      </div>

      <div>
        <label htmlFor="pf-shop" className="block text-sm font-semibold text-gray-800">
          শপ বা পেইজ নাম <span className="text-red-500">*</span>
        </label>
        <p className="text-xs text-gray-500 mt-0.5">ইনভয়েসে আপনার এই পেজ নেম উল্লেখ থাকবে।</p>
        <input id="pf-shop" value={form.business_name} onChange={set("business_name")} maxLength={255} placeholder="যেমন: Fahim Shop" className={`${field} mt-1.5`} />
      </div>

      <div>
        <label htmlFor="pf-address" className="block text-sm font-semibold text-gray-800">ঠিকানা</label>
        <textarea id="pf-address" value={form.address} onChange={set("address")} rows={3} maxLength={1000} className={`${field} mt-1.5`} />
      </div>

      {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">⚠️ {error}</p>}

      <button
        type="submit"
        disabled={isLoading || !dirty}
        className="inline-flex items-center gap-2 rounded-lg bg-[#158E72] px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
      >
        {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
        সেভ করুন
      </button>
    </form>
  );
};

export default ProfileInfoTab;
