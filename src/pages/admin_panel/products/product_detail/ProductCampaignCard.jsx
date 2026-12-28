/* eslint-disable react/prop-types */
import { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import { Loader2, Megaphone, Pencil, Plus, Search, Send, UserPlus, X } from "lucide-react";
import { toast } from "sonner";
import {
  useGetProductCampaignCandidatesQuery, useGetProductCampaignQuery, useProductCampaignActionMutation,
} from "../../../../redux/features/product";
import CampaignResellerCard, { bn, hasOrders, isWaiting, needsHelp, nextStep } from "./CampaignResellerCard";

/**
 * Admin product page → product command center, phase 3 ("ক্যাম্পেইন ড্রপশিপার"):
 * dropshippers the team pushes to run a campaign with this product, their orders of it (counted live
 * from real orders since they were added), and "send to dropshipper" (app notification + WhatsApp).
 * They see the product on their dashboard as soon as they are added, and answer there.
 */

const PAGE = 12;

/** Filter chips over the list. */
const FILTERS = [
  { key: "all", label: "সবাই", test: () => true },
  { key: "help", label: "সাহায্য চেয়েছেন", test: needsHelp },
  { key: "agreed", label: "রাজি", test: (r) => r.status === "agreed" },
  { key: "running", label: "অ্যাড চলছে", test: (r) => r.status === "running" },
  { key: "orders", label: "অর্ডার পেয়েছেন", test: hasOrders },
  { key: "waiting", label: "দেখেছেন, উত্তর নেই", test: isWaiting },
  { key: "unseen", label: "দেখেননি", test: (r) => !r.seen_at && r.status !== "stopped" },
  { key: "stopped", label: "বন্ধ", test: (r) => r.status === "stopped" },
];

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

/* ---------- card ---------- */
export default function ProductCampaignCard({ productId }) {
  const id = String(productId);
  const { data, isLoading, isError, refetch } = useGetProductCampaignQuery(id);
  const [run, { isLoading: busy }] = useProductCampaignActionMutation();
  const [adding, setAdding] = useState(false);
  const [selected, setSelected] = useState({});
  const [message, setMessage] = useState("");
  const [editingMsg, setEditingMsg] = useState(false);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [limit, setLimit] = useState(PAGE);
  const c = data?.data;
  // Whoever needs the team first comes first.
  const sorted = useMemo(() => [...(c?.dropshippers || [])].sort((a, b) => nextStep(a).rank - nextStep(b).rank), [c?.dropshippers]);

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

  const rows = sorted;
  const chips = FILTERS.map((f) => ({ ...f, count: rows.filter(f.test).length })).filter((f) => f.key === "all" || f.count > 0);
  // The last one of a group moved on: its chip is gone, so show everyone.
  const current = chips.find((f) => f.key === filter) || chips[0];
  const q = search.trim().toLowerCase();
  const found = rows.filter((r) => current.test(r) && (!q || [r.name, r.phone, r.user_id, r.note].some((v) => String(v || "").toLowerCase().includes(q))));
  const shown = found.slice(0, limit);
  const pickable = found.filter((r) => r.status !== "stopped");
  const allPicked = pickable.length > 0 && pickable.every((r) => selected[r.id]);
  const pickAll = () => setSelected((p) => {
    const next = { ...p };
    pickable.forEach((r) => { if (allPicked) delete next[r.id]; else next[r.id] = true; });
    return next;
  });
  const selIds = rows.filter((r) => selected[r.id]).map((r) => r.id);
  const activeCount = rows.filter((r) => r.status !== "stopped").length;
  const msg = message || c.message;

  const sendNow = async (ids) => {
    const n = ids ? ids.length : activeCount;
    if (!n) { toast.error("পাঠানোর মতো কোনো ড্রপশিপার নেই"); return; }
    if (!window.confirm(`${bn(n)} জন ড্রপশিপারকে এই প্রোডাক্ট পাঠাবেন? (অ্যাপ নোটিফিকেশন + পুশ)`)) return;
    if (await act("send", { ...(ids ? { ids } : {}), message: msg })) setSelected({});
  };

  const funnel = [
    ["ড্রপশিপার", c.totals.dropshippers],
    ...(c.totals.seen !== undefined ? [["দেখেছেন", c.totals.seen]] : []),
    ["রাজি", rows.filter((r) => r.status === "agreed" || r.status === "running").length],
    ["অ্যাড চলছে", c.totals.running],
    ["অর্ডার", c.totals.orders],
    ["ডেলিভারড", c.totals.delivered],
  ];

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-base font-bold text-gray-900"><Megaphone className="h-5 w-5 text-red-600" aria-hidden="true" />ক্যাম্পেইন ড্রপশিপার</h2>
          {!adding && (
            <button type="button" onClick={() => setAdding(true)} className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 px-3 py-2 text-sm font-bold text-gray-800 hover:bg-gray-50">
              <UserPlus className="h-4 w-4" aria-hidden="true" />ড্রপশিপার যোগ করুন
            </button>
          )}
        </div>

        <dl className="mt-4 grid grid-cols-3 gap-y-4 sm:grid-cols-6 sm:divide-x sm:divide-gray-200">
          {funnel.map(([label, value]) => (
            <div key={label} className="flex flex-col-reverse text-center">
              <dt className="text-xs text-gray-600">{label}</dt>
              <dd className={`text-2xl font-bold leading-tight ${value ? "text-gray-900" : "text-gray-400"}`}>{bn(value)}</dd>
            </div>
          ))}
        </dl>

        {adding && <AddDropshippers productId={id} act={act} busy={busy} onDone={() => setAdding(false)} />}

        {c.suggested.length > 0 && (
          <div className="mt-4">
            <p className="mb-1.5 text-xs font-semibold text-gray-600">গত ৯০ দিনে এই প্রোডাক্ট বিক্রি করেছে, কিন্তু তালিকায় নেই:</p>
            <div className="flex flex-wrap gap-1.5">
              {c.suggested.map((s) => (
                <button key={s.id} type="button" disabled={busy} onClick={() => act("add", { user_ids: [s.id] }, `${s.name} যোগ হয়েছে`)}
                  className="inline-flex items-center gap-1 rounded-full border border-dashed border-green-400 bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-800 hover:bg-green-100">
                  <Plus className="h-3 w-3" />{s.name} · {bn(s.orders_90d)}টি অর্ডার
                </button>
              ))}
            </div>
          </div>
        )}

        {/* message + send */}
        <div className="mt-4 flex flex-col gap-3 rounded-xl bg-gray-50 p-3 sm:flex-row sm:items-start">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-gray-800">যে মেসেজ যাবে</span>
              <button type="button" onClick={() => setEditingMsg((v) => !v)} className="inline-flex items-center gap-1 rounded px-1 text-xs font-semibold text-red-700 hover:underline">
                {!editingMsg && <Pencil className="h-3 w-3" aria-hidden="true" />}{editingMsg ? "ঠিক আছে" : "দেখুন / এডিট"}
              </button>
            </div>
            {editingMsg ? (
              <>
                <textarea aria-label="মেসেজ" rows={6} maxLength={1000} value={msg} onChange={(e) => setMessage(e.target.value)} className={`${input} mt-2`} />
                <button type="button" onClick={() => setMessage(c.message)} className="mt-1 text-xs text-gray-600 hover:underline">ডিফল্ট মেসেজে ফিরে যান</button>
              </>
            ) : <p className="mt-1 truncate text-xs text-gray-600">{msg}</p>}
            <p className="mt-1 text-xs text-gray-500">ড্যাশবোর্ডে প্রোডাক্টটি আগে থেকেই দেখায়। পাঠালে অ্যাপে নোটিফিকেশন ও ফোনে পুশও যাবে।</p>
          </div>
          <button type="button" disabled={busy || !activeCount} onClick={() => sendNow(null)}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-50">
            <Send className="h-4 w-4" aria-hidden="true" />সবাইকে পাঠান ({bn(activeCount)})
          </button>
        </div>
      </section>

      {rows.length > 0 ? (
        <>
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="flex flex-1 flex-wrap gap-1.5" role="group" aria-label="ফিল্টার">
              {chips.map((f) => {
                const on = f.key === current.key;
                return (
                  <button key={f.key} type="button" aria-pressed={on} onClick={() => { setFilter(f.key); setLimit(PAGE); }}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${on ? "border-gray-900 bg-gray-900 text-white" : f.key === "help" ? "border-red-300 bg-red-50 text-red-800 hover:bg-red-100" : "border-gray-300 bg-white text-gray-700 hover:border-gray-500"}`}>
                    {f.label}<span className="font-bold">{bn(f.count)}</span>
                  </button>
                );
              })}
            </div>
            <div className="relative lg:w-64">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" aria-hidden="true" />
              <input type="search" aria-label="ড্রপশিপার খুঁজুন" value={search} onChange={(e) => { setSearch(e.target.value); setLimit(PAGE); }} placeholder="নাম, ফোন বা ID" className={`${input} bg-white pl-9`} />
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 text-xs text-gray-600">
            <span>{bn(found.length)} জনের মধ্যে {bn(shown.length)} জন দেখাচ্ছে</span>
            {pickable.length > 0 && <button type="button" onClick={pickAll} className="font-semibold text-red-700 hover:underline">{allPicked ? "বাছাই বাদ দিন" : `${bn(pickable.length)} জনকেই বেছে নিন`}</button>}
          </div>

          {shown.length > 0 ? (
            <ul className="grid grid-cols-1 gap-3 lg:grid-cols-2 2xl:grid-cols-3">
              {shown.map((r) => (
                <CampaignResellerCard key={r.id} r={r} message={msg} act={act} busy={busy} selected={!!selected[r.id]}
                  onSelect={() => setSelected((p) => ({ ...p, [r.id]: !p[r.id] }))} />
              ))}
            </ul>
          ) : <p className="rounded-2xl border border-gray-200 bg-white py-10 text-center text-sm text-gray-600">কাউকে পাওয়া যায়নি</p>}

          {found.length > shown.length && (
            <button type="button" onClick={() => setLimit((n) => n + PAGE)} className="w-full rounded-xl border border-gray-300 bg-white py-2.5 text-sm font-bold text-gray-800 hover:bg-gray-50">
              আরও {bn(Math.min(PAGE, found.length - shown.length))} জন দেখুন
            </button>
          )}

          {selIds.length > 0 && (
            <div className="sticky bottom-2 z-10 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-gray-900 px-4 py-3 text-white shadow-lg">
              <span className="text-sm font-semibold">{bn(selIds.length)} জন বাছাই করা</span>
              <span className="flex items-center gap-2">
                <button type="button" onClick={() => setSelected({})} className="rounded-lg px-3 py-2 text-sm font-semibold text-gray-200 hover:bg-white/10">বাদ দিন</button>
                <button type="button" disabled={busy} onClick={() => sendNow(selIds)} className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-4 py-2 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-50">
                  <Send className="h-4 w-4" aria-hidden="true" />অ্যাপে পাঠান
                </button>
              </span>
            </div>
          )}
        </>
      ) : !adding && (
        <p className="rounded-2xl border border-dashed border-gray-300 bg-white px-4 py-10 text-center text-sm text-gray-600">এখনো কোনো ড্রপশিপার নেই। যাদের দিয়ে এই প্রোডাক্টের অ্যাড চালাতে চান তাদের যোগ করুন — তাদের অর্ডার এখানে নিজে থেকেই গোনা হবে।</p>
      )}
    </div>
  );
}

ProductCampaignCard.propTypes = { productId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired };
