import PropTypes from "prop-types";
import { AlertTriangle, ArrowLeftRight, FileText, PackageCheck, RotateCcw } from "lucide-react";
import { formatBDT } from "../../../utils/orderBreakdown.utils";

// Every parcel CarryBee charged for this order, straight from CarryBee's invoices
// (synced by CarryBee Reconcile; API: order breakdown → carrybee.lines).
// One order can have several: the delivery, an exchange parcel, the return trip.

const KINDS = {
  delivery: { label: "ডেলিভারি", Icon: PackageCheck, cls: "bg-emerald-50 text-emerald-800 border-emerald-200" },
  exchange: { label: "এক্সচেঞ্জ পার্সেল", Icon: ArrowLeftRight, cls: "bg-violet-50 text-violet-800 border-violet-200" },
  return: { label: "রিটার্ন ট্রিপ", Icon: RotateCcw, cls: "bg-rose-50 text-rose-800 border-rose-200" },
};

const n = (v) => Number(v ?? 0) || 0;

function lineKind(line) {
  if (line.line_type === "return") return "return";
  const status = String(line.delivery_status ?? "").toLowerCase();
  if (status.includes("exchange") || /^E/i.test(String(line.consignment_id ?? ""))) return "exchange";
  return "delivery";
}

const day = (value) => {
  if (!value) return "—";
  const d = new Date(value);
  return Number.isNaN(d.getTime())
    ? String(value).slice(0, 10)
    : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
};

export default function CarrybeeChargesSection({ carrybee, orderConsignmentId, shopName, ownAccount }) {
  const lines = [...(carrybee?.lines ?? [])].sort(
    (a, b) => new Date(a.invoiced_date ?? 0) - new Date(b.invoiced_date ?? 0),
  );

  if (!lines.length) {
    return (
      <div className="mx-5 mb-4 rounded-xl border border-dashed border-gray-300 bg-gray-50 px-4 py-3 text-xs text-gray-600 flex items-center gap-2">
        <FileText className="w-4 h-4 text-gray-400 shrink-0" />
        <span>
          CarryBee ইনভয়েস এখনো এই অর্ডারের সাথে মেলানো হয়নি। CarryBee টাকা দেওয়ার পর <strong>Delivery → CarryBee Reconcile</strong> চালালে এখানে প্রতিটি পার্সেলের চার্জ দেখাবে।
        </span>
      </div>
    );
  }

  const rows = lines.map((line) => {
    const delivery = n(line.delivery_fee);
    const cod = n(line.cod_fee);
    const total = n(line.total_fee) || delivery + cod;
    return { ...line, kind: lineKind(line), delivery, cod, total, collected: n(line.collected) };
  });
  const totals = rows.reduce(
    (t, r) => ({ collected: t.collected + r.collected, delivery: t.delivery + r.delivery, cod: t.cod + r.cod, total: t.total + r.total }),
    { collected: 0, delivery: 0, cod: 0, total: 0 },
  );
  // The order's own parcel; everything else (exchange, return trip) is an extra cost.
  const main =
    rows.find((r) => r.kind === "delivery" && orderConsignmentId && r.consignment_id === orderConsignmentId) ??
    rows.filter((r) => r.kind === "delivery").sort((a, b) => b.collected - a.collected)[0];
  const extra = rows.filter((r) => r !== main);
  const extraCost = extra.reduce((s, r) => s + r.total, 0);
  const account = ownAccount ? `সাপ্লায়ার${shopName ? ` (${shopName})` : ""}-এর CarryBee অ্যাকাউন্ট` : "প্ল্যাটফর্মের CarryBee অ্যাকাউন্ট";

  return (
    <section className="mx-5 mb-4 rounded-xl border border-gray-200 bg-white shadow-2xs overflow-hidden" aria-labelledby="carrybee-charges-title">
      <div className="px-4 py-3 border-b border-gray-100 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 id="carrybee-charges-title" className="text-xs font-bold text-gray-800 flex items-center gap-1.5">
            <FileText className="w-4 h-4 text-blue-600" /> CarryBee চার্জ — পার্সেল অনুযায়ী
          </h3>
          <p className="text-[11px] text-gray-500 mt-0.5">
            CarryBee-র ইনভয়েস থেকে: প্রতিটি পার্সেলে কত টাকা তোলা হয়েছে আর কত চার্জ কাটা হয়েছে ({account})।
          </p>
        </div>
        <span className="text-[10px] font-semibold text-gray-600 bg-gray-50 border border-gray-200 px-2 py-0.5 rounded-full">
          {rows.length}টি পার্সেল{carrybee?.reconciled_at ? ` • মেলানো: ${day(carrybee.reconciled_at)}` : ""}
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-xs">
          <thead className="bg-gray-50 text-[11px] text-gray-500">
            <tr>
              <th className="px-3 py-2 text-left font-semibold">পার্সেল</th>
              <th className="px-3 py-2 text-left font-semibold">ধরন</th>
              <th className="px-3 py-2 text-left font-semibold">CarryBee ইনভয়েস</th>
              <th className="px-3 py-2 text-right font-semibold">কাস্টমার থেকে তোলা</th>
              <th className="px-3 py-2 text-right font-semibold">ডেলিভারি ফি</th>
              <th className="px-3 py-2 text-right font-semibold">COD ফি</th>
              <th className="px-3 py-2 text-right font-semibold">মোট কাটা</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {rows.map((r) => {
              const { label, Icon, cls } = KINDS[r.kind];
              return (
                <tr key={`${r.invoice_id}-${r.consignment_id}`} className={r === main ? "bg-emerald-50/30" : ""}>
                  <td className="px-3 py-2">
                    <span className="font-mono font-semibold text-gray-900">{r.consignment_id}</span>
                    {r === main && <span className="ml-1.5 text-[10px] font-bold text-emerald-700">মূল পার্সেল</span>}
                    {r.delivery_status && <span className="block text-[10px] text-gray-400">{r.delivery_status}</span>}
                  </td>
                  <td className="px-3 py-2">
                    <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold ${cls}`}>
                      <Icon className="w-3 h-3" /> {label}
                    </span>
                  </td>
                  <td className="px-3 py-2">
                    <span className="font-mono text-gray-700">{r.invoice_id}</span>
                    <span className="block text-[10px] text-gray-400">{day(r.invoiced_date)}</span>
                  </td>
                  <td className="px-3 py-2 text-right font-mono font-semibold text-gray-900">{formatBDT(r.collected)}</td>
                  <td className="px-3 py-2 text-right font-mono text-red-600">−{formatBDT(r.delivery)}</td>
                  <td className="px-3 py-2 text-right font-mono text-red-600">−{formatBDT(r.cod)}</td>
                  <td className="px-3 py-2 text-right font-mono font-bold text-red-700">−{formatBDT(r.total)}</td>
                </tr>
              );
            })}
          </tbody>
          <tfoot className="bg-gray-50 border-t border-gray-200 text-gray-800">
            <tr>
              <td className="px-3 py-2 font-bold" colSpan={3}>মোট</td>
              <td className="px-3 py-2 text-right font-mono font-bold">{formatBDT(totals.collected)}</td>
              <td className="px-3 py-2 text-right font-mono text-red-600">−{formatBDT(totals.delivery)}</td>
              <td className="px-3 py-2 text-right font-mono text-red-600">−{formatBDT(totals.cod)}</td>
              <td className="px-3 py-2 text-right font-mono font-bold text-red-700">−{formatBDT(totals.total)}</td>
            </tr>
            <tr>
              <td className="px-3 py-2 font-bold" colSpan={6}>CarryBee নিট দিয়েছে (তোলা − সব চার্জ)</td>
              <td className={`px-3 py-2 text-right font-mono font-extrabold ${totals.collected - totals.total >= 0 ? "text-emerald-700" : "text-red-700"}`}>
                {formatBDT(totals.collected - totals.total)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {extra.length > 0 && (
        <div className="px-4 py-2.5 bg-amber-50 border-t border-amber-200 text-[11px] text-amber-900 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 mt-px" />
          <span>
            মূল ডেলিভারি ছাড়াও {extra.map((r) => KINDS[r.kind].label).join(" ও ")} বাবদ CarryBee অতিরিক্ত{" "}
            <strong>{formatBDT(extraCost)}</strong> কেটেছে। এই খরচ প্ল্যাটফর্ম বহন করে: ড্রপশিপারের লাভ মূল পার্সেল থেকে হিসাব হয়, আর প্ল্যাটফর্মের লাভ থেকে এটা বাদ যায়।
          </span>
        </div>
      )}
    </section>
  );
}

CarrybeeChargesSection.propTypes = {
  carrybee: PropTypes.shape({
    lines: PropTypes.array,
    reconciled_at: PropTypes.string,
  }),
  orderConsignmentId: PropTypes.string,
  shopName: PropTypes.string,
  ownAccount: PropTypes.bool,
};
