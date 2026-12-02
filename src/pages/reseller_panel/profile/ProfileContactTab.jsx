import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Loader2, Lock, Save } from "lucide-react";
import { useUpdateMyProfileContactMutation } from "../../../redux/features/user";

const field = "w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#158E72] focus:border-transparent";
const BD_PHONE = /^01[3-9]\d{8}$/;

const ReadOnly = ({ label, value }) => (
  <div className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5">
    <p className="flex items-center gap-1 text-[11px] font-semibold text-gray-500">
      <Lock className="h-3 w-3" /> {label}
    </p>
    <p className="mt-0.5 text-sm font-medium text-gray-800 break-all">{value || "—"}</p>
  </div>
);

/** Profile → Contact: support number, WhatsApp, and whether the support number goes on the invoice. */
const ProfileContactTab = ({ profile }) => {
  const [form, setForm] = useState({ support_phone: "", whatsapp_number: "", show_support_on_invoice: null });
  const [error, setError] = useState("");
  const [save, { isLoading }] = useUpdateMyProfileContactMutation();

  useEffect(() => {
    if (profile) {
      setForm({
        support_phone: profile.support_phone || "",
        whatsapp_number: profile.whatsapp_number || "",
        show_support_on_invoice: Boolean(profile.show_support_on_invoice),
      });
    }
  }, [profile]);

  const set = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));
  const useMainNumber = () => setForm((prev) => ({ ...prev, support_phone: profile?.phone || "" }));

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    const support = form.support_phone.replace(/\D/g, "").replace(/^880/, "0");
    const whatsapp = form.whatsapp_number.replace(/\D/g, "").replace(/^880/, "0");
    if (support && !BD_PHONE.test(support)) return setError("সঠিক ১১ ডিজিটের সাপোর্ট নাম্বার দিন (যেমন: 017XXXXXXXX)।");
    if (whatsapp && !BD_PHONE.test(whatsapp)) return setError("সঠিক ১১ ডিজিটের WhatsApp নাম্বার দিন।");
    if (form.show_support_on_invoice === null) return setError("সাপোর্ট নাম্বার ইনভয়েসে দেখাবেন কিনা নির্বাচন করুন।");
    if (form.show_support_on_invoice && !support) return setError("ইনভয়েসে দেখাতে চাইলে সাপোর্ট নাম্বার দিন।");
    try {
      const res = await save({ support_phone: support, whatsapp_number: whatsapp, show_support_on_invoice: form.show_support_on_invoice }).unwrap();
      toast.success(res?.message || "সেভ হয়েছে");
    } catch (err) {
      const msg = err?.data?.message || "সেভ করা যায়নি";
      setError(msg);
      toast.error(msg);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2">
        <ReadOnly label="লগইন মোবাইল নাম্বার" value={profile?.phone} />
        <ReadOnly label="লগইন ইমেইল" value={profile?.email} />
      </div>
      <p className="-mt-2 text-[11px] text-gray-400">লগইন নাম্বার বা ইমেইল বদলাতে আমাদের সাপোর্টে যোগাযোগ করুন।</p>

      <div>
        <label htmlFor="pf-support" className="block text-sm font-semibold text-gray-800">সাপোর্ট নাম্বার</label>
        <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">
          আপনার সাপোর্ট নাম্বার। যেটা সব সময় অ্যাক্টিভ থাকে বা যে নাম্বারে আপনাকে সব সময় পাওয়া যাবে। হোয়াটসঅ্যাপ থাকলে ভালো।
          আপনার যদি বিকল্প নাম্বার না থাকে, মেইন নাম্বারটিও এখানে সেট করতে পারবেন।
        </p>
        <div className="mt-1.5 flex gap-2">
          <input id="pf-support" type="tel" inputMode="numeric" value={form.support_phone} onChange={set("support_phone")} placeholder="017XXXXXXXX" className={field} />
          {profile?.phone && (
            <button type="button" onClick={useMainNumber} className="shrink-0 rounded-lg border border-gray-300 px-3 text-xs font-semibold text-gray-600 hover:bg-gray-50">
              মেইন নাম্বার দিন
            </button>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="pf-whatsapp" className="block text-sm font-semibold text-gray-800">WhatsApp নাম্বার</label>
        <input id="pf-whatsapp" type="tel" inputMode="numeric" value={form.whatsapp_number} onChange={set("whatsapp_number")} placeholder="017XXXXXXXX" className={`${field} mt-1.5`} />
      </div>

      <fieldset>
        <legend className="block text-sm font-semibold text-gray-800">
          সাপোর্ট নাম্বার ইনভয়েসে দেখাবেন? <span className="text-red-500">*</span>
        </legend>
        <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">
          হ্যাঁ দিলে আপনার সাপোর্ট নাম্বারটি ইনভয়েসে বিকল্প নাম্বার হিসেবে সেট করা হবে। ডেলিভারিম্যান কাস্টমারকে কল করে না পেলে আপনার
          নাম্বারে কল করবে। এতে রিটার্ন কমবে।
        </p>
        <div className="mt-2 flex gap-2">
          {[
            { value: true, label: "হ্যাঁ" },
            { value: false, label: "না" },
          ].map((opt) => (
            <label
              key={opt.label}
              className={`flex cursor-pointer items-center gap-2 rounded-lg border-2 px-4 py-2 text-sm font-semibold ${
                form.show_support_on_invoice === opt.value ? "border-[#158E72] bg-emerald-50 text-emerald-900" : "border-gray-200 text-gray-600"
              }`}
            >
              <input
                type="radio"
                name="show_support_on_invoice"
                checked={form.show_support_on_invoice === opt.value}
                onChange={() => setForm((prev) => ({ ...prev, show_support_on_invoice: opt.value }))}
                className="accent-[#158E72]"
              />
              {opt.label}
            </label>
          ))}
        </div>
      </fieldset>

      {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">⚠️ {error}</p>}

      <button
        type="submit"
        disabled={isLoading}
        className="inline-flex items-center gap-2 rounded-lg bg-[#158E72] px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
      >
        {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
        সেভ করুন
      </button>
    </form>
  );
};

export default ProfileContactTab;
