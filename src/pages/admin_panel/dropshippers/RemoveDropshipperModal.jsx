import PropTypes from "prop-types";
import { useState } from "react";
import { AlertTriangle, Archive, CheckCircle2, Loader2, ShieldAlert, Trash2, X } from "lucide-react";
import { toast } from "react-toastify";
import { useGetDropshipperRemovalCheckQuery, useRemoveDropshipperMutation } from "../../../redux/features/user";

/**
 * Admin → Dropshippers → মুছুন. The server decides the action:
 *  - no orders / money history → "deleted": the account and all its data are removed for good;
 *  - money history → "closed": login blocked, personal data wiped, orders and money rows kept.
 * The admin must give a reason and type the dropshipper's phone number to confirm.
 */
const tk = (n) => `৳${Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

const List = ({ title, items, tone, empty }) => (
  <div className={`rounded-xl border p-3 ${tone}`}>
    <div className="mb-1.5 text-xs font-bold">{title}</div>
    {items.length ? (
      <ul className="space-y-1 text-xs">
        {items.map(([label, count]) => (
          <li key={label} className="flex justify-between gap-2">
            <span>{label}</span>
            {count != null && <span className="font-mono font-semibold">{count}</span>}
          </li>
        ))}
      </ul>
    ) : (
      <p className="text-xs opacity-80">{empty}</p>
    )}
  </div>
);

List.propTypes = { title: PropTypes.string, items: PropTypes.array, tone: PropTypes.string, empty: PropTypes.string };

export default function RemoveDropshipperModal({ user, onClose }) {
  const { data, isLoading, isError, error } = useGetDropshipperRemovalCheckQuery(user.id);
  const [removeDropshipper, { isLoading: isRemoving }] = useRemoveDropshipperMutation();
  const [reason, setReason] = useState("");
  const [typed, setTyped] = useState("");

  const c = data?.data;
  const isDelete = c?.mode === "deleted";
  const withCount = (group) => Object.values(group || {}).filter((v) => v.count > 0).map((v) => [v.label, v.count]);
  const accountItems = withCount(c?.account);
  const moneyItems = withCount(c?.money);
  const confirmOk = c && typed.trim() === c.confirm_text;
  const reasonOk = reason.trim().length >= 5;
  const canSubmit = c?.can_remove && confirmOk && reasonOk && !isRemoving;

  const close = () => !isRemoving && onClose();

  const submit = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;
    try {
      const res = await removeDropshipper({ id: user.id, confirm_text: typed.trim(), reason: reason.trim() }).unwrap();
      toast.success(res?.data?.mode === "deleted" ? "ড্রপশিপার সম্পূর্ণ মুছে ফেলা হয়েছে" : "ড্রপশিপারের অ্যাকাউন্ট বন্ধ করা হয়েছে");
      onClose();
    } catch (err) {
      toast.error(err?.data?.message || "মুছে ফেলা যায়নি");
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(event) => event.target === event.currentTarget && close()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="remove-dropshipper-title"
    >
      <form onSubmit={submit} className="flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b px-5 py-4">
          <div>
            <h2 id="remove-dropshipper-title" className="flex items-center gap-2 text-base font-bold text-gray-900">
              <Trash2 className="h-5 w-5 text-red-600" /> ড্রপশিপার মুছে ফেলুন
            </h2>
            <p className="mt-0.5 text-xs text-gray-500">
              {user.name} · {user.phone || "ফোন নেই"} · ID #{user.id}
            </p>
          </div>
          <button type="button" onClick={close} disabled={isRemoving} aria-label="বন্ধ করুন" className="rounded-lg p-2 text-gray-500 hover:bg-gray-100">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
          {isLoading && (
            <div className="flex items-center justify-center gap-2 py-10 text-sm text-gray-500">
              <Loader2 className="h-4 w-4 animate-spin" /> এই ড্রপশিপারের তথ্য যাচাই করা হচ্ছে...
            </div>
          )}

          {isError && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error?.data?.message || "তথ্য আনা যায়নি।"}</div>
          )}

          {c && (
            <>
              {/* What will happen */}
              <div className={`flex gap-3 rounded-xl border px-4 py-3 ${isDelete ? "border-red-200 bg-red-50 text-red-900" : "border-amber-200 bg-amber-50 text-amber-900"}`}>
                {isDelete ? <Trash2 className="mt-0.5 h-5 w-5 shrink-0" /> : <Archive className="mt-0.5 h-5 w-5 shrink-0" />}
                <div className="text-sm">
                  <div className="font-bold">{isDelete ? "সম্পূর্ণ মুছে ফেলা হবে" : "অ্যাকাউন্ট বন্ধ করা হবে"}</div>
                  <p className="mt-0.5 text-xs leading-relaxed">
                    {isDelete
                      ? "এই ড্রপশিপারের কোনো অর্ডার বা টাকার লেনদেন নেই। অ্যাকাউন্ট ও এর সব তথ্য চিরতরে মুছে যাবে — আর ফেরত আনা যাবে না।"
                      : "এই ড্রপশিপারের অর্ডার ও টাকার হিসাব আছে, তাই হিসাব ঠিক রাখতে সেগুলো থেকে যাবে। লগইন চিরতরে বন্ধ হবে, নাম, ফোন, ইমেইল ও ব্যাংক তথ্য মুছে যাবে, আর তালিকা থেকে সরে যাবে। আবার চালু করা যাবে না।"}
                  </p>
                </div>
              </div>

              {c.already_closed && (
                <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-700">এই অ্যাকাউন্ট আগেই বন্ধ করা হয়েছে।</div>
              )}

              {/* What stops a close */}
              {c.blockers?.length > 0 && (
                <div className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-rose-900">
                  <div className="flex items-center gap-2 text-sm font-bold">
                    <ShieldAlert className="h-4 w-4" /> আগে এগুলো মিটিয়ে নিন
                  </div>
                  <ul className="mt-1.5 list-disc space-y-0.5 pl-5 text-xs">
                    {c.blockers.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-2">
                <List
                  title="যা মুছে যাবে"
                  tone="border-red-200 bg-white text-red-900"
                  items={[...accountItems, ...(isDelete ? [["সব কার্যকলাপ, লগ ও টিকেট", null], ["অ্যাকাউন্ট নিজেই", null]] : [["নাম, ফোন, ইমেইল, ঠিকানা", null]])]}
                  empty="—"
                />
                <List
                  title="যা থেকে যাবে"
                  tone="border-emerald-200 bg-white text-emerald-900"
                  items={isDelete ? [] : moneyItems}
                  empty={isDelete ? "কিছুই না — অ্যাকাউন্ট পুরো মুছে যাবে।" : "—"}
                />
              </div>

              {!isDelete && (
                <p className="text-xs text-gray-500">
                  ওয়ালেট ব্যালেন্স: <b className="font-mono text-gray-800">{tk(c.balance?.net_balance)}</b>
                  {Number(c.balance?.pending_reserved) > 0 && <> · উইথড্রতে আটকে আছে {tk(c.balance.pending_reserved)}</>}
                </p>
              )}

              {c.can_remove && (
                <>
                  <label className="block">
                    <span className="text-xs font-semibold text-gray-700">কারণ (অডিট লগে থাকবে)</span>
                    <textarea
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      rows={2}
                      maxLength={500}
                      placeholder="যেমন: ড্রপশিপার নিজে অ্যাকাউন্ট মুছতে বলেছেন / ভুয়া অ্যাকাউন্ট"
                      className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-red-400 focus:outline-none focus:ring-1 focus:ring-red-400"
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs font-semibold text-gray-700">
                      নিশ্চিত করতে লিখুন: <span className="select-all rounded bg-gray-100 px-1.5 py-0.5 font-mono text-gray-900">{c.confirm_text}</span>
                    </span>
                    <div className="relative mt-1">
                      <input
                        value={typed}
                        onChange={(e) => setTyped(e.target.value)}
                        autoComplete="off"
                        inputMode="numeric"
                        className={`w-full rounded-lg border px-3 py-2 font-mono text-sm focus:outline-none focus:ring-1 ${confirmOk ? "border-emerald-400 focus:ring-emerald-400" : "border-gray-300 focus:border-red-400 focus:ring-red-400"}`}
                      />
                      {confirmOk && <CheckCircle2 className="absolute right-2.5 top-2.5 h-4 w-4 text-emerald-600" />}
                    </div>
                  </label>
                </>
              )}
            </>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 border-t bg-gray-50 px-5 py-3">
          <span className="flex items-center gap-1.5 text-[11px] text-gray-500">
            <AlertTriangle className="h-3.5 w-3.5 text-amber-500" /> এই কাজ ফেরানো যাবে না
          </span>
          <div className="flex gap-2">
            <button type="button" onClick={close} disabled={isRemoving} className="rounded-lg border bg-white px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
              বাতিল
            </button>
            {c?.can_remove && (
              <button
                type="submit"
                disabled={!canSubmit}
                className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-40"
                style={{ backgroundColor: "#dc2626", color: "#ffffff" }}
              >
                {isRemoving ? <Loader2 className="h-4 w-4 animate-spin" /> : isDelete ? <Trash2 className="h-4 w-4" /> : <Archive className="h-4 w-4" />}
                {isDelete ? "চিরতরে মুছুন" : "অ্যাকাউন্ট বন্ধ করুন"}
              </button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}

RemoveDropshipperModal.propTypes = {
  user: PropTypes.shape({ id: PropTypes.number.isRequired, name: PropTypes.string, phone: PropTypes.string }).isRequired,
  onClose: PropTypes.func.isRequired,
};
