/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import {
  ArrowLeftRight, CalendarDays, Check, Factory, Loader2, MessageCircle, Package, Pencil, Phone, Plus, RotateCcw, Search, Trash2, X,
} from "lucide-react";
import { toast } from "sonner";
import {
  useGetProductSourcingCandidatesQuery, useGetProductSourcingQuery, useProductSourcingActionMutation,
} from "../../../../redux/features/product";
import ChangeVendorModal from "./ChangeVendorModal";

/**
 * Admin product page → product command center, phase 2 ("ভেন্ডর ও স্টক"):
 *  - current vendor + potential vendors (an existing vendor or a supplier lead) with quote, MOQ, status;
 *  - stock requirements ("৫০০ পিস লাগবে ২০ ডিসেম্বরের মধ্যে") against current stock.
 */

const STATUS = {
  contacted: { label: "যোগাযোগ হয়েছে", cls: "bg-slate-100 text-slate-700" },
  quoted: { label: "দাম পেয়েছি", cls: "bg-sky-100 text-sky-800" },
  sample: { label: "স্যাম্পল", cls: "bg-violet-100 text-violet-800" },
  approved: { label: "অনুমোদিত", cls: "bg-green-100 text-green-800" },
  rejected: { label: "বাতিল", cls: "bg-red-100 text-red-700" },
};
const REQ_STATUS = { open: "চলমান", done: "সম্পন্ন", cancelled: "বাতিল" };

const bn = (n) => Number(n || 0).toLocaleString("bn-BD");
const money = (n) => (n == null ? "—" : `৳${Number(n).toLocaleString("bn-BD")}`);
const dateBn = (d) => (d ? new Date(`${d}T00:00:00`).toLocaleDateString("bn-BD", { day: "numeric", month: "short", year: "numeric" }) : "");
const waLink = (phone) => {
  const d = String(phone || "").replace(/\D/g, "");
  if (!d) return null;
  return `https://wa.me/${d.startsWith("880") ? d : d.startsWith("0") ? `88${d}` : d}`;
};
const input = "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20";
const label = "mb-1 block text-xs font-semibold text-gray-600";

function TypeTag({ type }) {
  return type === "vendor"
    ? <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-bold text-blue-700 ring-1 ring-blue-100">ভেন্ডর</span>
    : <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold text-amber-800 ring-1 ring-amber-100">সাপ্লায়ার লিড</span>;
}

function Contact({ phone }) {
  if (!phone) return null;
  const wa = waLink(phone);
  return (
    <span className="inline-flex items-center gap-2 text-xs text-gray-500">
      <a href={`tel:${phone}`} className="inline-flex items-center gap-0.5 hover:text-gray-800"><Phone className="h-3 w-3" />{phone}</a>
      {wa && <a href={wa} target="_blank" rel="noreferrer" className="inline-flex items-center gap-0.5 text-green-700 hover:underline"><MessageCircle className="h-3 w-3" />WhatsApp</a>}
    </span>
  );
}

/* ---------- add a potential vendor ---------- */
function AddPotential({ productId, onDone, act, busy }) {
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const [picked, setPicked] = useState(null);
  const [form, setForm] = useState({ quote_price: "", moq: "", note: "", status: "contacted" });
  useEffect(() => { const t = setTimeout(() => setQ(search.trim()), 300); return () => clearTimeout(t); }, [search]);
  const { data, isFetching } = useGetProductSourcingCandidatesQuery({ id: productId, search: q });
  const vendors = data?.data?.vendors || [];
  const leads = data?.data?.leads || [];

  const submit = async (e) => {
    e.preventDefault();
    if (!picked) return;
    const ok = await act("add-potential", {
      [picked.type === "vendor" ? "vendor_id" : "lead_id"]: picked.id,
      quote_price: form.quote_price === "" ? null : Number(form.quote_price),
      moq: form.moq === "" ? null : Number(form.moq),
      note: form.note.trim() || null,
      status: form.status,
    }, "পটেনশিয়াল ভেন্ডর যোগ হয়েছে");
    if (ok) onDone();
  };

  const Row = ({ c }) => (
    <li>
      <button type="button" onClick={() => setPicked(c)}
        className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-gray-50 ${picked?.type === c.type && picked?.id === c.id ? "bg-red-50 ring-1 ring-red-200" : ""}`}>
        <span className="min-w-0">
          <span className="block truncate font-semibold text-gray-800">{c.name}</span>
          <span className="block text-xs text-gray-500">{c.phone || "—"}{c.lead_status ? ` · লিড: ${c.lead_status}` : ""}</span>
        </span>
        <TypeTag type={c.type} />
      </button>
    </li>
  );

  return (
    <form onSubmit={submit} className="mt-3 rounded-xl border border-dashed border-gray-300 bg-gray-50/60 p-4">
      <div className="mb-3 flex items-center justify-between">
        <h4 className="text-sm font-bold text-gray-800">পটেনশিয়াল ভেন্ডর যোগ করুন</h4>
        <button type="button" onClick={onDone} aria-label="বন্ধ" className="rounded p-1 text-gray-400 hover:bg-gray-200 hover:text-gray-700"><X className="h-4 w-4" /></button>
      </div>
      {!picked ? (
        <>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="ভেন্ডর বা সাপ্লায়ার লিড খুঁজুন (নাম / ফোন)" className={`${input} pl-9`} autoFocus />
          </div>
          <div className="mt-2 max-h-72 overflow-y-auto rounded-lg border border-gray-200 bg-white p-1">
            {isFetching && !vendors.length && !leads.length ? (
              <div className="flex justify-center py-6"><Loader2 className="h-4 w-4 animate-spin text-gray-400" /></div>
            ) : !vendors.length && !leads.length ? (
              <p className="py-6 text-center text-xs text-gray-500">কিছু পাওয়া যায়নি। নতুন সাপ্লায়ার হলে আগে Leads পেজে “supplier” রোলে লিড যোগ করুন।</p>
            ) : (
              <>
                {vendors.length > 0 && <p className="px-3 pb-1 pt-2 text-[10px] font-bold uppercase tracking-wide text-gray-400">ভেন্ডর</p>}
                <ul>{vendors.map((c) => <Row key={`v${c.id}`} c={c} />)}</ul>
                {leads.length > 0 && <p className="px-3 pb-1 pt-2 text-[10px] font-bold uppercase tracking-wide text-gray-400">সাপ্লায়ার লিড</p>}
                <ul>{leads.map((c) => <Row key={`l${c.id}`} c={c} />)}</ul>
              </>
            )}
          </div>
        </>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2 rounded-lg bg-white px-3 py-2 ring-1 ring-gray-200">
            <span className="min-w-0"><span className="block truncate text-sm font-bold text-gray-800">{picked.name}</span><span className="text-xs text-gray-500">{picked.phone}</span></span>
            <span className="flex items-center gap-2"><TypeTag type={picked.type} />
              <button type="button" onClick={() => setPicked(null)} className="text-xs font-semibold text-red-600 hover:underline">পরিবর্তন</button></span>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div><label htmlFor="pv-quote" className={label}>দাম (প্রতি পিস) ৳</label>
              <input id="pv-quote" type="number" min="0" value={form.quote_price} onChange={(e) => setForm((f) => ({ ...f, quote_price: e.target.value }))} className={input} /></div>
            <div><label htmlFor="pv-moq" className={label}>MOQ (সর্বনিম্ন অর্ডার)</label>
              <input id="pv-moq" type="number" min="1" value={form.moq} onChange={(e) => setForm((f) => ({ ...f, moq: e.target.value }))} className={input} /></div>
            <div className="col-span-2 sm:col-span-1"><label htmlFor="pv-status" className={label}>স্ট্যাটাস</label>
              <select id="pv-status" value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))} className={input}>
                {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
              </select></div>
          </div>
          <div><label htmlFor="pv-note" className={label}>নোট</label>
            <input id="pv-note" value={form.note} maxLength={2000} onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))} placeholder="যেমন: শুক্রবার স্যাম্পল পাঠাবে" className={input} /></div>
          <button type="submit" disabled={busy} className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60">
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}যোগ করুন
          </button>
        </div>
      )}
    </form>
  );
}

/* ---------- one potential vendor ---------- */
function PotentialRow({ p, act, busy, onSwitch }) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ quote_price: p.quote_price ?? "", moq: p.moq ?? "", note: p.note || "" });

  const save = async () => {
    const ok = await act("update-potential", {
      rowId: p.id, quote_price: form.quote_price === "" ? null : Number(form.quote_price),
      moq: form.moq === "" ? null : Number(form.moq), note: form.note.trim() || null,
    }, "আপডেট হয়েছে");
    if (ok) setEditing(false);
  };

  return (
    <li className={`rounded-xl border p-3 ${p.status === "approved" ? "border-green-200 bg-green-50/40" : p.status === "rejected" ? "border-gray-200 bg-gray-50 opacity-70" : "border-gray-200 bg-white"}`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-semibold text-gray-800">{p.name}</span>
            <TypeTag type={p.type} />
          </div>
          <Contact phone={p.phone} />
        </div>
        <select aria-label="স্ট্যাটাস" value={p.status} disabled={busy}
          onChange={(e) => act("update-potential", { rowId: p.id, status: e.target.value }, `স্ট্যাটাস: ${STATUS[e.target.value].label}`)}
          className={`rounded-full border-0 px-2.5 py-1 text-xs font-bold focus:ring-2 focus:ring-red-500/30 ${STATUS[p.status]?.cls}`}>
          {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
      </div>

      {editing ? (
        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <input type="number" min="0" aria-label="দাম" placeholder="দাম ৳" value={form.quote_price} onChange={(e) => setForm((f) => ({ ...f, quote_price: e.target.value }))} className={input} />
          <input type="number" min="1" aria-label="MOQ" placeholder="MOQ" value={form.moq} onChange={(e) => setForm((f) => ({ ...f, moq: e.target.value }))} className={input} />
          <input aria-label="নোট" placeholder="নোট" value={form.note} onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))} className={`${input} col-span-2`} />
          <div className="col-span-2 flex gap-2 sm:col-span-4">
            <button type="button" disabled={busy} onClick={save} className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"><Check className="h-3.5 w-3.5" />সেভ</button>
            <button type="button" onClick={() => setEditing(false)} className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-semibold text-gray-600 hover:bg-gray-50">বাতিল</button>
          </div>
        </div>
      ) : (
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-600">
          <span>দাম: <b className="text-gray-900">{money(p.quote_price)}</b></span>
          <span>MOQ: <b className="text-gray-900">{p.moq ? bn(p.moq) : "—"}</b></span>
          {p.note && <span className="min-w-0 basis-full text-gray-500 sm:basis-auto">📝 {p.note}</span>}
        </div>
      )}

      {!editing && (
        <div className="mt-2 flex flex-wrap items-center gap-1 border-t border-gray-100 pt-2">
          <button type="button" onClick={() => setEditing(true)} className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-gray-600 hover:bg-gray-100"><Pencil className="h-3.5 w-3.5" />এডিট</button>
          {p.can_switch && (
            <button type="button" onClick={() => onSwitch(p)}
              className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold ${p.status === "approved" ? "bg-green-600 text-white hover:bg-green-700" : "text-blue-700 hover:bg-blue-50"}`}>
              <ArrowLeftRight className="h-3.5 w-3.5" />এই ভেন্ডরে সুইচ করুন
            </button>
          )}
          {p.type === "lead" && p.status === "approved" && (
            <span className="text-[11px] text-amber-700">সুইচ করতে আগে এই সাপ্লায়ারকে ভেন্ডর অ্যাকাউন্ট খুলে দিন</span>
          )}
          <button type="button" disabled={busy} aria-label="মুছুন"
            onClick={() => window.confirm(`"${p.name}" তালিকা থেকে সরাবেন?`) && act("remove-potential", { rowId: p.id }, "সরানো হয়েছে")}
            className="ml-auto rounded-lg p-1 text-gray-400 hover:bg-red-50 hover:text-red-600"><Trash2 className="h-3.5 w-3.5" /></button>
        </div>
      )}
    </li>
  );
}

/* ---------- stock requirements ---------- */
function AddRequirement({ suppliers, act, busy, onDone }) {
  const [form, setForm] = useState({ target_qty: "", needed_by: "", potential_vendor_id: "", note: "" });
  const submit = async (e) => {
    e.preventDefault();
    if (!Number(form.target_qty)) { toast.error("কত পিস লাগবে লিখুন"); return; }
    const ok = await act("add-requirement", {
      target_qty: Number(form.target_qty), needed_by: form.needed_by || null,
      potential_vendor_id: form.potential_vendor_id ? Number(form.potential_vendor_id) : null, note: form.note.trim() || null,
    }, "স্টক রিকোয়ারমেন্ট যোগ হয়েছে");
    if (ok) onDone();
  };
  return (
    <form onSubmit={submit} className="mt-3 grid grid-cols-2 gap-3 rounded-xl border border-dashed border-gray-300 bg-gray-50/60 p-4 sm:grid-cols-4">
      <div><label htmlFor="sr-qty" className={label}>কত পিস লাগবে *</label>
        <input id="sr-qty" type="number" min="1" value={form.target_qty} onChange={(e) => setForm((f) => ({ ...f, target_qty: e.target.value }))} className={input} autoFocus /></div>
      <div><label htmlFor="sr-date" className={label}>কবের মধ্যে</label>
        <input id="sr-date" type="date" value={form.needed_by} onChange={(e) => setForm((f) => ({ ...f, needed_by: e.target.value }))} className={input} /></div>
      <div className="col-span-2"><label htmlFor="sr-sup" className={label}>কে দেবে</label>
        <select id="sr-sup" value={form.potential_vendor_id} onChange={(e) => setForm((f) => ({ ...f, potential_vendor_id: e.target.value }))} className={input}>
          <option value="">বর্তমান ভেন্ডর / ঠিক হয়নি</option>
          {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name} ({STATUS[s.status]?.label})</option>)}
        </select></div>
      <div className="col-span-2 sm:col-span-3"><label htmlFor="sr-note" className={label}>নোট</label>
        <input id="sr-note" value={form.note} onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))} placeholder="যেমন: ঈদ ক্যাম্পেইনের জন্য" className={input} /></div>
      <div className="col-span-2 flex items-end gap-2 sm:col-span-1">
        <button type="submit" disabled={busy} className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-red-600 px-3 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60">{busy && <Loader2 className="h-4 w-4 animate-spin" />}যোগ</button>
        <button type="button" onClick={onDone} aria-label="বন্ধ" className="rounded-lg border border-gray-300 p-2 text-gray-500 hover:bg-gray-100"><X className="h-4 w-4" /></button>
      </div>
    </form>
  );
}

function RequirementRow({ r, stock, act, busy }) {
  const open = r.status === "open";
  const reached = stock >= r.target_qty;
  return (
    <li className={`rounded-xl border p-3 ${!open ? "border-gray-200 bg-gray-50 opacity-75" : r.is_overdue ? "border-red-200 bg-red-50/40" : "border-gray-200 bg-white"}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-sm">
          <b className="text-gray-900">{bn(r.target_qty)} পিস</b>
          {r.needed_by && <span className={`ml-2 inline-flex items-center gap-1 text-xs ${r.is_overdue ? "font-bold text-red-700" : "text-gray-500"}`}><CalendarDays className="h-3 w-3" />{dateBn(r.needed_by)}{r.is_overdue && " · সময় পার"}</span>}
          {r.supplier_name && <span className="ml-2 text-xs text-gray-500">· {r.supplier_name}</span>}
        </div>
        <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${open ? (reached ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800") : r.status === "done" ? "bg-green-100 text-green-800" : "bg-gray-200 text-gray-600"}`}>
          {open ? (reached ? "স্টক পূরণ হয়েছে" : `${bn(r.shortfall)} পিস বাকি`) : REQ_STATUS[r.status]}
        </span>
      </div>
      {open && (
        <div className="mt-2">
          <div className="h-2 overflow-hidden rounded-full bg-gray-100" role="progressbar" aria-valuenow={r.progress} aria-valuemin={0} aria-valuemax={100}>
            <div className={`h-full rounded-full ${reached ? "bg-green-500" : r.is_overdue ? "bg-red-500" : "bg-amber-500"}`} style={{ width: `${r.progress}%` }} />
          </div>
          <p className="mt-1 text-[11px] text-gray-500">এখন স্টক {bn(stock)} / {bn(r.target_qty)} ({bn(r.progress)}%)</p>
        </div>
      )}
      {r.note && <p className="mt-1 text-xs text-gray-500">📝 {r.note}</p>}
      <div className="mt-2 flex flex-wrap items-center gap-1 border-t border-gray-100 pt-2">
        {open ? (
          <>
            <button type="button" disabled={busy} onClick={() => act("update-requirement", { rowId: r.id, status: "done" }, "সম্পন্ন হিসেবে মার্ক হয়েছে")}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-green-700 hover:bg-green-50"><Check className="h-3.5 w-3.5" />সম্পন্ন</button>
            <button type="button" disabled={busy} onClick={() => act("update-requirement", { rowId: r.id, status: "cancelled" }, "বাতিল করা হয়েছে")}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-gray-600 hover:bg-gray-100"><X className="h-3.5 w-3.5" />বাতিল</button>
          </>
        ) : (
          <button type="button" disabled={busy} onClick={() => act("update-requirement", { rowId: r.id, status: "open" }, "আবার চালু হয়েছে")}
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-gray-600 hover:bg-gray-100"><RotateCcw className="h-3.5 w-3.5" />আবার চালু</button>
        )}
        <button type="button" disabled={busy} aria-label="মুছুন"
          onClick={() => window.confirm("এই রিকোয়ারমেন্ট মুছে ফেলবেন?") && act("remove-requirement", { rowId: r.id }, "মুছে ফেলা হয়েছে")}
          className="ml-auto rounded-lg p-1 text-gray-400 hover:bg-red-50 hover:text-red-600"><Trash2 className="h-3.5 w-3.5" /></button>
      </div>
    </li>
  );
}

/* ---------- card ---------- */
export default function ProductSourcingCard({ product }) {
  const productId = String(product.id);
  const { data, isLoading, isError, refetch } = useGetProductSourcingQuery(productId);
  const [run, { isLoading: busy }] = useProductSourcingActionMutation();
  const [adding, setAdding] = useState(false);
  const [addingReq, setAddingReq] = useState(false);
  const [switchTo, setSwitchTo] = useState(null);
  const s = data?.data;

  const act = async (action, body, done) => {
    try {
      await run({ id: productId, action, ...body }).unwrap();
      if (done) toast.success(done);
      return true;
    } catch (e) {
      toast.error(e?.data?.message || "সমস্যা হয়েছে");
      return false;
    }
  };

  if (isLoading) return <div className="flex justify-center rounded-xl border border-gray-200 bg-white p-6"><Loader2 className="h-5 w-5 animate-spin text-gray-400" /></div>;
  if (isError || !s) {
    return <div className="rounded-xl border border-gray-200 bg-white p-5 text-sm text-gray-500">ভেন্ডর ও স্টক লোড করা যায়নি। <button type="button" onClick={refetch} className="font-semibold text-red-600 hover:underline">আবার চেষ্টা করুন</button></div>;
  }

  const suppliers = s.potential_vendors.filter((p) => p.status !== "rejected");

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-sm font-bold text-gray-800"><Factory className="h-4 w-4 text-gray-500" />ভেন্ডর ও স্টক</h2>
        <div className="flex flex-wrap gap-1.5 text-[11px] font-bold">
          <span className="rounded-full bg-blue-50 px-2 py-0.5 text-blue-700">🏭 {bn(s.counts.potential_vendors)}টি পটেনশিয়াল ভেন্ডর</span>
          <span className={`rounded-full px-2 py-0.5 ${s.stock.is_low ? "bg-red-50 text-red-700" : "bg-gray-100 text-gray-700"}`}>📦 স্টক {bn(s.stock.current)}{s.stock.is_low ? " · কম" : ""}</span>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Vendors */}
        <section>
          <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-gray-500">ভেন্ডর</h3>
          {s.current_vendor ? (
            <div className="mb-2 rounded-xl border border-blue-200 bg-blue-50/50 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-gray-800">{s.current_vendor.name}</span>
                <span className="rounded-full bg-blue-600 px-2 py-0.5 text-[10px] font-bold text-white">বর্তমান ভেন্ডর</span>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1">
                <Contact phone={s.current_vendor.phone} />
                <span className="text-xs text-gray-600">ভেন্ডর প্রাইস: <b className="text-gray-900">{money(s.current_vendor.unit_price)}</b></span>
              </div>
            </div>
          ) : <p className="mb-2 text-xs text-gray-500">এই প্রোডাক্টের কোনো ভেন্ডর নেই।</p>}

          {s.potential_vendors.length > 0 ? (
            <ul className="space-y-2">
              {s.potential_vendors.map((p) => <PotentialRow key={p.id} p={p} act={act} busy={busy} onSwitch={setSwitchTo} />)}
            </ul>
          ) : !adding && (
            <p className="rounded-lg bg-gray-50 px-3 py-4 text-center text-xs text-gray-500">এখনো কোনো পটেনশিয়াল ভেন্ডর নেই। অন্য ভেন্ডর বা সাপ্লায়ার লিড যোগ করুন — দাম ও MOQ তুলনা করতে পারবেন।</p>
          )}

          {adding ? <AddPotential productId={productId} act={act} busy={busy} onDone={() => setAdding(false)} /> : (
            <button type="button" onClick={() => setAdding(true)} className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-red-600 hover:underline"><Plus className="h-3.5 w-3.5" />পটেনশিয়াল ভেন্ডর যোগ করুন</button>
          )}
        </section>

        {/* Stock */}
        <section>
          <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-gray-500">স্টক রিকোয়ারমেন্ট</h3>
          <div className="mb-2 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl bg-gray-50 px-3 py-2 text-xs text-gray-600">
            <span className="inline-flex items-center gap-1"><Package className="h-3.5 w-3.5" />বর্তমান স্টক: <b className={s.stock.is_low ? "text-red-700" : "text-gray-900"}>{bn(s.stock.current)}</b></span>
            {s.stock.low_stock_quantity != null && <span>লো-স্টক সীমা: <b className="text-gray-900">{bn(s.stock.low_stock_quantity)}</b></span>}
          </div>
          {s.requirements.length > 0 ? (
            <ul className="space-y-2">{s.requirements.map((r) => <RequirementRow key={r.id} r={r} stock={s.stock.current} act={act} busy={busy} />)}</ul>
          ) : !addingReq && (
            <p className="rounded-lg bg-gray-50 px-3 py-4 text-center text-xs text-gray-500">ক্যাম্পেইনের আগে কত পিস লাগবে সেট করুন — যেমন “৫০০ পিস, ২০ ডিসেম্বরের মধ্যে”।</p>
          )}
          {addingReq ? <AddRequirement suppliers={suppliers} act={act} busy={busy} onDone={() => setAddingReq(false)} /> : (
            <button type="button" onClick={() => setAddingReq(true)} className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-red-600 hover:underline"><Plus className="h-3.5 w-3.5" />স্টক রিকোয়ারমেন্ট যোগ করুন</button>
          )}
        </section>
      </div>

      {switchTo && (
        <ChangeVendorModal product={product} initialVendorId={switchTo.vendor_id}
          initialReason={`পটেনশিয়াল ভেন্ডর (${STATUS[switchTo.status]?.label})${switchTo.quote_price != null ? ` · দাম ৳${switchTo.quote_price}` : ""}`}
          onClose={() => setSwitchTo(null)} />
      )}
    </div>
  );
}

ProductSourcingCard.propTypes = { product: PropTypes.object.isRequired };
