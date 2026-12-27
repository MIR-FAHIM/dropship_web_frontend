/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { Check, Loader2, Megaphone, MessageCircle, Pencil, Phone, Plus, Search, Send, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import {
  useGetProductCampaignCandidatesQuery, useGetProductCampaignQuery, useProductCampaignActionMutation,
} from "../../../../redux/features/product";

/**
 * Admin product page → product command center, phase 3 ("ক্যাম্পেইন ড্রপশিপার"):
 * dropshippers the team pushes to run a campaign with this product, their orders of it (counted live
 * from real orders since they were added), and "send to dropshipper" (app notification + WhatsApp).
 * They see the product on their dashboard as soon as they are added, and answer there.
 */

const STATUS = {
  invited: { label: "ইনভাইট করা", cls: "bg-slate-100 text-slate-700" },
  agreed: { label: "রাজি হয়েছে", cls: "bg-sky-100 text-sky-800" },
  running: { label: "অ্যাড চলছে", cls: "bg-green-100 text-green-800" },
  stopped: { label: "বন্ধ", cls: "bg-gray-200 text-gray-600" },
};

/** What the dropshipper answered on the dashboard. */
const ANSWER = {
  run: { label: "অ্যাড চালাতে রাজি", cls: "bg-sky-100 text-sky-800" },
  help: { label: "সাহায্য চেয়েছেন", cls: "bg-red-100 text-red-800" },
  running: { label: "অ্যাড চালু করেছেন", cls: "bg-green-100 text-green-800" },
  no: { label: "আগ্রহী না", cls: "bg-gray-200 text-gray-700" },
};

const bn = (n) => Number(n || 0).toLocaleString("bn-BD");
const when = (iso) => (iso ? new Date(String(iso).replace(" ", "T")).toLocaleDateString("bn-BD", { day: "numeric", month: "short" }) : "");
const waLink = (phone, text) => {
  const d = String(phone || "").replace(/\D/g, "");
  if (!d) return null;
  const num = d.startsWith("880") ? d : d.startsWith("0") ? `88${d}` : d;
  return `https://wa.me/${num}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
};
const input = "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20";

/* ---------- add dropshippers ---------- */
function AddDropshippers({ productId, act, busy, onDone }) {
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const [picked, setPicked] = useState({});
  useEffect(() => { const t = setTimeout(() => setQ(search.trim()), 300); return () => clearTimeout(t); }, [search]);
  const { data, isFetching } = useGetProductCampaignCandidatesQuery({ id: productId, search: q });
  const list = data?.data || [];
  const ids = Object.keys(picked).map(Number);

  const toggle = (u) => setPicked((p) => {
    const next = { ...p };
    if (next[u.id]) delete next[u.id]; else next[u.id] = u;
    return next;
  });
  const submit = async () => {
    if (!ids.length) return;
    if (await act("add", { user_ids: ids }, `${bn(ids.length)} জন ড্রপশিপার যোগ হয়েছে`)) onDone();
  };

  return (
    <div className="mt-3 rounded-xl border border-dashed border-gray-300 bg-gray-50/60 p-4">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h4 className="text-sm font-bold text-gray-800">ড্রপশিপার যোগ করুন</h4>
          <p className="text-xs text-gray-600">গত ৩০ দিনে যারা এই প্রোডাক্ট বেশি দেখেছেন তারা আগে। যোগ করলেই প্রোডাক্টটি তাদের ড্যাশবোর্ডে দেখাবে।</p>
        </div>
        <button type="button" onClick={onDone} aria-label="বন্ধ" className="rounded p-1 text-gray-400 hover:bg-gray-200 hover:text-gray-700"><X className="h-4 w-4" /></button>
      </div>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="নাম, ফোন বা ID দিয়ে খুঁজুন" className={`${input} pl-9`} autoFocus />
      </div>
      <ul className="mt-2 max-h-72 overflow-y-auto rounded-lg border border-gray-200 bg-white p-1">
        {isFetching && !list.length ? (
          <li className="flex justify-center py-6"><Loader2 className="h-4 w-4 animate-spin text-gray-400" /></li>
        ) : !list.length ? (
          <li className="py-6 text-center text-xs text-gray-500">কোনো ড্রপশিপার পাওয়া যায়নি</li>
        ) : list.map((u) => (
          <li key={u.id}>
            <label className={`flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-gray-50 ${picked[u.id] ? "bg-red-50" : ""}`}>
              <input type="checkbox" checked={!!picked[u.id]} onChange={() => toggle(u)} className="h-4 w-4 rounded border-gray-300 text-red-600 focus:ring-red-500" />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold text-gray-800">{u.name} <span className="font-normal text-gray-400">#{u.id}</span></span>
                <span className="block text-xs text-gray-500">{u.phone || "—"}{u.is_banned ? " · ব্যানড" : ""}</span>
                {u.all_clicks_30d !== undefined && (
                  <span className="block text-xs text-gray-600">
                    {u.all_clicks_30d > 0 ? `৩০ দিনে সব প্রোডাক্ট ${bn(u.all_clicks_30d)} বার দেখেছেন` : "৩০ দিনে কোনো প্রোডাক্ট দেখেননি"}
                    {u.orders_any_product > 0 ? ` · মোট ${bn(u.orders_any_product)}টি অর্ডার` : " · এখনো অর্ডার করেননি"}
                  </span>
                )}
                {(u.clicks_30d > 0 || u.orders_all_time > 0) && (
                  <span className="mt-1 flex flex-wrap gap-1.5">
                  {u.clicks_30d > 0 && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-gray-900">🔥 এটি {bn(u.clicks_30d)} বার দেখেছেন</span>}
                  {u.orders_all_time > 0 && <span className="rounded-full bg-green-50 px-2 py-0.5 text-[11px] font-bold text-green-700">আগে {bn(u.orders_all_time)}টি অর্ডার</span>}
                  </span>
                )}
              </span>
            </label>
          </li>
        ))}
      </ul>
      <button type="button" disabled={busy || !ids.length} onClick={submit}
        className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50">
        {busy && <Loader2 className="h-4 w-4 animate-spin" />}{ids.length ? `${bn(ids.length)} জন যোগ করুন` : "ড্রপশিপার বেছে নিন"}
      </button>
    </div>
  );
}

/* ---------- one dropshipper ---------- */
function Row({ r, message, act, busy, selected, onSelect }) {
  const [editing, setEditing] = useState(false);
  const [note, setNote] = useState(r.note || "");
  const o = r.orders;
  const wa = waLink(r.phone, message);

  return (
    <li className={`rounded-xl border p-3 ${r.status === "running" ? "border-green-200 bg-green-50/30" : r.status === "stopped" ? "border-gray-200 bg-gray-50 opacity-70" : "border-gray-200 bg-white"}`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <label className="flex min-w-0 cursor-pointer items-start gap-2">
          <input type="checkbox" checked={selected} onChange={onSelect} aria-label={`${r.name} বেছে নিন`} className="mt-1 h-4 w-4 rounded border-gray-300 text-red-600 focus:ring-red-500" />
          <span className="min-w-0">
            <span className="flex flex-wrap items-center gap-1.5">
              <span className="font-semibold text-gray-800">{r.name}</span>
              <span className="text-xs text-gray-400">#{r.user_id}</span>
              {o.since_added > 0 && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">🎉 অর্ডার পেয়েছে</span>}
              {r.is_banned && <span className="rounded bg-red-50 px-1.5 text-[10px] font-bold text-red-700">ব্যানড</span>}
            </span>
            {r.phone && <a href={`tel:${r.phone}`} className="inline-flex items-center gap-0.5 text-xs text-gray-500 hover:text-gray-800"><Phone className="h-3 w-3" />{r.phone}</a>}
          </span>
        </label>
        <select aria-label="স্ট্যাটাস" value={r.status} disabled={busy}
          onChange={(e) => act("update", { rowId: r.id, status: e.target.value }, `স্ট্যাটাস: ${STATUS[e.target.value].label}`)}
          className={`rounded-full border-0 px-2.5 py-1 text-xs font-bold focus:ring-2 focus:ring-red-500/30 ${STATUS[r.status]?.cls}`}>
          {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
      </div>

      <div className="mt-2 grid grid-cols-4 gap-1 rounded-lg bg-gray-50 p-2 text-center">
        <div><div className="text-sm font-bold text-gray-900">{bn(o.since_added)}</div><div className="text-[10px] text-gray-500">অর্ডার</div></div>
        <div><div className="text-sm font-bold text-gray-900">{bn(o.qty)}</div><div className="text-[10px] text-gray-500">পিস</div></div>
        <div><div className="text-sm font-bold text-green-700">{bn(o.delivered)}</div><div className="text-[10px] text-gray-500">ডেলিভারড</div></div>
        <div><div className="text-sm font-bold text-red-600">{bn(o.failed)}</div><div className="text-[10px] text-gray-500">বাতিল/রিটার্ন</div></div>
      </div>
      <p className="mt-1 text-[11px] text-gray-500">
        যোগ করার পর থেকে · মোট {bn(o.all_time)}টি অর্ডার{o.last_order_at ? ` · শেষ অর্ডার ${when(o.last_order_at)}` : ""}
        {r.seen_at ? ` · ড্যাশবোর্ডে দেখেছেন (${when(r.seen_at)})` : r.seen_at === null ? " · ড্যাশবোর্ডে এখনো দেখেননি" : ""}
        {r.sent_count > 0 ? ` · ${bn(r.sent_count)} বার পাঠানো (${when(r.last_sent_at)})` : " · এখনো পাঠানো হয়নি"}
      </p>

      {ANSWER[r.answer] && (
        <p className="mt-1.5 text-xs text-gray-600">
          উত্তর: <span className={`rounded-full px-2 py-0.5 font-bold ${ANSWER[r.answer].cls}`}>{ANSWER[r.answer].label}</span> {when(r.answered_at)}
        </p>
      )}

      {editing ? (
        <div className="mt-2 flex gap-2">
          <input aria-label="নোট" value={note} onChange={(e) => setNote(e.target.value)} placeholder="যেমন: দিনে ৫০০ টাকা বুস্ট করছে" className={input} />
          <button type="button" disabled={busy} aria-label="সেভ"
            onClick={async () => { if (await act("update", { rowId: r.id, note: note.trim() || null }, "নোট সেভ হয়েছে")) setEditing(false); }}
            className="rounded-lg bg-red-600 px-3 text-white hover:bg-red-700 disabled:opacity-60"><Check className="h-4 w-4" /></button>
          <button type="button" onClick={() => setEditing(false)} aria-label="বাতিল" className="rounded-lg border border-gray-300 px-3 text-gray-500 hover:bg-gray-50"><X className="h-4 w-4" /></button>
        </div>
      ) : r.note && <p className="mt-1 text-xs text-gray-600">📝 {r.note}</p>}

      <div className="mt-2 flex flex-wrap items-center gap-1 border-t border-gray-100 pt-2">
        <button type="button" disabled={busy} onClick={() => act("send", { ids: [r.id], message }, `${r.name}-কে পাঠানো হয়েছে`)}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-red-700 hover:bg-red-50"><Send className="h-3.5 w-3.5" />অ্যাপে পাঠান</button>
        {wa && (
          <a href={wa} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-green-700 hover:bg-green-50">
            <MessageCircle className="h-3.5 w-3.5" />WhatsApp
          </a>
        )}
        {!editing && <button type="button" onClick={() => setEditing(true)} className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-gray-600 hover:bg-gray-100"><Pencil className="h-3.5 w-3.5" />নোট</button>}
        <button type="button" disabled={busy} aria-label="সরান"
          onClick={() => window.confirm(`${r.name}-কে ক্যাম্পেইন থেকে সরাবেন?`) && act("remove", { rowId: r.id }, "সরানো হয়েছে")}
          className="ml-auto rounded-lg p-1 text-gray-400 hover:bg-red-50 hover:text-red-600"><Trash2 className="h-3.5 w-3.5" /></button>
      </div>
    </li>
  );
}

/* ---------- card ---------- */
export default function ProductCampaignCard({ productId }) {
  const id = String(productId);
  const { data, isLoading, isError, refetch } = useGetProductCampaignQuery(id);
  const [run, { isLoading: busy }] = useProductCampaignActionMutation();
  const [adding, setAdding] = useState(false);
  const [selected, setSelected] = useState({});
  const [message, setMessage] = useState("");
  const [editingMsg, setEditingMsg] = useState(false);
  const c = data?.data;

  useEffect(() => { if (c?.message && !message) setMessage(c.message); }, [c?.message, message]);

  const act = async (action, body, done) => {
    try {
      const res = await run({ id, action, ...body }).unwrap();
      if (action === "send") {
        const sent = res?.data?.sent ?? 0;
        const pushed = res?.data?.pushed ?? 0;
        toast.success(`${bn(sent)} জনকে নোটিফিকেশন পাঠানো হয়েছে${pushed ? ` · ${bn(pushed)} জনের ফোনে পুশ গেছে` : ""}`);
      } else if (done) toast.success(done);
      return true;
    } catch (e) {
      toast.error(e?.data?.message || "সমস্যা হয়েছে");
      return false;
    }
  };

  if (isLoading) return <div className="flex justify-center rounded-xl border border-gray-200 bg-white p-6"><Loader2 className="h-5 w-5 animate-spin text-gray-400" /></div>;
  if (isError || !c) {
    return <div className="rounded-xl border border-gray-200 bg-white p-5 text-sm text-gray-500">ক্যাম্পেইন ড্রপশিপার লোড করা যায়নি। <button type="button" onClick={refetch} className="font-semibold text-red-600 hover:underline">আবার চেষ্টা করুন</button></div>;
  }

  const rows = c.dropshippers;
  const selIds = rows.filter((r) => selected[r.id]).map((r) => r.id);
  const activeCount = rows.filter((r) => r.status !== "stopped").length;
  const msg = message || c.message;

  const sendNow = async (ids) => {
    const n = ids ? ids.length : activeCount;
    if (!n) { toast.error("পাঠানোর মতো কোনো ড্রপশিপার নেই"); return; }
    if (!window.confirm(`${bn(n)} জন ড্রপশিপারকে এই প্রোডাক্ট পাঠাবেন? (অ্যাপ নোটিফিকেশন + পুশ)`)) return;
    if (await act("send", { ...(ids ? { ids } : {}), message: msg })) setSelected({});
  };

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-sm font-bold text-gray-800"><Megaphone className="h-4 w-4 text-gray-500" />ক্যাম্পেইন ড্রপশিপার</h2>
        <div className="flex flex-wrap gap-1.5 text-[11px] font-bold">
          <span className="rounded-full bg-gray-100 px-2 py-0.5 text-gray-700">👥 {bn(c.totals.dropshippers)} জন</span>
          {c.totals.seen !== undefined && <span className="rounded-full bg-gray-100 px-2 py-0.5 text-gray-700">👁 {bn(c.totals.seen)} জন দেখেছেন</span>}
          {c.totals.need_help > 0 && <span className="rounded-full bg-red-100 px-2 py-0.5 text-red-800">🙋 {bn(c.totals.need_help)} জন সাহায্য চেয়েছেন</span>}
          <span className="rounded-full bg-green-50 px-2 py-0.5 text-green-700">▶ {bn(c.totals.running)} জন অ্যাড চালাচ্ছে</span>
          <span className="rounded-full bg-amber-50 px-2 py-0.5 text-amber-800">🛒 {bn(c.totals.orders)}টি অর্ডার · {bn(c.totals.delivered)} ডেলিভারড</span>
        </div>
      </div>

      {/* message + send */}
      <div className="mt-4 rounded-xl bg-red-50/50 p-3 ring-1 ring-red-100">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-gray-700">ড্রপশিপারকে যে মেসেজ যাবে</span>
          <button type="button" onClick={() => setEditingMsg((v) => !v)} className="text-xs font-semibold text-red-600 hover:underline">{editingMsg ? "ঠিক আছে" : "এডিট"}</button>
        </div>
        {editingMsg ? (
          <>
            <textarea aria-label="মেসেজ" rows={5} maxLength={1000} value={msg} onChange={(e) => setMessage(e.target.value)} className={`${input} mt-2`} />
            <button type="button" onClick={() => setMessage(c.message)} className="mt-1 text-[11px] text-gray-500 hover:underline">ডিফল্ট মেসেজে ফিরে যান</button>
          </>
        ) : <p className="mt-1 whitespace-pre-line break-words text-xs text-gray-600">{msg}</p>}
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" disabled={busy || !activeCount} onClick={() => sendNow(null)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-2 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-50">
            <Send className="h-3.5 w-3.5" />সবাইকে পাঠান ({bn(activeCount)})
          </button>
          {selIds.length > 0 && (
            <button type="button" disabled={busy} onClick={() => sendNow(selIds)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-white px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-50 disabled:opacity-50">
              <Send className="h-3.5 w-3.5" />নির্বাচিত {bn(selIds.length)} জনকে পাঠান
            </button>
          )}
        </div>
        <p className="mt-1 text-[11px] text-gray-500">ড্রপশিপারের ড্যাশবোর্ডে প্রোডাক্টটি আগে থেকেই দেখায়। এখানে পাঠালে অ্যাপে নোটিফিকেশন ও ফোনে পুশও যাবে (বন্ধ করা ড্রপশিপার বাদে)। WhatsApp-এ পাঠাতে প্রতিটি ড্রপশিপারের WhatsApp বাটন চাপুন।</p>
      </div>

      {/* suggestions */}
      {c.suggested.length > 0 && (
        <div className="mt-3">
          <p className="mb-1 text-[11px] font-semibold text-gray-500">গত ৯০ দিনে এই প্রোডাক্ট বিক্রি করেছে, কিন্তু তালিকায় নেই:</p>
          <div className="flex flex-wrap gap-1.5">
            {c.suggested.map((s) => (
              <button key={s.id} type="button" disabled={busy} onClick={() => act("add", { user_ids: [s.id] }, `${s.name} যোগ হয়েছে`)}
                className="inline-flex items-center gap-1 rounded-full border border-dashed border-green-300 bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-800 hover:bg-green-100">
                <Plus className="h-3 w-3" />{s.name} · {bn(s.orders_90d)}টি অর্ডার
              </button>
            ))}
          </div>
        </div>
      )}

      {rows.length > 0 ? (
        <ul className="mt-4 grid grid-cols-1 gap-2 lg:grid-cols-2">
          {rows.map((r) => (
            <Row key={r.id} r={r} message={msg} act={act} busy={busy} selected={!!selected[r.id]}
              onSelect={() => setSelected((p) => ({ ...p, [r.id]: !p[r.id] }))} />
          ))}
        </ul>
      ) : !adding && (
        <p className="mt-4 rounded-lg bg-gray-50 px-3 py-4 text-center text-xs text-gray-500">এখনো কোনো ড্রপশিপার নেই। যাদের দিয়ে এই প্রোডাক্টের অ্যাড চালাতে চান তাদের যোগ করুন — তাদের অর্ডার এখানে নিজে থেকেই গোনা হবে।</p>
      )}

      {adding ? <AddDropshippers productId={id} act={act} busy={busy} onDone={() => setAdding(false)} /> : (
        <button type="button" onClick={() => setAdding(true)} className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-red-600 hover:underline"><Plus className="h-3.5 w-3.5" />ড্রপশিপার যোগ করুন</button>
      )}
    </div>
  );
}

ProductCampaignCard.propTypes = { productId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired };
