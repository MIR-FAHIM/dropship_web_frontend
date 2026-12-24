/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import { AlertTriangle, CheckCircle2, HandCoins, Loader2, Undo2, X } from "lucide-react";
import { useGetReturnChargesQuery, useReceiveReturnChargesMutation, useUndoReturnChargeReceiptMutation } from "../../../redux/features/returnCharges";

/**
 * Admin → Delivery → Return charges (?dropshipper=ID opens one dropshipper first).
 * CarryBee charged for a returned parcel and the admin decided the dropshipper pays. Here the admin marks that
 * money as received (bKash, Nagad, bank, cash, or taken from the wallet) and can undo a mistake.
 */
const tk = (n) => `৳${Number(n || 0).toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
const dhaka = (iso, time) => (iso ? new Date(iso).toLocaleString("en-GB", { timeZone: "Asia/Dhaka", day: "numeric", month: "short", year: "numeric", ...(time && { hour: "numeric", minute: "2-digit", hour12: true }) }) : "—");
const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });
const errMsg = (e) => Object.values(e?.data?.errors || {}).flat()[0] || e?.data?.message || "Request failed";

const METHODS = [["bkash", "bKash"], ["nagad", "Nagad"], ["rocket", "Rocket"], ["bank_transfer", "Bank"], ["cash", "Cash"], ["wallet", "Their wallet"]];
const methodName = (m) => (m === "wallet" ? "Wallet" : METHODS.find(([v]) => v === m)?.[1] || m);
const input = "w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-teal-500 focus:outline-none";

const Modal = ({ title, onClose, children }) => (
  <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center sm:p-4" onClick={onClose}>
    <div role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}
      className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-2xl bg-white p-4 shadow-xl sm:rounded-2xl sm:p-5">
      <div className="mb-3 flex items-start justify-between gap-3">
        <h2 className="text-base font-bold text-gray-900">{title}</h2>
        <button type="button" onClick={onClose} aria-label="Close" className="rounded p-1 text-gray-500 hover:bg-gray-100"><X className="h-5 w-5" /></button>
      </div>
      {children}
    </div>
  </div>
);

const ReceiveModal = ({ person, orders, onClose }) => {
  const [receive, { isLoading }] = useReceiveReturnChargesMutation();
  const [method, setMethod] = useState("bkash");
  const [trx, setTrx] = useState("");
  const [day, setDay] = useState(today());
  const [note, setNote] = useState("");
  const amount = Math.round(orders.reduce((s, o) => s + o.amount, 0) * 100) / 100;
  const held = orders.reduce((s, o) => s + o.deposit_held, 0);
  const wallet = method === "wallet";
  const short = wallet && amount > person.wallet_available;
  const needTrx = !wallet && method !== "cash";

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      await receive({
        dropshipper_id: person.id, order_ids: orders.map((o) => o.order_id), amount, payment_method: method,
        trx_id: wallet ? null : trx.trim() || null, received_on: wallet ? null : day, note: note.trim() || null,
      }).unwrap();
      toast.success(`${tk(amount)} marked as received`);
      onClose();
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  return (
    <Modal title="Return charge received" onClose={onClose}>
      <form onSubmit={onSubmit} className="space-y-3">
        <div className="rounded-lg bg-emerald-50 px-3 py-2">
          <div className="text-xs text-gray-700">{person.name} · {orders.length} order{orders.length > 1 ? "s" : ""}</div>
          <div className="text-2xl font-bold text-emerald-800">{tk(amount)}</div>
        </div>
        {held > 0 && (
          <div className="flex gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-gray-900">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <span>A deposit of <b>{tk(held)}</b> is still held for these orders. It was paid from their wallet and not given back. Take care not to charge them twice.</span>
          </div>
        )}
        <fieldset>
          <legend className="mb-1 text-xs font-semibold text-gray-700">How did the money come?</legend>
          <div className="grid grid-cols-3 gap-2">
            {METHODS.map(([v, l]) => (
              <button key={v} type="button" onClick={() => setMethod(v)} aria-pressed={method === v}
                className={`rounded-lg border px-2 py-2 text-xs font-semibold ${method === v ? "border-teal-600 bg-teal-600 text-white" : "border-gray-300 bg-white text-gray-800 hover:bg-gray-50"}`}>{l}</button>
            ))}
          </div>
        </fieldset>
        {wallet ? (
          <p className={`rounded-lg px-3 py-2 text-xs ${short ? "bg-rose-50 text-rose-800" : "bg-gray-50 text-gray-700"}`}>
            Available in their wallet: <b>{tk(person.wallet_available)}</b>. {short ? "That is not enough. Select fewer orders or choose another method." : `After this: ${tk(person.wallet_available - amount)}. They will see it in their wallet history.`}
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block text-xs font-semibold text-gray-700">Transaction ID{needTrx ? "" : " (optional)"}
              <input value={trx} onChange={(e) => setTrx(e.target.value)} maxLength={100} required={needTrx} className={`${input} mt-1 font-normal`} />
            </label>
            <label className="block text-xs font-semibold text-gray-700">Date received
              <input type="date" value={day} max={today()} onChange={(e) => setDay(e.target.value)} required className={`${input} mt-1 font-normal`} />
            </label>
          </div>
        )}
        <label className="block text-xs font-semibold text-gray-700">Note (optional)
          <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} className={`${input} mt-1 font-normal`} />
        </label>
        <button type="submit" disabled={isLoading || short}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50">
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
          {wallet ? `Take ${tk(amount)} from the wallet` : `Mark ${tk(amount)} as received`}
        </button>
      </form>
    </Modal>
  );
};

const UndoModal = ({ receipt, onClose }) => {
  const [undo, { isLoading }] = useUndoReturnChargeReceiptMutation();
  const [reason, setReason] = useState("");
  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      await undo({ id: receipt.id, reason: reason.trim() }).unwrap();
      toast.success("Payment undone");
      onClose();
    } catch (err) {
      toast.error(errMsg(err));
    }
  };
  return (
    <Modal title="Undo this payment?" onClose={onClose}>
      <form onSubmit={onSubmit} className="space-y-3">
        <p className="text-sm text-gray-700">
          {receipt.dropshipper.name} will give <b>{tk(receipt.amount)}</b> to admin again.{" "}
          {receipt.payment_method === "wallet" ? "The money goes back to their wallet." : "It is also taken out of the cashflow report."}
        </p>
        <label className="block text-xs font-semibold text-gray-700">Reason
          <input value={reason} onChange={(e) => setReason(e.target.value)} maxLength={500} required className={`${input} mt-1 font-normal`} />
        </label>
        <button type="submit" disabled={isLoading || !reason.trim()} className="w-full rounded-lg bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-50">Undo payment</button>
      </form>
    </Modal>
  );
};

const PersonCard = ({ person, focused }) => {
  const [off, setOff] = useState([]); // unticked order ids; everything starts ticked
  const [open, setOpen] = useState(false);
  const picked = person.orders.filter((o) => !off.includes(o.order_id));
  const total = picked.reduce((s, o) => s + o.amount, 0);
  const toggle = (id) => setOff((v) => (v.includes(id) ? v.filter((x) => x !== id) : [...v, id]));

  return (
    <section className={`rounded-xl border bg-white shadow-sm ${focused ? "border-teal-500 ring-1 ring-teal-500" : "border-gray-200"}`}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 p-4">
        <div className="min-w-0">
          <h2 className="truncate text-sm font-bold text-gray-900">{person.name}</h2>
          <p className="text-xs text-gray-600">will give admin <b className="text-emerald-700">{tk(person.amount)}</b> · wallet {tk(person.wallet_available)}</p>
        </div>
        <button type="button" onClick={() => setOpen(true)} disabled={!picked.length}
          className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50">
          <CheckCircle2 className="h-4 w-4" /> Received {tk(total)}
        </button>
      </div>
      {person.orders.length > 1 && <label className="flex cursor-pointer items-center gap-3 px-4 pt-3 text-xs font-semibold text-gray-700">
        <input type="checkbox" className="h-4 w-4 accent-teal-600" checked={picked.length === person.orders.length}
          onChange={(e) => setOff(e.target.checked ? [] : person.orders.map((o) => o.order_id))} />
        All {person.orders.length} orders
      </label>}
      <ul className="divide-y divide-gray-100 px-4 pb-2">
        {person.orders.map((o) => (
          <li key={o.order_id} className="flex items-center gap-3 py-2">
            <input type="checkbox" className="h-4 w-4 shrink-0 accent-teal-600" aria-label={`Select ${o.order_number}`} checked={!off.includes(o.order_id)} onChange={() => toggle(o.order_id)} />
            <div className="min-w-0 flex-1">
              <Link to={`/admin-panel/orders/${o.order_id}`} className="block truncate text-xs font-semibold text-teal-700 hover:underline">{o.order_number}</Link>
              <div className="text-[11px] text-gray-500">
                {dhaka(o.ordered_at)}
                {o.received > 0 && ` · ${tk(o.received)} of ${tk(o.charge)} already received`}
              </div>
              {o.deposit_held > 0 && <div className="text-[11px] font-semibold text-gray-900">{tk(o.deposit_held)} deposit still held</div>}
            </div>
            <span className="text-sm font-semibold text-gray-900">{tk(o.amount)}</span>
          </li>
        ))}
      </ul>
      {open && <ReceiveModal person={person} orders={picked} onClose={() => setOpen(false)} />}
    </section>
  );
};

const ReceiptRow = ({ r, onUndo }) => {
  const undone = r.status === "undone";
  return (
    <li className="flex flex-wrap items-start justify-between gap-2 py-3">
      <div className="min-w-0 flex-1">
        <div className="text-sm font-semibold text-gray-900">
          {r.dropshipper.name} <span className={undone ? "text-gray-500 line-through" : "text-emerald-700"}>{tk(r.amount)}</span>
          {undone && <span className="ml-2 rounded-full bg-gray-100 px-2 py-0.5 text-[11px] text-gray-700">Undone</span>}
        </div>
        <div className="text-xs text-gray-600">{methodName(r.payment_method)}{r.trx_id ? ` · ${r.trx_id}` : ""} · {dhaka(r.received_at)} · by {r.received_by || "—"}</div>
        <div className="break-words text-[11px] text-gray-500">{r.orders.map((o) => o.order_number).join(", ")}</div>
        {r.note && <div className="text-xs text-gray-600">Note: {r.note}</div>}
        {undone && <div className="text-xs text-gray-600">Undone {dhaka(r.undone_at, true)} by {r.undone_by || "—"}: {r.undo_reason}</div>}
      </div>
      {!undone && (
        <button type="button" onClick={() => onUndo(r)} className="flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50"><Undo2 className="h-3.5 w-3.5" /> Undo</button>
      )}
    </li>
  );
};

const AdminReturnCharges = () => {
  const [params] = useSearchParams();
  const focus = Number(params.get("dropshipper")) || null;
  const { data, isLoading, isError, error } = useGetReturnChargesQuery(undefined, { refetchOnMountOrArgChange: true });
  const [undoing, setUndoing] = useState(null);
  const d = data?.data;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  if (isLoading) return <div className="flex items-center justify-center gap-2 py-16 text-sm text-gray-500"><Loader2 className="h-5 w-5 animate-spin" /> Loading…</div>;
  if (isError || !d) return <div className="m-4 rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-800">{errMsg(error)}</div>;

  // The dropshipper opened from the money board comes first.
  const people = [...d.dropshippers].sort((a, b) => (b.id === focus) - (a.id === focus));

  return (
    <div className="mx-auto max-w-4xl space-y-4 p-4 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-bold text-gray-900"><HandCoins className="h-5 w-5 text-teal-600" /> Return charges</h1>
          <p className="mt-1 text-xs text-gray-600">CarryBee charged for these returned parcels, and the dropshipper pays. Press Received when the money has come.</p>
        </div>
        <div className="sm:text-right">
          <div className="text-[11px] font-medium text-gray-500">Dropshippers will give</div>
          <div className="text-xl font-bold text-emerald-700">{tk(d.total)}</div>
        </div>
      </div>

      {people.length === 0 && <div className="rounded-xl border border-dashed border-gray-300 bg-white px-4 py-10 text-center text-sm text-gray-600">No dropshipper has a return charge to give.</div>}
      {people.map((p) => <PersonCard key={p.id} person={p} focused={p.id === focus} />)}

      <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <h2 className="text-sm font-bold text-gray-900">Received payments</h2>
        {d.receipts.length === 0 ? <p className="py-3 text-xs text-gray-500">Nothing received yet.</p>
          : <ul className="divide-y divide-gray-100">{d.receipts.map((r) => <ReceiptRow key={r.id} r={r} onUndo={setUndoing} />)}</ul>}
      </section>
      <p className="text-xs text-gray-600">
        To let the vendor or admin pay instead, change the payer in{" "}
        <Link to="/admin-panel/delivery/carrybee-invoices" className="font-semibold text-teal-700 hover:underline">CarryBee invoices → Match payouts</Link>.
      </p>
      {undoing && <UndoModal receipt={undoing} onClose={() => setUndoing(null)} />}
    </div>
  );
};

export default AdminReturnCharges;
