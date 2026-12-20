/* eslint-disable react/prop-types */
import {
  ArrowDown,
  ArrowRight,
  Banknote,
  CheckCircle2,
  CircleDashed,
  Clock,
  HandCoins,
  Send,
  Truck,
  Undo2,
  XCircle,
} from "lucide-react";

/**
 * Order details → money card, top part: where the order's money stands, in plain steps.
 *  Summary (who ends up with what) → ① customer pays CarryBee → ② CarryBee pays the account →
 *  ③ who will give whom (vendor invoice, dropshipper profit, advance back).
 * Money direction is always "X will give to Y" (never "owe").
 */
const tk = (n) => `৳${Number(Math.abs(n || 0)).toLocaleString("en-BD", { maximumFractionDigits: 2 })}`;
const signedTk = (n) => `${Number(n) < 0 ? "−" : ""}${tk(n)}`;
const day = (v) => {
  if (!v) return null;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
};

const DELIVERED = [6, 10, 13, 9];
const CANCELLED = [7];
const RETURNED = [8, 11];
const RETURNING = [12];

const BADGE = {
  done: { Icon: CheckCircle2, cls: "bg-emerald-50 text-emerald-700 border-emerald-200", label: "সম্পন্ন" },
  now: { Icon: Clock, cls: "bg-amber-50 text-amber-800 border-amber-200", label: "বাকি" },
  wait: { Icon: CircleDashed, cls: "bg-gray-50 text-gray-500 border-gray-200", label: "অপেক্ষায়" },
  stop: { Icon: XCircle, cls: "bg-rose-50 text-rose-700 border-rose-200", label: "বন্ধ" },
};

const Badge = ({ state, label }) => {
  const b = BADGE[state];
  return (
    <span className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold ${b.cls}`}>
      <b.Icon className="h-3 w-3" /> {label || b.label}
    </span>
  );
};

const Tile = ({ label, value, tone = "text-gray-900", hint }) => (
  <div className="rounded-xl border border-gray-200 bg-white px-3 py-2.5">
    <div className="text-[11px] text-gray-500">{label}</div>
    <div className={`mt-0.5 font-mono text-lg font-extrabold leading-tight ${tone}`}>{value}</div>
    {hint && <div className="mt-0.5 text-[10px] leading-snug text-gray-400">{hint}</div>}
  </div>
);

const StepCard = ({ n, title, state, Icon, children }) => (
  <div className={`flex-1 rounded-xl border p-3.5 ${state === "done" ? "border-emerald-200 bg-emerald-50/40" : state === "stop" ? "border-rose-200 bg-rose-50/40" : "border-gray-200 bg-white"}`}>
    <div className="mb-2 flex items-start justify-between gap-2">
      <span className="flex items-center gap-2 text-xs font-bold text-gray-900">
        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gray-900 text-[10px] text-white">{n}</span>
        <Icon className="h-4 w-4 text-gray-600" /> {title}
      </span>
      <Badge state={state} />
    </div>
    <div className="space-y-1 text-xs leading-relaxed text-gray-700">{children}</div>
  </div>
);

/** One "X will give Y" line of the settlement list. */
const Transfer = ({ from, to, amount, note, state, stateLabel, action }) => (
  <li className="px-3.5 py-3">
    <div className="flex items-start justify-between gap-3">
      <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-gray-900">
        {from} <ArrowRight className="h-3.5 w-3.5 text-gray-400" /> {to}
      </div>
      <span className="shrink-0 font-mono text-base font-extrabold text-gray-900">{tk(amount)}</span>
    </div>
    <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
      <span className="text-[11px] text-gray-500">{note}</span>
      <span className="flex items-center gap-2">
        <Badge state={state} label={stateLabel} />
        {action}
      </span>
    </div>
  </li>
);

export default function OrderMoneyStory({ order, b, server, onPayDropshipper }) {
  const status = Number(order?.status?.id ?? order?.status);
  const own = Boolean(b?.supplier?.has_own_delivery_account ?? b?.has_own_delivery_account);
  const vendorName = b?.supplier?.shop_name || b?.vendor_name || order?.vendor?.shop_name || "ভেন্ডর";
  const accountName = own ? `${vendorName}-এর CarryBee অ্যাকাউন্ট` : "প্ল্যাটফর্মের CarryBee অ্যাকাউন্ট";

  const collected = Number(b?.courier?.collectable_amount || 0);
  const delFee = Number(b?.courier?.delivery_fee || 0);
  const codFee = Number(b?.courier?.cod_fee || 0);
  // Exchange parcel / return trip charges CarryBee billed on top of the original delivery.
  const extraFee = Number(b?.courier?.extra_parcel_fee || 0);
  const extraCollected = Number(b?.courier?.extra_parcel_collected || 0);
  const fees = Math.round((delFee + codFee + extraFee) * 100) / 100;
  const net = Math.round((collected + extraCollected - fees) * 100) / 100;
  const vendorKeeps = Number(b?.supplier?.vendor_price || 0);
  const dropProfit = Math.max(0, Number(b?.dropshipper?.profit || 0));
  const vendorGives = Number(server?.supplier?.supplier_owes_platform ?? b?.supplier?.supplier_owes_platform ?? 0);
  const adminIncome = own ? vendorGives - dropProfit : net - vendorKeeps - dropProfit;

  const settlements = order?.settlements || [];
  const supSet = settlements.find((s) => s.settlement_type === "supplier_product_price");
  const dropSet = settlements.find((s) => s.settlement_type === "reseller_profit");
  const vendorSettled = supSet?.status === "settled" || Boolean(b?.supplier?.is_settled);
  const dropSettled = dropSet?.status === "settled" || Boolean(b?.dropshipper?.is_settled);
  const vendorInvoiceNo = (supSet?.admin_note || "").match(/INV-[A-Z0-9-]+/)?.[0] || null;

  const carrybeePaid = Boolean(order?.is_carrybee_paid || order?.carrybee_paid_at || order?.carrybee_invoice_id);
  const reconciled = Boolean(server?.carrybee?.reconciled);
  const cbInvoice = server?.carrybee?.invoice_id || order?.carrybee_invoice_id;
  const penalty = server?.return_penalty;
  const advance = b?.advance || server?.advance || {};
  const advanceApproved = advance?.status === "approved" && Number(advance?.amount) > 0;
  const advanceBack = order?.advance_refund_transaction || order?.advanceRefundTransaction || null;

  const delivered = DELIVERED.includes(status);
  const cancelled = CANCELLED.includes(status);
  const returned = RETURNED.includes(status);
  const returning = RETURNING.includes(status);
  const completed = status === 9 || (carrybeePaid && vendorSettled && dropSettled);
  const payerName = { admin: "অ্যাডমিন", vendor: "ভেন্ডর", dropshipper: "ড্রপশিপার" }[penalty?.payer];

  // One sentence: where the money is right now and what is left to do.
  const pending = [
    !vendorSettled && (own ? `${vendorName} অ্যাডমিনকে ${tk(vendorGives)} দেবে` : `অ্যাডমিন ${vendorName}-কে ${tk(vendorKeeps)} দেবে`),
    !dropSettled && dropProfit > 0 && `ড্রপশিপারকে ${tk(dropProfit)} লাভ দিতে হবে`,
  ].filter(Boolean);
  let headline;
  let tone = "amber";
  if (cancelled) {
    headline = "অর্ডার বাতিল — কোনো টাকার লেনদেন নেই।";
    tone = "rose";
  } else if (returned) {
    headline = penalty
      ? `পার্সেল ফেরত এসেছে। CarryBee রিটার্ন চার্জ ${tk(penalty.amount)} কেটেছে — ${payerName ? `${payerName} দেবে।` : "কে দেবে এখনো ঠিক হয়নি।"}`
      : "পার্সেল ফেরত এসেছে। রিটার্ন চার্জ CarryBee ইনভয়েস এলে দেখা যাবে।";
    tone = "rose";
  } else if (returning) {
    headline = "পার্সেল ফেরত আসছে — কাস্টমার টাকা দেননি।";
  } else if (!delivered) {
    headline = "এখনো ডেলিভারি হয়নি — কাস্টমার টাকা দিলে হিসাব শুরু হবে।";
    tone = "gray";
  } else if (!carrybeePaid) {
    headline = "ডেলিভারি হয়েছে, টাকা এখন CarryBee-র কাছে। CarryBee টাকা দিলে সেটেলমেন্ট শুরু হবে।";
  } else if (completed || pending.length === 0) {
    headline = `সব লেনদেন শেষ। অ্যাডমিনের চূড়ান্ত আয় ${signedTk(adminIncome)}।`;
    tone = "emerald";
  } else {
    headline = `CarryBee টাকা দিয়েছে। এখন বাকি: ${pending.join(" এবং ")}।`;
  }

  const toneCls = {
    amber: "border-amber-200 bg-amber-50 text-amber-900",
    rose: "border-rose-200 bg-rose-50 text-rose-900",
    emerald: "border-emerald-200 bg-emerald-50 text-emerald-900",
    gray: "border-gray-200 bg-gray-50 text-gray-700",
  }[tone];

  const step1 = cancelled ? "stop" : delivered || returned ? "done" : "now";
  const step2 = cancelled ? "stop" : !delivered && !returned ? "wait" : carrybeePaid || returned ? "done" : "now";
  const showSplit = delivered && !cancelled && !returned && !returning;

  return (
    <div className="space-y-5 px-5 py-4">
      {/* Where things stand */}
      <div className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-4 py-3 text-sm font-semibold ${toneCls}`}>
        <span>{headline}</span>
        {reconciled ? (
          <span className="rounded-full border border-emerald-300 bg-white/70 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">CarryBee ইনভয়েসের সাথে মেলানো ✓</span>
        ) : carrybeePaid ? (
          <span className="rounded-full border border-amber-300 bg-white/70 px-2 py-0.5 text-[10px] font-semibold text-amber-900">CarryBee ইনভয়েস মেলানো হয়নি — হিসাব আনুমানিক</span>
        ) : null}
      </div>

      {/* Who ends up with what */}
      {showSplit && (
        <section>
          <h3 className="mb-2 text-xs font-bold text-gray-700">কাস্টমারের {tk(collected)} কে কত পেল</h3>
          <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
            <Tile label={`সাপ্লায়ার (${vendorName})`} value={tk(vendorKeeps)} hint="পণ্যের পাইকারি দাম" />
            <Tile
              label="CarryBee চার্জ"
              value={tk(fees)}
              tone="text-rose-700"
              hint={extraFee > 0 ? `ডেলিভারি ${tk(delFee)} + COD ${tk(codFee)} + এক্সচেঞ্জ ${tk(extraFee)}` : `ডেলিভারি ${tk(delFee)} + COD ${tk(codFee)}`}
            />
            <Tile label="ড্রপশিপারের লাভ" value={tk(dropProfit)} tone="text-emerald-700" hint={order?.user?.name || b?.dropshipper?.name} />
            <Tile
              label="অ্যাডমিনের আয়"
              value={signedTk(adminIncome)}
              tone={adminIncome < 0 ? "text-rose-700" : "text-indigo-700"}
              hint={extraFee > 0 ? `এক্সচেঞ্জ খরচ ${tk(extraFee - extraCollected)} অ্যাডমিন বহন করছে` : "পণ্য কমিশন + ডেলিভারি মার্জিন"}
            />
          </div>
        </section>
      )}

      {/* Payment flow */}
      <section>
        <h3 className="mb-2 text-xs font-bold text-gray-700">টাকা কীভাবে আসে ও যায়</h3>
        <div className="flex flex-col items-stretch gap-2 md:flex-row">
          <StepCard n={1} title="কাস্টমার → CarryBee" state={step1} Icon={returned || returning ? Undo2 : Truck}>
            {delivered ? (
              <p>কাস্টমার ডেলিভারির সময় <b>{tk(collected)}</b> ক্যাশ দিয়েছেন।</p>
            ) : returned || returning ? (
              <p>পার্সেল ফেরত — কাস্টমার টাকা দেননি।</p>
            ) : cancelled ? (
              <p>অর্ডার বাতিল।</p>
            ) : (
              <p>পার্সেল পথে। ডেলিভারি হলে কাস্টমার <b>{tk(collected)}</b> দেবেন।</p>
            )}
          </StepCard>

          <div className="flex items-center justify-center text-gray-300">
            <ArrowRight className="hidden h-5 w-5 md:block" />
            <ArrowDown className="h-5 w-5 md:hidden" />
          </div>

          <StepCard n={2} title={`CarryBee → ${own ? vendorName : "প্ল্যাটফর্ম"}`} state={step2} Icon={Banknote}>
            {returned ? (
              penalty ? (
                <p>
                  রিটার্ন চার্জ <b className="text-rose-700">{tk(penalty.amount)}</b> {accountName} থেকে কেটেছে। দেবে:{" "}
                  <b>{payerName || "ঠিক হয়নি — Match payouts পেজে ঠিক করুন"}</b>
                </p>
              ) : (
                <p>রিটার্ন চার্জ CarryBee ইনভয়েস এলে দেখা যাবে।</p>
              )
            ) : carrybeePaid ? (
              <>
                <p>
                  <b>{tk(collected + extraCollected)}</b> থেকে চার্জ <b className="text-rose-700">{tk(fees)}</b> কেটে{" "}
                  <b className="text-emerald-700">{tk(net)}</b> দিয়েছে।
                </p>
                <p className="text-[11px] text-gray-500">
                  {accountName}
                  {cbInvoice ? ` · ইনভয়েস ${cbInvoice}` : ""}
                  {day(order?.carrybee_paid_at) ? ` · ${day(order.carrybee_paid_at)}` : ""}
                </p>
              </>
            ) : delivered ? (
              <p>
                টাকা এখন CarryBee-র কাছে। আনুমানিক <b className="text-rose-700">{tk(fees)}</b> চার্জ কেটে প্রায় <b>{tk(net)}</b> {accountName}-এ দেবে।
              </p>
            ) : (
              <p>ডেলিভারির পরে CarryBee টাকা দেবে।</p>
            )}
          </StepCard>
        </div>
      </section>

      {/* Who will give whom */}
      {!cancelled && !returning && (
        <section className="overflow-hidden rounded-xl border border-gray-200">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 bg-gray-50 px-3.5 py-2.5">
            <h3 className="flex items-center gap-2 text-xs font-bold text-gray-900">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gray-900 text-[10px] text-white">3</span>
              <HandCoins className="h-4 w-4 text-gray-600" /> সেটেলমেন্ট — কে কাকে দেবে
            </h3>
            {!carrybeePaid && !returned && <span className="text-[11px] text-gray-500">CarryBee টাকা দেওয়ার পর শুরু হবে</span>}
          </div>
          <ul className="divide-y divide-gray-100 bg-white">
            {returned ? (
              penalty?.payer && penalty.payer !== "vendor" && own ? (
                <Transfer
                  from={penalty.payer === "admin" ? "অ্যাডমিন" : "অ্যাডমিন (ড্রপশিপার থেকে নিয়ে)"}
                  to={vendorName}
                  amount={penalty.amount}
                  note="CarryBee রিটার্ন চার্জ ভেন্ডরের অ্যাকাউন্ট থেকে কেটেছে"
                  state={vendorSettled ? "done" : "now"}
                />
              ) : (
                <li className="px-3.5 py-3 text-xs text-gray-600">
                  {penalty?.payer === "vendor" ? "ভেন্ডর নিজেই রিটার্ন চার্জ বহন করবে — কোনো লেনদেন নেই।" : "রিটার্ন চার্জ কে দেবে ঠিক হলে লেনদেন দেখা যাবে।"}
                </li>
              )
            ) : (
              <>
                {own ? (
                  <Transfer
                    from={vendorName}
                    to="অ্যাডমিন"
                    amount={vendorGives}
                    note={vendorInvoiceNo ? `ইনভয়েস ${vendorInvoiceNo}` : `CarryBee-র ${tk(net)} থেকে পাইকারি ${tk(vendorKeeps)} রেখে বাকিটা`}
                    state={vendorSettled ? "done" : carrybeePaid ? "now" : "wait"}
                    stateLabel={vendorSettled ? `পেয়েছি${day(supSet?.settled_at) ? ` · ${day(supSet.settled_at)}` : ""}` : undefined}
                  />
                ) : (
                  <Transfer
                    from="অ্যাডমিন"
                    to={vendorName}
                    amount={vendorKeeps}
                    note={vendorInvoiceNo ? `ইনভয়েস ${vendorInvoiceNo}` : "পণ্যের পাইকারি দাম"}
                    state={vendorSettled ? "done" : carrybeePaid ? "now" : "wait"}
                    stateLabel={vendorSettled ? `দেওয়া হয়েছে${day(supSet?.settled_at) ? ` · ${day(supSet.settled_at)}` : ""}` : undefined}
                  />
                )}
                {dropProfit > 0 ? (
                  <Transfer
                    from="অ্যাডমিন"
                    to={`ড্রপশিপার${order?.user?.name ? ` (${order.user.name})` : ""}`}
                    amount={dropSettled && dropSet ? Number(dropSet.settleable_amount ?? dropSet.net_payable_amount) : dropProfit}
                    note="এই অর্ডারের লাভ"
                    state={dropSettled ? "done" : carrybeePaid ? "now" : "wait"}
                    stateLabel={dropSettled ? `দেওয়া হয়েছে${day(dropSet?.settled_at) ? ` · ${day(dropSet.settled_at)}` : ""}` : undefined}
                    action={
                      !dropSettled && carrybeePaid && onPayDropshipper ? (
                        <button
                          type="button"
                          onClick={onPayDropshipper}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white shadow-xs transition hover:bg-emerald-700"
                          style={{ backgroundColor: "#059669", color: "#ffffff" }}
                        >
                          <Send className="h-3 w-3" /> লাভ দিন
                        </button>
                      ) : null
                    }
                  />
                ) : (
                  <li className="px-3.5 py-3 text-xs text-gray-600">ড্রপশিপারের এই অর্ডারে কোনো লাভ নেই (কাস্টমারের দাম = অ্যাডমিন মূল্য + ডেলিভারি চার্জ)।</li>
                )}
                {(advanceApproved || advanceBack) && (
                  <Transfer
                    from="অ্যাডমিন"
                    to="ড্রপশিপারের ওয়ালেট"
                    amount={advanceBack?.amount ?? advance.amount}
                    note="অগ্রিম জামানত ফেরত — ডেলিভারি হলে নিজে থেকে ফেরত যায়"
                    state={advanceBack ? "done" : carrybeePaid ? "now" : "wait"}
                    stateLabel={advanceBack ? `ফেরত দেওয়া হয়েছে${day(advanceBack.created_at) ? ` · ${day(advanceBack.created_at)}` : ""}` : undefined}
                  />
                )}
              </>
            )}
          </ul>
        </section>
      )}
    </div>
  );
}
