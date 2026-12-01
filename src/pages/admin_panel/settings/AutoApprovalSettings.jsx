import { Loader2, ShieldCheck, Megaphone, Store, Truck } from "lucide-react";
import { toast } from "sonner";
import { useGetAutoApprovalQuery, useUpdateAutoApprovalMutation } from "../../../redux/features/adminSettings";

const ROLES = [
  {
    key: "marketer",
    icon: Megaphone,
    title: "মার্কেটার (Partner)",
    hint: "চালু থাকলে নতুন পার্টনার আবেদন করার সাথে সাথে লগইন করতে পারবে।",
  },
  {
    key: "dropshipper",
    icon: Truck,
    title: "ড্রপশিপার",
    hint: "চালু থাকলে নতুন ড্রপশিপার রেজিস্ট্রেশনের পরই লগইন করতে পারবে।",
  },
  {
    key: "supplier",
    icon: Store,
    title: "সাপ্লায়ার (Vendor)",
    hint: "চালু থাকলে নতুন সাপ্লায়ারের অ্যাকাউন্ট ও শপ সাথে সাথে সক্রিয় হবে।",
  },
];

/**
 * Three switches: new marketers / dropshippers / suppliers sign in without waiting for an admin.
 * Turning a switch on also lets accounts already waiting for review sign in at their next login.
 * Accounts an admin deactivated or rejected are never reopened.
 */
const AutoApprovalSettings = () => {
  const { data, isLoading, isError, refetch } = useGetAutoApprovalQuery();
  const [update, { isLoading: saving, originalArgs }] = useUpdateAutoApprovalMutation();
  const settings = data?.data || {};
  const waiting = settings.waiting || {};

  const toggle = async (key) => {
    const next = !settings[key];
    if (next && waiting[key] > 0 && !window.confirm(
      `${waiting[key]} টি অ্যাকাউন্ট এখন অনুমোদনের অপেক্ষায় আছে। চালু করলে তারা পরের লগইনে সরাসরি ঢুকতে পারবে। চালু করবেন?`
    )) return;
    try {
      await update({ [key]: next }).unwrap();
      toast.success(next ? "অটো অনুমোদন চালু হয়েছে" : "অটো অনুমোদন বন্ধ হয়েছে");
      refetch();
    } catch (err) {
      toast.error(err?.data?.message || "সেভ করা যায়নি");
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <div className="mb-4 flex items-center gap-2 border-b border-gray-100 pb-2">
        <ShieldCheck className="h-4 w-4 text-red-600" />
        <h3 className="text-sm font-semibold text-red-600 uppercase tracking-wide">অটো অনুমোদন (Auto approval)</h3>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-6"><Loader2 className="h-6 w-6 animate-spin text-gray-400" /></div>
      ) : isError ? (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          সেটিংস লোড করা যায়নি।{" "}
          <button type="button" onClick={refetch} className="font-semibold underline">আবার চেষ্টা করুন</button>
        </div>
      ) : (
        <ul className="divide-y divide-gray-100">
          {ROLES.map(({ key, icon: Icon, title, hint }) => {
            const on = Boolean(settings[key]);
            const busy = saving && originalArgs && key in originalArgs;
            return (
              <li key={key} className="flex items-center justify-between gap-4 py-3">
                <div className="flex min-w-0 items-start gap-3">
                  <span className={`mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-lg ${on ? "bg-emerald-50 text-emerald-600" : "bg-gray-100 text-gray-500"}`}>
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p id={`auto-${key}-label`} className="text-sm font-semibold text-gray-800">{title}</p>
                    <p className="mt-0.5 text-xs text-gray-500">{hint}</p>
                    {waiting[key] > 0 && (
                      <p className="mt-1 text-xs font-medium text-amber-700">অপেক্ষায়: {waiting[key]} টি অ্যাকাউন্ট</p>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={on}
                  aria-labelledby={`auto-${key}-label`}
                  disabled={saving}
                  onClick={() => toggle(key)}
                  className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:opacity-60 ${on ? "bg-emerald-500" : "bg-gray-300"}`}
                >
                  <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${on ? "translate-x-6" : "translate-x-1"}`} />
                  {busy && <Loader2 className="absolute -right-6 h-4 w-4 animate-spin text-gray-400" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <p className="mt-3 text-[11px] text-gray-500">
        বন্ধ থাকলে নতুন অ্যাকাউন্ট অ্যাডমিনের অনুমোদনের পর লগইন করতে পারবে। অ্যাডমিন যে অ্যাকাউন্ট বন্ধ বা বাতিল করেছে তা কখনো নিজে থেকে চালু হবে না।
      </p>
    </div>
  );
};

export default AutoApprovalSettings;
