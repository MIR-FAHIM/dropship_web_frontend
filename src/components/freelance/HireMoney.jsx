/* eslint-disable react/prop-types */
import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import { Check, ImagePlus, Loader2, Lock, Trash2, Wallet, X } from "lucide-react";
import { toast } from "sonner";
import {
  useAddHirePaymentMutation, useAddHireSpendMutation, useAddOutsidePaymentMutation, useRemoveOutsidePaymentMutation, useDeleteHireSpendMutation, useDropshipperHireActionMutation, useReviewHireSpendMutation, useVoidHirePaymentMutation,
} from "../../redux/features/freelance";
import ImageViewer from "./ImageViewer";
import { useAsk } from "./AskDialog";
import { Tip } from "./hireSteps";
import { taka, usd } from "./adExpert";
import { fmtDateTime, imageUrl, makeT } from "./freelanceData";
import PrivateFile from "../marketer/PrivateFile";
import { FILE_TYPES, readyToUpload } from "../../utils/privateFile.utils";

/**
 * Money of an ad job, one box per panel.
 *  Dropshipper: AgreeTotal (locked in the wallet) in the "your turn" box, then what is locked, spent and at the end deducted.
 *  Marketer: ad spend on their own card with screenshots, and what ResellerBrain paid them.
 *  Admin: check the spend, pay the marketer before or after the work, ResellerBrain's income.
 */
const box = "rounded-xl border border-gray-200 bg-white p-4";
const input = "mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900";
const label = "block text-xs font-semibold text-gray-700";
const solid = "inline-flex items-center justify-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-sm font-bold text-white hover:bg-teal-700 disabled:opacity-50";
const ghost = "inline-flex items-center justify-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50";
const METHODS = { bkash: "bKash", nagad: "Nagad", rocket: "Rocket", bank: "Bank", cash: "Cash" };
const SPEND = { pending: ["Being checked", "যাচাই চলছে", "bg-amber-100 text-gray-900"], approved: ["Approved", "অনুমোদিত", "bg-emerald-100 text-emerald-800"], rejected: ["Not accepted", "গ্রহণ হয়নি", "bg-rose-100 text-rose-800"] };
const today = () => new Date(Date.now() + 6 * 3600e3).toISOString().slice(0, 10); // Dhaka

function Line({ name, value, strong }) {
  return <p className={`flex justify-between gap-3 ${strong ? "border-t border-gray-100 pt-1.5 text-sm font-extrabold text-gray-900" : ""}`}><span>{name}</span><span className="shrink-0 tabular-nums">{value}</span></p>;
}

function Tile({ name, value, hint, cls = "text-gray-900" }) {
  return (
    <div className="rounded-lg border border-gray-100 bg-gray-50 px-3 py-2">
      <p className="text-[11px] text-gray-600">{name}</p>
      <p className={`text-base font-extrabold tabular-nums ${cls}`}>{value}</p>
      {hint && <p className="text-[11px] text-gray-500">{hint}</p>}
    </div>
  );
}

function SpendPill({ status, lang = "en" }) {
  const [en, bn, cls] = SPEND[status] || SPEND.pending;
  return <span className={`rounded px-1.5 py-0.5 text-[11px] font-bold ${cls}`}>{lang === "bn" ? bn : en}</span>;
}

/* ======================= dropshipper ======================= */

/** The total, what happens with the money and the button that locks it. */
export function AgreeTotal({ hire }) {
  const [act, { isLoading }] = useDropshipperHireActionMutation();
  const m = hire.money;
  const need = m?.to_agree;
  if (!need) return null;
  const agree = async () => {
    try {
      await act({ id: hire.id, action: "money", total: need.total }).unwrap();
      toast.success("ধন্যবাদ! টাকা আপনার ওয়ালেটে লক করা হয়েছে।");
    } catch (err) {
      toast.error(err?.data?.message || "সমস্যা হয়েছে।");
    }
  };

  return (
    <div className="space-y-3">
      <div className="space-y-1 rounded-lg border border-gray-200 bg-gray-50 p-3 text-xs text-gray-700">
        <Line name={`অ্যাড বাজেট (${usd(need.usd, "bn")} × ${taka(need.dollar_rate, "bn")})`} value={taka(need.ads, "bn")} />
        <Line name="সার্ভিস চার্জ" value={taka(need.fee, "bn")} />
        <Line name="মোট লক হবে" value={taka(need.total, "bn")} strong />
        {m.status === "locked" && <p className="text-[11px] text-gray-600">এখন লক আছে {taka(m.locked_ads + m.locked_fee, "bn")}। রাজি হলে নতুন মোট লক হবে।</p>}
      </div>
      <ul className="list-disc space-y-1 pl-4 text-xs text-gray-700">
        <li><b className="text-gray-900">কাজ শেষ হলে:</b> অ্যাডের আসল খরচ আর সার্ভিস চার্জ কাটা হবে। বাকি টাকা আনলক হবে।</li>
        <li><b className="text-gray-900">মাঝপথে বন্ধ হলে:</b> শুধু অ্যাডে যা খরচ হয়েছে সেটাই কাটা হবে। সার্ভিস চার্জ পুরোটা আনলক হবে।</li>
        <li>লক থাকা টাকা উইথড্র বা অর্ডারে ব্যবহার করা যাবে না।</li>
      </ul>
      {need.total > 0 && m.short_by > 0 ? (
        <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-gray-900">
          <p>আপনার ব্যবহারযোগ্য ব্যালেন্স {taka(m.available, "bn")}। আরও <b>{taka(m.short_by, "bn")}</b> রিচার্জ করুন, তারপর এই পেজে ফিরে সম্মতি দিন।</p>
          <Link to={`/app/billing/payments?hire=${hire.id}&amount=${Math.ceil(m.short_by)}`} className={`${solid} mt-2`}><Wallet className="h-4 w-4" />রিচার্জ করুন</Link>
        </div>
      ) : (
        <button type="button" disabled={isLoading} onClick={agree} className={`${solid} w-full sm:w-auto`}>{isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}রাজি আছি, {taka(need.total, "bn")} লক করুন</button>
      )}
    </div>
  );
}

export function DropshipperMoney({ hire }) {
  const m = hire.money;
  if (!m?.status) return null;

  return (
        <section className={`${box} space-y-2 text-xs text-gray-700`}>
          <h2 className="flex items-center gap-1.5 text-sm font-bold text-gray-900"><Wallet className="h-4 w-4 text-teal-600" />{m.status === "settled" ? "কাজের হিসাব" : "ওয়ালেটে লক আছে"}</h2>
          {m.status === "settled" ? (
            <>
              <Line name={`অ্যাডের আসল খরচ (${usd(m.spent_usd, "bn")})`} value={taka(m.charged_ads, "bn")} />
              <Line name="সার্ভিস চার্জ" value={taka(m.charged_fee, "bn")} />
              <Line name="ওয়ালেট থেকে কাটা হয়েছে" value={taka(m.charged_ads + m.charged_fee, "bn")} strong />
              {m.unlocked > 0 && <p className="font-semibold text-emerald-700">{taka(m.unlocked, "bn")} আনলক হয়েছে।</p>}
            </>
          ) : (
            <>
              <Line name="অ্যাড বাজেট" value={taka(m.locked_ads, "bn")} />
              <Line name="সার্ভিস চার্জ" value={taka(m.locked_fee, "bn")} />
              <Line name="মোট লক" value={taka(m.locked_ads + m.locked_fee, "bn")} strong />
              <p>এ পর্যন্ত অ্যাডে খরচ (যাচাই করা): <b className="text-gray-900">{usd(m.spent_usd, "bn")} = {taka(m.spent, "bn")}</b></p>
              <div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-gray-100"><div className="h-full rounded-full bg-teal-600" style={{ width: `${m.locked_ads > 0 ? Math.min(100, (m.spent / m.locked_ads) * 100) : 0}%` }} /></div>
              <p className="text-[11px] text-gray-600">এই টাকা এখনো আপনার ওয়ালেটেই আছে। কাজ শেষ হলে আসল খরচ কাটা হবে।</p>
            </>
          )}
        </section>
  );
}

/* ======================= marketer ======================= */

/** forExpert: an admin adds it for the expert who has the job. */
function SpendForm({ hire, lang, forExpert = false }) {
  const t = makeT(lang);
  const [form, setForm] = useState({ usd: "", spent_on: today(), note: "" });
  const [file, setFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [add, { isLoading }] = useAddHireSpendMutation();
  const put = (k) => (e) => { const v = e.target.value; setForm((f) => ({ ...f, [k]: v })); };
  const submit = async (e) => {
    e.preventDefault();
    const el = e.currentTarget;
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => v && fd.append(k, v));
    if (file) fd.append("image", file);
    try {
      await add({ expertId: forExpert ? hire.freelancer.id : undefined, id: hire.id, form: fd }).unwrap();
      toast.success(forExpert ? "Added. Now check it and press Approve." : t("Added. ResellerBrain will check it.", "যোগ হয়েছে। ResellerBrain যাচাই করবে।"));
      setForm({ usd: "", spent_on: today(), note: "" });
      setFile(null);
      setErrors({});
      el.reset();
    } catch (err) {
      setErrors(err?.data?.errors || {});
      toast.error(err?.data?.message || t("Could not save.", "সেভ হয়নি।"));
    }
  };
  const Err = (k) => errors[k] && <span className="mt-1 block text-[11px] font-semibold text-rose-600">{errors[k][0]}</span>;
  return (
    <form onSubmit={submit} className="grid grid-cols-1 gap-3 rounded-lg bg-gray-50 p-3 sm:grid-cols-2">
      <label className={label}>{t("Spent on ads ($)", "অ্যাডে খরচ ($)")}
        <input type="number" inputMode="decimal" step="0.01" min="0.01" max={hire.money.left_usd} required value={form.usd} onChange={put("usd")} className={input} />
        <span className="mt-1 block text-[11px] font-normal text-gray-600">{usd(hire.money.left_usd, lang)} {t("left in the budget. Do not spend more: the rest is not paid.", "বাজেটে বাকি। এর বেশি খরচ করবেন না, বাড়তি টাকা দেওয়া হবে না।")}</span>{Err("usd")}
      </label>
      <label className={label}>{t("Date", "তারিখ")}
        <input type="date" max={today()} required value={form.spent_on} onChange={put("spent_on")} className={input} />{Err("spent_on")}
      </label>
      <label className={label}>{t("Screenshot of the billing page", "বিলিং পেজের স্ক্রিনশট")}
        <input type="file" accept="image/png,image/jpeg,image/webp" required onChange={(e) => setFile(e.target.files?.[0] || null)} className="mt-1 block w-full text-xs text-gray-700 file:mr-2 file:rounded-lg file:border-0 file:bg-teal-600 file:px-3 file:py-2 file:font-bold file:text-white" />
        <span className="mt-1 block text-[11px] font-normal text-gray-600">{t("Ads Manager → Billing. The amount, the date and the account must be readable.", "Ads Manager → Billing। টাকার পরিমাণ, তারিখ ও অ্যাকাউন্ট পড়া যেতে হবে।")}</span>{Err("image")}
      </label>
      <label className={label}>{t("Note (optional)", "নোট (ঐচ্ছিক)")}
        <input value={form.note} onChange={put("note")} maxLength={300} className={input} />
      </label>
      <button type="submit" disabled={isLoading || !file} className={`${solid} sm:col-span-2`}>{isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}{t("Add ad spend", "অ্যাড খরচ যোগ করুন")}</button>
    </form>
  );
}

export function ExpertMoney({ hire, lang = "en" }) {
  const t = makeT(lang);
  const [remove] = useDeleteHireSpendMutation();
  const [zoom, setZoom] = useState(null);
  const [ask, question] = useAsk(lang);
  const m = hire.money;
  if (!m || (!m.can_add && !m.spends.length && !m.payments.length)) return null;
  const a = m.account;
  const del = async (id) => {
    if (!(await ask({ title: t("Delete this ad spend?", "এই খরচের হিসাবটি মুছবেন?"), text: t("You can add it again with the right amount or screenshot.", "সঠিক পরিমাণ বা স্ক্রিনশট দিয়ে আবার যোগ করতে পারবেন।"), yes: t("Delete", "মুছুন"), danger: true }))) return;
    try { await remove({ id: hire.id, spendId: id }).unwrap(); } catch (err) { toast.error(err?.data?.message || t("Could not delete.", "মোছা যায়নি।")); }
  };
  return (
    <section id="hire-money" className={`${box} scroll-mt-4 space-y-3`}>
      <h3 className="flex items-center gap-1.5 text-sm font-bold text-gray-900"><Wallet className="h-4 w-4 text-teal-600" />{t("Ad spend and payments", "অ্যাড খরচ ও পেমেন্ট")}</h3>
      {question}
      {m.has_pay_account === false && <Tip>{t("ResellerBrain does not know where to send your money yet.", "আপনার টাকা কোথায় পাঠাবে, ResellerBrain এখনো জানে না।")} <Link to="/marketer-panel/earnings" className="font-bold text-teal-700 underline">{t("Add a payment account", "পেমেন্ট অ্যাকাউন্ট যোগ করুন")}</Link></Tip>}
      {a && (m.can_add || a.earned > 0 || a.paid > 0) && (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Tile name={t("Approved ad cost", "অনুমোদিত অ্যাড খরচ")} value={taka(a.cost, lang)} />
          <Tile name={t("Service charge", "সার্ভিস চার্জ")} value={a.open ? t("When completed", "কাজ শেষ হলে") : taka(a.fee, lang)} />
          <Tile name={t("You received", "আপনি পেয়েছেন")} value={taka(a.paid, lang)} />
          {a.open ? <Tile name={t("Whole job", "পুরো কাজে পাবেন")} value={taka(a.expected, lang)} hint={t("if all goes as planned", "সব ঠিকমতো হলে")} />
            : <Tile name={a.due < 0 ? t("You will give back", "আপনি ফেরত দেবেন") : t("ResellerBrain will give you", "ResellerBrain আপনাকে দেবে")} value={taka(Math.abs(a.due), lang)} cls={a.due < 0 ? "text-rose-700" : "text-emerald-700"} />}
        </div>
      )}
      {m.can_add && <>
        <p className="text-xs text-gray-600">{t("Ads run on your card. Add each spend with a screenshot. ResellerBrain counts only checked spend.", "অ্যাড আপনার কার্ডে চলে। প্রতিটি খরচ স্ক্রিনশটসহ যোগ করুন। শুধু যাচাই করা খরচ হিসাবে ধরা হয়।")}</p>
        <SpendForm hire={hire} lang={lang} />
      </>}
      {m.spends.length > 0 && (
        <ul className="divide-y divide-gray-100">{m.spends.map((s) => (
          <li key={s.id} className="flex items-center gap-3 py-2 text-xs text-gray-700">
            <button type="button" onClick={() => setZoom(imageUrl(s.image))} aria-label={t("Open screenshot", "স্ক্রিনশট দেখুন")} className="h-10 w-14 shrink-0 cursor-zoom-in overflow-hidden rounded bg-gray-100"><img src={imageUrl(s.image)} alt="" loading="lazy" className="h-full w-full object-cover" /></button>
            <div className="min-w-0 flex-1"><p><b className="text-gray-900">{usd(s.usd, lang)}</b> = {taka(s.cost, lang)} · {s.spent_on}</p>{s.note && <p className="break-words text-gray-500">{s.note}</p>}{s.reject_reason && <p className="break-words text-rose-700">{s.reject_reason}</p>}</div>
            <SpendPill status={s.status} lang={lang} />
            {s.status === "pending" && <button type="button" onClick={() => del(s.id)} aria-label={t("Delete", "মুছুন")} className="p-1.5 text-gray-400 hover:text-rose-600"><Trash2 className="h-4 w-4" /></button>}
          </li>
        ))}</ul>
      )}
      {m.payments.length > 0 && (
        <div><p className="text-xs font-bold text-gray-900">{t("Payments", "পেমেন্ট")}</p>
          <ul className="mt-1 space-y-1 text-xs text-gray-700">{m.payments.map((p) => <li key={p.id}>{fmtDateTime(p.paid_at)} · <b className="text-gray-900">{p.direction === "back" && "− "}{taka(p.amount, lang)}</b> · {METHODS[p.method] || p.method}{p.trx_id && ` · ${p.trx_id}`}{p.direction === "back" && ` · ${t("you gave back", "আপনি ফেরত দিয়েছেন")}`}</li>)}</ul></div>
      )}
      {zoom && <ImageViewer src={zoom} onClose={() => setZoom(null)} />}
    </section>
  );
}

/* ======================= admin ======================= */

const accountText = (a) => [a.method_label, a.bank_name !== a.method_label && a.bank_name, a.account_no, a.acc_name, a.branch].filter(Boolean).join(" · ");

/** The payment that is due after the job, for the "your turn" box. */
export function PayNow({ hire }) {
  const waiting = (hire.money?.accounts || []).filter((a) => !a.open && a.due !== 0);
  return waiting.map((a) => <PayForm key={`${a.marketer_id}:${a.due}`} hire={hire} account={a} direction={a.due > 0 ? "out" : "back"} />);
}

function PayForm({ hire, account, direction, onClose }) {
  const back = direction === "back";
  const most = back ? Math.max(0, account.paid) : account.can_pay;
  // Only when it is clear: approved work not paid yet, or a closed job where the marketer received too much.
  const suggested = Math.min(most, back ? (account.open ? 0 : Math.max(0, -account.due)) : Math.max(0, account.due));
  const payTo = back ? [] : account.pay_to || [];
  const [form, setForm] = useState({ amount: suggested > 0 ? String(suggested) : "", method: payTo[0] ? payTo[0].method.replace("_transfer", "") : "bkash", trx_id: "", note: "" });
  const [slip, setSlip] = useState(null);
  const [pay, { isLoading }] = useAddHirePaymentMutation();
  const put = (k) => (e) => { const v = e.target.value; setForm((f) => ({ ...f, [k]: v })); };
  const submit = async (e) => {
    e.preventDefault();
    const ready = slip && (await readyToUpload(slip));
    if (slip && !ready) { toast.error("The slip is larger than 2 MB. Choose a smaller file."); return; }
    try {
      await pay({ id: hire.id, marketer_id: account.marketer_id, direction, slip: ready, ...form, amount: Number(form.amount) }).unwrap();
      toast.success("Payment saved.");
      onClose?.();
    } catch (err) {
      toast.error(err?.data?.message || "Could not save.");
    }
  };
  return (
    <form onSubmit={submit} className="mt-2 grid grid-cols-1 gap-3 rounded-lg bg-gray-50 p-3 sm:grid-cols-4">
      <p className="text-xs text-gray-700 sm:col-span-4">{back ? `Record money that ${account.name} gave back.` : `Send the money to ${account.name} yourself first, then record it here.`} At most {taka(most, "en")}.</p>
      {!back && <p className="text-xs text-gray-900 sm:col-span-4">{payTo.length ? <>Send it to: {payTo.map((a) => <b key={a.id} className="mr-3 inline-block break-all">{accountText(a)}</b>)}</> : "The marketer has not added a payment account yet. Ask them to add one under Earnings, or ask for the number."}</p>}
      <label className={label}>Amount ৳<input type="number" inputMode="decimal" step="0.01" min="1" max={most} required value={form.amount} onChange={put("amount")} className={input} /></label>
      <label className={label}>Method<select value={form.method} onChange={put("method")} className={input}>{Object.entries(METHODS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
      <label className={label}>Transaction no.<input value={form.trx_id} onChange={put("trx_id")} required={form.method !== "cash"} maxLength={100} className={input} /></label>
      <label className={label}>Note<input value={form.note} onChange={put("note")} maxLength={300} className={input} /></label>
      <label className={`${label} sm:col-span-4`}>Payment slip (optional, photo or PDF; the marketer sees it)<input type="file" accept={FILE_TYPES} onChange={(e) => setSlip(e.target.files?.[0] || null)} className="mt-1 block w-full text-xs font-normal text-gray-700 file:mr-2 file:rounded-lg file:border-0 file:bg-gray-200 file:px-3 file:py-2 file:font-bold file:text-gray-900" /></label>
      <div className="flex gap-2 sm:col-span-4"><button type="submit" disabled={isLoading} className={solid}>{isLoading && <Loader2 className="h-4 w-4 animate-spin" />}Save payment</button>{onClose && <button type="button" onClick={onClose} className={ghost}>Close</button>}</div>
    </form>
  );
}

/** The dropshipper paid ResellerBrain outside the website (cash, direct bKash, bank): record it, and it counts in their wallet. */
function OutsideForm({ hire, onDone }) {
  const [form, setForm] = useState({ amount: hire.money.short_by > 0 ? String(hire.money.short_by) : "", method: "cash", trx_id: "", paid_on: today(), note: "" });
  const [errors, setErrors] = useState({});
  const [add, { isLoading }] = useAddOutsidePaymentMutation();
  const put = (k) => (e) => { const v = e.target.value; setForm((f) => ({ ...f, [k]: v })); };
  const submit = async (e) => {
    e.preventDefault();
    try {
      await add({ id: hire.id, ...form, trx_id: form.trx_id.trim() || undefined, note: form.note.trim() || undefined, amount: Number(form.amount) }).unwrap();
      toast.success("Recorded. It is now in the dropshipper's balance.");
      onDone();
    } catch (err) {
      setErrors(err?.data?.errors || {});
      toast.error(err?.data?.message || "Could not save.");
    }
  };
  const Err = (k) => errors[k] && <span className="mt-1 block text-[11px] font-semibold text-rose-600">{errors[k][0]}</span>;
  return (
    <form onSubmit={submit} className="mt-2 grid grid-cols-1 gap-3 rounded-lg bg-gray-50 p-3 sm:grid-cols-2">
      <p className="text-xs text-gray-700 sm:col-span-2">Record only money you already received. It is added to the dropshipper&apos;s balance and to the cash report. The dropshipper then agrees to the total as usual.</p>
      <label className={label}>Amount ৳<input type="number" inputMode="decimal" step="0.01" min="1" max="1000000" required value={form.amount} onChange={put("amount")} className={input} />{Err("amount")}</label>
      <label className={label}>How did they pay?<select value={form.method} onChange={put("method")} className={input}>{Object.entries(METHODS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
      <label className={label}>Transaction no.{form.method === "cash" && " (optional)"}<input value={form.trx_id} onChange={put("trx_id")} required={form.method !== "cash"} maxLength={100} className={input} />{Err("trx_id")}</label>
      <label className={label}>Received on<input type="date" max={today()} required value={form.paid_on} onChange={put("paid_on")} className={input} />{Err("paid_on")}</label>
      <label className={`${label} sm:col-span-2`}>Note (optional)<input value={form.note} onChange={put("note")} maxLength={300} placeholder="Who took the money, where" className={input} /></label>
      <div className="flex gap-2 sm:col-span-2"><button type="submit" disabled={isLoading} className={solid}>{isLoading && <Loader2 className="h-4 w-4 animate-spin" />}Record payment</button><button type="button" onClick={onDone} className={ghost}>Close</button></div>
    </form>
  );
}

function OutsidePayments({ hire, ask }) {
  const [open, setOpen] = useState(false);
  const [remove, { isLoading }] = useRemoveOutsidePaymentMutation();
  const m = hire.money;
  const rows = m.outside_payments || [];
  if (!m.can_record_outside && !rows.length) return null;
  const del = async (p) => {
    if (!(await ask({ title: `Remove this payment of ${taka(p.amount, "en")}?`, text: "Use this only for a wrong entry. The money leaves the dropshipper's balance, and the entry stays here, crossed out.", yes: "Remove", danger: true }))) return;
    try { await remove({ id: hire.id, topupId: p.id }).unwrap(); toast.success("Removed."); } catch (err) { toast.error(err?.data?.message || "Could not remove."); }
  };
  return (
    <div id="hire-outside" className="scroll-mt-4 rounded-lg border border-gray-200 p-3">
      <p className="text-xs font-bold text-gray-900">Paid outside the website</p>
      {rows.length > 0 ? (
        <ul className="mt-1 divide-y divide-gray-100 text-xs text-gray-700">{rows.map((p) => (
          <li key={p.id} className="flex items-center justify-between gap-2 py-1.5">
            <span className={`min-w-0 break-words ${p.voided ? "text-gray-400 line-through" : ""}`}>{fmtDateTime(p.paid_at)} · <b>{taka(p.amount, "en")}</b> · {METHODS[p.method] || p.method} · {p.trx_id}{p.note && ` · ${p.note}`}{p.by && ` · by ${p.by}`}</span>
            {!p.voided && m.can_record_outside && <button type="button" disabled={isLoading} onClick={() => del(p)} aria-label="Remove this payment" className="p-1 text-gray-400 hover:text-rose-600"><Trash2 className="h-4 w-4" /></button>}
          </li>
        ))}</ul>
      ) : !open && <p className="mt-1 text-xs text-gray-600">Did the dropshipper give you cash, or send money directly? Record it here.</p>}
      {m.can_record_outside && (open ? <OutsideForm hire={hire} onDone={() => setOpen(false)} /> : <button type="button" onClick={() => setOpen(true)} className={`${ghost} mt-2`}>Record a payment from the dropshipper</button>)}
    </div>
  );
}

export function AdminMoney({ hire }) {
  const [review, { isLoading: checking }] = useReviewHireSpendMutation();
  const [voidPay, { isLoading: voiding }] = useVoidHirePaymentMutation();
  const [form, setForm] = useState(null); // {id, direction}
  const [zoom, setZoom] = useState(null);
  const [ask, question] = useAsk("en");
  const close = useCallback(() => setForm(null), []);
  const m = hire.money;
  if (!m) return null;
  const tk = (n) => taka(n, "en");
  const need = m.need;
  const expert = hire.freelancer?.business_name || hire.freelancer?.name;
  const waiting = m.spends.filter((s) => s.status === "pending").length;
  const check = async (s, approve) => {
    const answer = approve ? {} : await ask({
      title: `Do not accept ${usd(s.usd, "en")} of ${s.spent_on}?`, points: ["It is not paid to the marketer and not deducted from the dropshipper.", "The marketer can add it again with a better screenshot."],
      reason: { label: "Why? The marketer will see this", required: true, quick: ["The screenshot can not be read", "The amount does not match", "The date does not match", "Wrong ad account"] }, yes: "Do not accept", danger: true,
    });
    if (!answer) return;
    try { await review({ id: hire.id, spendId: s.id, approve, reason: answer.reason || undefined }).unwrap(); toast.success("Saved."); } catch (err) { toast.error(err?.data?.message || "Could not save."); }
  };
  const remove = async (p) => {
    if (!(await ask({ title: `Remove this payment of ${tk(p.amount)}?`, text: "Use this only for a wrong entry. It stays in the list, crossed out, and no longer counts.", yes: "Remove", danger: true }))) return;
    try { await voidPay({ id: hire.id, paymentId: p.id }).unwrap(); toast.success("Removed."); } catch (err) { toast.error(err?.data?.message || "Could not remove."); }
  };
  const state = m.status === "settled" ? ["bg-emerald-50 border-emerald-200", `Closed. ${tk(m.charged_ads + m.charged_fee)} was deducted from the dropshipper's wallet, ${tk(m.unlocked)} was unlocked.`]
    : m.waiting_dropshipper ? ["bg-indigo-50 border-indigo-200", `Waiting for the dropshipper to agree to ${tk(need.total)}${m.status ? ` (now locked: ${tk(m.locked_ads + m.locked_fee)})` : ""}.${m.short_by > 0 ? ` Their balance is ${tk(m.short_by)} too low.` : ""}`]
        : m.status === "locked" ? ["bg-emerald-50 border-emerald-200", `${tk(m.locked_ads + m.locked_fee)} is locked in the dropshipper's wallet. It is deducted when the job ends.`]
          : ["bg-gray-50 border-gray-200", "No money is locked yet. The dropshipper is asked to agree to the total after the expert accepts the job."];

  return (
    <section id="hire-money" className={`${box} scroll-mt-4 space-y-4`}>
      {question}
      <h3 className="flex items-center gap-1.5 text-sm font-bold text-gray-900"><Wallet className="h-4 w-4 text-teal-600" />Money</h3>
      <p className={`rounded-lg border px-3 py-2 text-xs text-gray-900 ${state[0]}`}>{state[1]}</p>
      <OutsidePayments hire={hire} ask={ask} />
      {m.status && (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Tile name={m.status === "settled" ? "Agreed ad budget" : "Ad budget locked"} value={tk(m.locked_ads)} />
          <Tile name={m.status === "settled" ? "Agreed service charge" : "Service charge locked"} value={tk(m.locked_fee)} />
          <Tile name="Approved ad spend" value={tk(m.spent)} hint={`${usd(m.spent_usd, "en")}${m.left_usd != null ? ` · ${usd(m.left_usd, "en")} left` : ""}`} />
          {m.status === "settled" ? <Tile name="ResellerBrain's income" value={tk(m.income)} cls={m.income < 0 ? "text-rose-700" : "text-emerald-700"} /> : <Tile name="Agreed on" value={fmtDateTime(m.agreed_at)} />}
        </div>
      )}

      {m.spends.length > 0 && (
        <div>
          <p className="text-xs font-bold text-gray-900">Ad spend{waiting > 0 && <span className="ml-1.5 rounded bg-amber-100 px-1.5 py-0.5 text-[11px] text-gray-900">{waiting} to check</span>}</p>
          <ul className="mt-1 divide-y divide-gray-100">{m.spends.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center gap-3 py-2 text-xs text-gray-700">
              <button type="button" onClick={() => setZoom(imageUrl(s.image))} aria-label="Open screenshot" className="h-12 w-20 shrink-0 cursor-zoom-in overflow-hidden rounded bg-gray-100"><img src={imageUrl(s.image)} alt="" loading="lazy" className="h-full w-full object-cover" /></button>
              <div className="min-w-[170px] flex-1">
                <p><b className="text-sm text-gray-900">{usd(s.usd, "en")}</b> · {s.spent_on} · {s.by}</p>
                <p className="text-gray-600">Dropshipper {tk(s.charge)} · marketer {tk(s.cost)}</p>
                {s.note && <p className="break-words text-gray-500">{s.note}</p>}{s.reject_reason && <p className="break-words text-rose-700">{s.reject_reason}</p>}
              </div>
              <SpendPill status={s.status} />
              {m.status === "locked" && (
                <span className="flex gap-1.5">
                  {s.status !== "approved" && <button type="button" disabled={checking} onClick={() => check(s, true)} className={ghost}><Check className="h-3.5 w-3.5 text-emerald-600" />Approve</button>}
                  {s.status !== "rejected" && <button type="button" disabled={checking} onClick={() => check(s, false)} className={ghost}><X className="h-3.5 w-3.5 text-rose-600" />Reject</button>}
                </span>
              )}
            </li>
          ))}</ul>
        </div>
      )}

      {m.left_usd > 0 && hire.status === "active" && (
        <details className="rounded-lg border border-gray-200 p-3">
          <summary className="cursor-pointer text-xs font-bold text-gray-900">Add ad spend for {expert}</summary>
          <p className="my-2 text-xs text-gray-700">Use this when {expert} does not add it. It counts as spent on their card, so ResellerBrain will give them this money.</p>
          <SpendForm hire={hire} lang="en" forExpert />
        </details>
      )}

      {m.status && m.accounts.map((a) => (
        <div key={a.marketer_id} className="rounded-lg border border-gray-200 p-3">
          <p className="text-xs font-bold text-gray-900">Marketer: {a.name}</p>
          <div className="mt-1.5 space-y-1 text-xs text-gray-700">
            <Line name="Approved ad cost" value={tk(a.cost)} />
            <Line name="Service charge" value={a.open ? "when completed" : tk(a.fee)} />
            {a.open && <Line name="Whole job, if completed as planned" value={tk(a.expected)} />}
            <Line name="Paid so far" value={tk(a.paid)} />
            {!a.open && <Line name={a.due < 0 ? "Marketer will give back" : "ResellerBrain will give"} value={tk(Math.abs(a.due))} strong />}
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {a.can_pay > 0 && <button type="button" onClick={() => setForm({ id: a.marketer_id, direction: "out" })} className={ghost}>Record a payment</button>}
            {a.paid > 0 && <button type="button" onClick={() => setForm({ id: a.marketer_id, direction: "back" })} className={ghost}>Record money given back</button>}
          </div>
          {form?.id === a.marketer_id && <PayForm key={form.direction} hire={hire} account={a} direction={form.direction} onClose={close} />}
        </div>
      ))}

      {m.payments.length > 0 && (
        <div>
          <p className="text-xs font-bold text-gray-900">Payments</p>
          <ul className="mt-1 divide-y divide-gray-100 text-xs text-gray-700">{m.payments.map((p) => (
            <li key={p.id} className="flex items-center justify-between gap-2 py-1.5">
              <span className={p.voided_at ? "text-gray-400 line-through" : ""}>{fmtDateTime(p.paid_at)} · <b>{p.direction === "back" && "− "}{tk(p.amount)}</b> · {METHODS[p.method] || p.method}{p.trx_id && ` · ${p.trx_id}`} · {p.direction === "back" ? "from" : "to"} {p.to}{p.note && ` · ${p.note}`}{p.by && ` · by ${p.by}`}</span>
              {p.has_slip && <PrivateFile path={`/admin/marketers/payouts/job/${p.id}/slip`} label="Slip" />}
              {!p.voided_at && <button type="button" disabled={voiding} onClick={() => remove(p)} aria-label="Remove this payment" className="p-1 text-gray-400 hover:text-rose-600"><Trash2 className="h-4 w-4" /></button>}
            </li>
          ))}</ul>
        </div>
      )}
      {zoom && <ImageViewer src={zoom} onClose={() => setZoom(null)} />}
    </section>
  );
}
