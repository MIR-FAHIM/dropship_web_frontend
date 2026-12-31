import { useState } from "react";
import PropTypes from "prop-types";
import { Loader2, Upload } from "lucide-react";
import { toast } from "sonner";
import { useSavePayoutSlipMutation } from "../../redux/features/marketerSafety";
import { FILE_TYPES, readyToUpload } from "../../utils/privateFile.utils";
import { taka } from "../freelance/adExpert";
import { makeT } from "../freelance/freelanceData";
import PrivateFile from "./PrivateFile";

/** Every payment to one marketer: date and time, amount, for which job, transaction number, slip. Admins can add the slip. */
const STATUS = { paid: ["Paid", "পরিশোধিত", "bg-emerald-100 text-emerald-800"], returned: ["Given back", "ফেরত দেওয়া", "bg-amber-100 text-amber-900"], removed: ["Removed", "বাদ", "bg-gray-200 text-gray-700"] };
const METHODS = { bkash: "bKash", nagad: "Nagad", rocket: "Rocket", bank: "Bank", bank_transfer: "Bank", cash: "Cash" };
const when = (iso) => (iso ? new Date(iso).toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—");

function AddSlip({ row }) {
  const [save, { isLoading }] = useSavePayoutSlipMutation();
  const [busy, setBusy] = useState(false);
  const pick = async (e) => {
    const el = e.target;
    const picked = el.files?.[0];
    if (!picked) return;
    setBusy(true);
    const slip = await readyToUpload(picked);
    setBusy(false);
    el.value = "";
    if (!slip) { toast.error("This file is larger than 2 MB. Choose a smaller one."); return; }
    try { await save({ kind: row.kind, id: row.id, slip }).unwrap(); toast.success("Slip saved."); } catch (err) { toast.error(err?.data?.message || "Could not save."); }
  };
  return (
    <label className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 focus-within:ring-2 focus-within:ring-teal-500 hover:bg-gray-50 ${busy || isLoading ? "pointer-events-none opacity-50" : ""}`}>
      {busy || isLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}{row.has_slip ? "Replace slip" : "Add slip"}
      <input type="file" accept={FILE_TYPES} onChange={pick} className="sr-only" aria-label="Payment slip" />
    </label>
  );
}
AddSlip.propTypes = { row: PropTypes.object.isRequired };

export default function PayoutList({ rows, admin = false, lang = "en" }) {
  const t = makeT(lang);
  if (!rows.length) return <p className="py-8 text-center text-sm text-gray-600">{t("No payments yet.", "এখনো কোনো পেমেন্ট নেই।")}</p>;
  return (
    <ul className="divide-y divide-gray-100">{rows.map((r) => {
      const [en, bn, cls] = STATUS[r.status];
      return (
        <li key={`${r.kind}-${r.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3 text-xs text-gray-700">
          <div className="min-w-0 flex-1 basis-56">
            <p className="break-words text-sm font-semibold text-gray-900">{r.kind === "job" ? r.title || `#${r.hire_id}` : `${t("Commission", "কমিশন")} ${r.title}`}</p>
            {r.product_name && <p className="break-words">{r.product_name}</p>}
            <p className="text-gray-600">{when(r.date)}</p>
          </div>
          <div className="basis-40"><p>{METHODS[r.method] || r.method || "—"}</p><p className="break-all font-mono text-gray-900">{r.trx_id || "—"}</p></div>
          <p className={`text-base font-extrabold tabular-nums text-gray-900 ${r.status === "removed" ? "line-through" : ""}`}>{r.status === "returned" && "− "}{taka(r.amount, lang)}</p>
          <span className={`rounded px-2 py-0.5 text-[11px] font-bold ${cls}`}>{t(en, bn)}</span>
          <span className="flex flex-wrap gap-2">
            {r.has_slip && <PrivateFile path={`${admin ? "/admin/marketers" : "/marketer"}/payouts/${r.kind}/${r.id}/slip`} label={t("Slip", "স্লিপ")} />}
            {admin && r.status !== "removed" && <AddSlip row={r} />}
          </span>
        </li>
      );
    })}</ul>
  );
}
PayoutList.propTypes = { rows: PropTypes.array.isRequired, admin: PropTypes.bool, lang: PropTypes.string };
