import { useState } from "react";
import PropTypes from "prop-types";
import { Loader2, Wallet } from "lucide-react";
import { toast } from "sonner";
import { useGetDepositChargesQuery, useSaveDepositChargesMutation } from "../../../redux/features/marketerSafety";

/** What each payment method costs on top of a wallet recharge. The charge is ResellerBrain's money and never goes into the wallet. */
const field = "mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-normal text-gray-900";
const taka = (n) => `৳${Number(n).toLocaleString("en-US", { maximumFractionDigits: 2 })}`;

function ChargeForm({ start }) {
  const [rows, setRows] = useState(() => start.map((m) => ({ ...m, value: String(m.value), pay_to: m.pay_to || "" })));
  const [errors, setErrors] = useState({});
  const [save, { isLoading }] = useSaveDepositChargesMutation();
  const put = (i, change) => { setRows((all) => all.map((r, j) => (j === i ? { ...r, ...change } : r))); setErrors({}); };
  const submit = async (e) => {
    e.preventDefault();
    try {
      await save(rows.map(({ method, on, type, value, pay_to }) => ({ method, on, type, value: Number(value) || 0, pay_to }))).unwrap();
      setErrors({});
      toast.success("Saved. Dropshippers see the new charges now.");
    } catch (err) {
      setErrors(err?.data?.errors || {});
      toast.error(err?.data?.errors ? Object.values(err.data.errors).flat()[0] : err?.data?.message || "Could not save.");
    }
  };

  return (
    <form onSubmit={submit}>
      <ul className="divide-y divide-gray-100">{rows.map((r, i) => {
        const charge = r.type === "fixed" ? Number(r.value) || 0 : (1000 * (Number(r.value) || 0)) / 100;
        const error = errors[`methods.${i}.value`] || errors[`methods.${i}.pay_to`];
        return (
          <li key={r.method} className="space-y-3 py-4">
            <label className="flex w-fit cursor-pointer items-center gap-2 text-sm font-semibold text-gray-900">
              <input type="checkbox" checked={r.on} onChange={(e) => put(i, { on: e.target.checked })} className="h-4 w-4 accent-red-600" />{r.name}
              {!r.on && <span className="text-xs font-normal text-gray-500">Off, dropshippers do not see it</span>}
            </label>
            {r.on && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <label className="text-xs font-semibold text-gray-700">Charge type<select value={r.type} onChange={(e) => put(i, { type: e.target.value })} className={field}><option value="percent">Percent (%)</option><option value="fixed">Fixed amount (৳)</option></select></label>
                <label className="text-xs font-semibold text-gray-700">{r.type === "fixed" ? "Charge (৳)" : "Charge (%)"}<input type="number" min="0" max={r.type === "fixed" ? 10000 : 20} step="0.01" value={r.value} onChange={(e) => put(i, { value: e.target.value })} className={field} /></label>
                <label className="col-span-2 text-xs font-semibold text-gray-700">Pay to{r.bank && " *"}<textarea rows={2} maxLength={500} value={r.pay_to} onChange={(e) => put(i, { pay_to: e.target.value })} placeholder={r.bank ? "Bank, branch, account name, account no., routing no." : "Empty: our bKash number, as now"} className={field} /></label>
                <p className="col-span-2 text-xs text-gray-600 sm:col-span-4">For a recharge of ৳1,000 the dropshipper pays <b className="text-gray-900">{taka(1000 + charge)}</b>. {taka(1000)} goes into the wallet, {taka(charge)} is the charge.</p>
              </div>
            )}
            {error && <p role="alert" className="text-xs font-semibold text-red-700">{error[0]}</p>}
          </li>
        );
      })}</ul>
      <button type="submit" disabled={isLoading} className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50">{isLoading && <Loader2 className="h-4 w-4 animate-spin" />}Save charges</button>
    </form>
  );
}
ChargeForm.propTypes = { start: PropTypes.array.isRequired };

export default function DepositChargeSettings() {
  const { data, isLoading, isError, error, refetch } = useGetDepositChargesQuery();
  if (error?.status === 403) return null; // only accounts admins set this
  return (
    <div id="deposit-charges" className="scroll-mt-4 rounded-xl border border-gray-200 bg-white p-6">
      <div className="mb-1 flex items-center gap-2 border-b border-gray-100 pb-2">
        <Wallet className="h-4 w-4 text-red-600" />
        <h3 className="text-sm font-semibold uppercase tracking-wide text-red-600">রিচার্জের পেমেন্ট চার্জ (Payment charges)</h3>
      </div>
      <p className="text-xs text-gray-600">Added on top when a dropshipper recharges the wallet. It does not go into the wallet.</p>
      {isLoading ? <div className="flex justify-center py-6"><Loader2 className="h-6 w-6 animate-spin text-gray-400" /></div>
        : isError ? <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">Could not load. <button type="button" onClick={refetch} className="font-semibold underline">Try again</button></p>
        : <ChargeForm start={data.data} />}
    </div>
  );
}
