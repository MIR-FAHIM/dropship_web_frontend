import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Landmark, Smartphone, Pencil, Trash2, Loader2, X } from "lucide-react";
import {
  useAddUserBankAccountMutation,
  useGetUserBankAccountQuery,
  useGetPaymentMethodsQuery,
  useUpdateUserBankAccountMutation,
  useDeleteUserBankAccountMutation,
} from "../../../redux/features/accounting";
import { track } from "../../../utils/activityTracker";

const EMPTY = { payment_method_id: "", bank_name: "", acc_name: "", account_no: "", branch: "", route: "" };
const field = "w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#158E72] focus:border-transparent";
const isBankMethod = (m) => !!m && (String(m.type || "").toLowerCase() === "bank" || String(m.name || "").toLowerCase().includes("bank"));

const Label = ({ htmlFor, children, required }) => (
  <label htmlFor={htmlFor} className="block text-sm font-semibold text-gray-800 mb-1">
    {children} {required && <span className="text-red-500">*</span>}
  </label>
);

/** Profile → Withdrawal Bank/MFS (also /app/add-payment-account): where withdrawals are paid. */
const AddPaymentAccount = () => {
  const userId = localStorage.getItem("userId");
  const { data: methodsData, isLoading: methodsLoading } = useGetPaymentMethodsQuery();
  const { data: accountsData, isLoading: accountsLoading } = useGetUserBankAccountQuery(userId, { skip: !userId });
  const [addAccount, { isLoading: adding }] = useAddUserBankAccountMutation();
  const [updateAccount, { isLoading: updating }] = useUpdateUserBankAccountMutation();
  const [deleteAccount, { isLoading: deleting }] = useDeleteUserBankAccountMutation();

  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  const methods = (methodsData?.data || []).filter((m) => m.is_active === undefined || Number(m.is_active) === 1 || m.is_active === true);
  const method = methods.find((m) => String(m.id) === String(form.payment_method_id));
  const isBank = isBankMethod(method);
  const accounts = useMemo(() => (accountsData?.data || []).filter((a) => a.is_active), [accountsData]);

  const set = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));
  const reset = () => {
    setForm(EMPTY);
    setEditingId(null);
    setError("");
  };

  const startEdit = (acc) => {
    setEditingId(acc.id);
    setError("");
    setForm({
      payment_method_id: String(acc.payment_method_id || ""),
      bank_name: isBankMethod(acc.payment_method) ? acc.bank_name || "" : "",
      acc_name: acc.acc_name || "",
      account_no: acc.account_no || "",
      branch: acc.branch || "",
      route: acc.route || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!method) return setError("পেমেন্ট মেথড নির্বাচন করুন।");
    if (isBank) {
      if (!form.bank_name.trim()) return setError("ব্যাংকের নাম দিন।");
      if (!form.acc_name.trim()) return setError("অ্যাকাউন্টের নাম (অ্যাকাউন্ট হোল্ডারের নাম) দিন।");
      if (!/^[0-9\- ]{6,30}$/.test(form.account_no.trim())) return setError("সঠিক ব্যাংক অ্যাকাউন্ট নম্বর দিন (শুধু সংখ্যা)।");
    } else {
      const mobile = form.account_no.replace(/\D/g, "").replace(/^880/, "0");
      if (!/^01[3-9]\d{8}$/.test(mobile)) return setError(`সঠিক ১১ ডিজিটের ${method.name} নম্বর দিন (যেমন: 017XXXXXXXX)।`);
    }
    const body = {
      payment_method_id: method.id,
      account_no: form.account_no.trim(),
      acc_name: form.acc_name.trim(),
      ...(isBank ? { bank_name: form.bank_name.trim(), branch: form.branch.trim(), route: form.route.trim() } : {}),
    };
    try {
      const res = editingId ? await updateAccount({ id: editingId, ...body }).unwrap() : await addAccount(body).unwrap();
      track(editingId ? "payment_account.edit" : "payment_account.add", { value: body?.bank_name || body?.method });
      toast.success(res?.message || (editingId ? "অ্যাকাউন্ট আপডেট হয়েছে" : "অ্যাকাউন্ট যোগ হয়েছে"));
      reset();
    } catch (err) {
      const msg = err?.data?.message || "সেভ করা যায়নি";
      setError(msg);
      toast.error(msg);
    }
  };

  const remove = async (acc) => {
    if (!window.confirm(`${acc.bank_name} (${acc.account_no}) অ্যাকাউন্টটি মুছে ফেলবেন?`)) return;
    try {
      const res = await deleteAccount(acc.id).unwrap();
      track("payment_account.delete", { value: acc.bank_name });
      toast.success(res?.message || "মুছে ফেলা হয়েছে");
      if (editingId === acc.id) reset();
    } catch (err) {
      toast.error(err?.data?.message || "মুছে ফেলা যায়নি");
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <form onSubmit={submit} className="space-y-4 rounded-xl border border-gray-200 bg-white p-4 sm:p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900">{editingId ? "অ্যাকাউন্ট এডিট করুন" : "উত্তোলনের অ্যাকাউন্ট যোগ করুন"}</h2>
          {editingId && (
            <button type="button" onClick={reset} className="inline-flex items-center gap-1 text-xs font-semibold text-gray-500 hover:text-gray-800">
              <X className="h-3.5 w-3.5" /> বাতিল
            </button>
          )}
        </div>

        <div>
          <Label htmlFor="pa-method" required>পেমেন্ট মেথড</Label>
          <select
            id="pa-method"
            value={form.payment_method_id}
            onChange={(e) => setForm((prev) => ({ ...prev, payment_method_id: e.target.value }))}
            disabled={methodsLoading}
            className={field}
          >
            <option value="">নির্বাচন করুন</option>
            {methods.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
                {m.type ? ` (${m.type})` : ""}
              </option>
            ))}
          </select>
        </div>

        {method && isBank && (
          <>
            <div>
              <Label htmlFor="pa-bank" required>ব্যাংকের নাম</Label>
              <input id="pa-bank" value={form.bank_name} onChange={set("bank_name")} placeholder="যেমন: Dutch-Bangla Bank" className={field} />
            </div>
            <div>
              <Label htmlFor="pa-accname" required>অ্যাকাউন্টের নাম</Label>
              <input id="pa-accname" value={form.acc_name} onChange={set("acc_name")} placeholder="ব্যাংকে যে নামে অ্যাকাউন্ট খোলা" className={field} />
            </div>
            <div>
              <Label htmlFor="pa-accno" required>অ্যাকাউন্ট নম্বর</Label>
              <input id="pa-accno" inputMode="numeric" value={form.account_no} onChange={set("account_no")} className={field} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="pa-branch">ব্রাঞ্চ</Label>
                <input id="pa-branch" value={form.branch} onChange={set("branch")} className={field} />
              </div>
              <div>
                <Label htmlFor="pa-route">রাউটিং নম্বর</Label>
                <input id="pa-route" inputMode="numeric" value={form.route} onChange={set("route")} className={field} />
              </div>
            </div>
          </>
        )}

        {method && !isBank && (
          <>
            <div>
              <Label htmlFor="pa-mobile" required>{method.name} নম্বর</Label>
              <input id="pa-mobile" type="tel" inputMode="numeric" value={form.account_no} onChange={set("account_no")} placeholder="017XXXXXXXX" className={field} />
            </div>
            <div>
              <Label htmlFor="pa-mfsname">অ্যাকাউন্টের নাম</Label>
              <input id="pa-mfsname" value={form.acc_name} onChange={set("acc_name")} placeholder="যে নামে অ্যাকাউন্ট রেজিস্টার করা (ঐচ্ছিক)" className={field} />
            </div>
          </>
        )}

        {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">⚠️ {error}</p>}

        <button
          type="submit"
          disabled={adding || updating || !method}
          className="inline-flex items-center gap-2 rounded-lg bg-[#158E72] px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
        >
          {(adding || updating) && <Loader2 className="h-4 w-4 animate-spin" />}
          {editingId ? "আপডেট করুন" : "যোগ করুন"}
        </button>
      </form>

      <div className="rounded-xl border border-gray-200 bg-white p-4 sm:p-5">
        <h2 className="mb-3 text-lg font-bold text-gray-900">আপনার উত্তোলনের অ্যাকাউন্টসমূহ</h2>
        {accountsLoading ? (
          <p className="text-sm text-gray-400">লোড হচ্ছে…</p>
        ) : accounts.length === 0 ? (
          <p className="text-sm text-gray-500">কোনো অ্যাকাউন্ট যোগ করা হয়নি।</p>
        ) : (
          <ul className="space-y-2.5">
            {accounts.map((acc) => {
              const bank = isBankMethod(acc.payment_method) || String(acc.type || "").toLowerCase() === "bank";
              return (
                <li key={acc.id} className={`flex items-start gap-3 rounded-lg border p-3 ${editingId === acc.id ? "border-[#158E72] bg-emerald-50/40" : "border-gray-200"}`}>
                  <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${bank ? "bg-blue-50 text-blue-600" : "bg-pink-50 text-pink-600"}`}>
                    {bank ? <Landmark className="h-4 w-4" /> : <Smartphone className="h-4 w-4" />}
                  </div>
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="font-bold text-gray-900">
                      {acc.bank_name}
                      {acc.payment_method?.name && acc.payment_method.name !== acc.bank_name && (
                        <span className="ml-1 text-xs font-normal text-gray-400">({acc.payment_method.name})</span>
                      )}
                    </p>
                    <p className="font-mono text-gray-700">{acc.account_no}</p>
                    <p className="text-xs text-gray-500">
                      {acc.acc_name || "নাম দেওয়া হয়নি"}
                      {acc.branch ? ` · ব্রাঞ্চ: ${acc.branch}` : ""}
                      {acc.route ? ` · রাউটিং: ${acc.route}` : ""}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <button type="button" onClick={() => startEdit(acc)} className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-800" aria-label="Edit">
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button type="button" onClick={() => remove(acc)} disabled={deleting} className="rounded-lg p-2 text-red-500 hover:bg-red-50" aria-label="Remove">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
};

export default AddPaymentAccount;
