import { useState } from "react";
import { BadgeCheck, ShieldOff } from "lucide-react";
import { toast } from "sonner";
import { useSetDropshipperFlagsMutation } from "../../../redux/features/user";

const formatDate = (value) => {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d.toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
};

const Switch = ({ checked, disabled, onChange, label }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    disabled={disabled}
    onClick={onChange}
    className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition disabled:opacity-50 ${
      checked ? "bg-emerald-500" : "bg-gray-300"
    }`}
  >
    <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${checked ? "translate-x-5" : "translate-x-0.5"}`} />
  </button>
);

/**
 * Admin switches on a dropshipper:
 *  - Verified badge (tick): shown next to their name across the panel.
 *  - Reliability deposit off: no 60/130 deposit on their orders, even before 5 completed orders.
 */
const DropshipperAdminSwitches = ({ user }) => {
  const [setFlags, { isLoading }] = useSetDropshipperFlagsMutation();
  const [busy, setBusy] = useState(null);

  if (!user) return null;
  const verified = Boolean(user.is_verified);
  const exempt = Boolean(user.advance_exempt);

  const change = async (field, value) => {
    if (field === "advance_exempt" && value) {
      const ok = window.confirm(
        "এই ড্রপশিপারের অর্ডারে আর রিলায়েবিলিটি ব্যালেন্স (৳৬০/১৩০) লাগবে না।\n\n" +
          "যেসব খোলা অর্ডারে ডিপোজিট এখনো পরিশোধ হয়নি, সেগুলোর ডিপোজিটও বাতিল হবে। চালিয়ে যাবেন?"
      );
      if (!ok) return;
    }
    setBusy(field);
    try {
      const res = await setFlags({ id: user.id, [field]: value }).unwrap();
      const waived = res?.data?.waived_deposit_orders || [];
      if (field === "is_verified") {
        toast.success(value ? "ভেরিফায়েড ব্যাজ দেওয়া হয়েছে" : "ভেরিফায়েড ব্যাজ সরানো হয়েছে");
      } else if (value) {
        toast.success(
          "রিলায়েবিলিটি ব্যালেন্স বন্ধ করা হয়েছে" + (waived.length ? ` · ${waived.length}টি অর্ডারের অপেক্ষমাণ ডিপোজিট বাতিল: ${waived.join(", ")}` : "")
        );
      } else {
        toast.success("রিলায়েবিলিটি ব্যালেন্স আবার চালু করা হয়েছে");
      }
    } catch (err) {
      toast.error(err?.data?.message || "পরিবর্তন করা যায়নি");
    } finally {
      setBusy(null);
    }
  };

  return (
    <section className="grid gap-3 sm:grid-cols-2">
      <div className={`flex items-start gap-3 rounded-2xl border p-4 shadow-sm ${verified ? "border-sky-200 bg-sky-50/60" : "border-gray-200 bg-white"}`}>
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${verified ? "bg-sky-100 text-sky-600" : "bg-gray-100 text-gray-400"}`}>
          <BadgeCheck className={`h-5 w-5 ${verified ? "fill-sky-500 text-white" : ""}`} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-gray-900">ভেরিফায়েড ড্রপশিপার (Verified badge)</p>
          <p className="mt-0.5 text-xs text-gray-500">
            {verified
              ? `ভেরিফায়েড${formatDate(user.verified_at) ? ` · ${formatDate(user.verified_at)}` : ""}। নামের পাশে নীল টিক দেখাবে।`
              : "টিক দিলে এই ড্রপশিপারের নামের পাশে ভেরিফায়েড ব্যাজ দেখাবে।"}
          </p>
        </div>
        <Switch
          label="Verified badge"
          checked={verified}
          disabled={isLoading && busy === "is_verified"}
          onChange={() => change("is_verified", !verified)}
        />
      </div>

      <div className={`flex items-start gap-3 rounded-2xl border p-4 shadow-sm ${exempt ? "border-amber-200 bg-amber-50/60" : "border-gray-200 bg-white"}`}>
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${exempt ? "bg-amber-100 text-amber-700" : "bg-gray-100 text-gray-400"}`}>
          <ShieldOff className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-gray-900">রিলায়েবিলিটি ব্যালেন্স (৫ অর্ডার ডিপোজিট)</p>
          <p className="mt-0.5 text-xs text-gray-500">
            {exempt
              ? `বন্ধ — এই ড্রপশিপারের অর্ডারে কোনো ডিপোজিট লাগবে না${formatDate(user.advance_exempt_at) ? ` (${formatDate(user.advance_exempt_at)} থেকে)` : ""}।`
              : "চালু — প্রথম ৫টি সম্পন্ন অর্ডার পর্যন্ত প্রতি অর্ডারে ৳৬০/১৩০ ডিপোজিট লাগবে।"}
          </p>
        </div>
        <Switch
          label="Reliability deposit required"
          checked={!exempt}
          disabled={isLoading && busy === "advance_exempt"}
          onChange={() => change("advance_exempt", !exempt)}
        />
      </div>
    </section>
  );
};

export default DropshipperAdminSwitches;
