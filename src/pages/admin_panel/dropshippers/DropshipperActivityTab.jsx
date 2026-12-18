/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, Monitor, Smartphone, TabletSmartphone } from "lucide-react";
import { useLazyGetDropshipperTimelineQuery } from "../../../redux/features/dropshipperActivity";

/**
 * Admin → Dropshipper details → "Activity" tab: what this dropshipper did in their panel
 * (last 90 days, newest first), and their most used actions in the last 30 days.
 */

const SECTION_DOT = {
  page: "bg-slate-400",
  catalog: "bg-sky-500",
  product: "bg-indigo-500",
  order: "bg-amber-500",
  money: "bg-emerald-500",
  growth: "bg-violet-500",
  other: "bg-gray-400",
};

const DEVICE_ICON = { mobile: Smartphone, desktop: Monitor, app: TabletSmartphone };

const dayKey = (iso) => new Date(iso).toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });
const dayLabel = (iso) => new Date(iso).toLocaleDateString("en-GB", { weekday: "short", day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Dhaka" });
const time = (iso) => new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dhaka" });
const ago = (iso) => {
  if (!iso) return "—";
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 60) return `${Math.max(1, mins)} মিনিট আগে`;
  if (mins < 1440) return `${Math.round(mins / 60)} ঘণ্টা আগে`;
  return `${Math.round(mins / 1440)} দিন আগে`;
};

const describe = (item) => {
  if (item.code === "page.view") return item.page || "পেজ";
  return item.label;
};

const DropshipperActivityTab = ({ dropshipperId }) => {
  const [load, { isFetching }] = useLazyGetDropshipperTimelineQuery();
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState(false);

  const fetchPage = async (before) => {
    try {
      const res = await load({ userId: dropshipperId, before_at: before?.at, before_id: before?.id }).unwrap();
      const d = res?.data || {};
      setItems((prev) => (before ? [...prev, ...(d.items || [])] : d.items || []));
      setHasMore(Boolean(d.has_more));
      if (!before) setMeta({ summary: d.summary_30d, lastSeen: d.last_seen });
      setError(false);
    } catch {
      setError(true);
    }
  };

  useEffect(() => {
    setItems([]);
    fetchPage(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dropshipperId]);

  const groups = [];
  items.forEach((it) => {
    const key = dayKey(it.at);
    if (!groups.length || groups[groups.length - 1].key !== key) groups.push({ key, label: dayLabel(it.at), items: [] });
    groups[groups.length - 1].items.push(it);
  });

  const top = meta?.summary?.top || [];
  const maxTop = Math.max(1, ...top.map((t) => t.events));

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
      <section className="rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-100 px-5 py-4">
          <h2 className="font-bold text-gray-900">প্যানেল অ্যাক্টিভিটি</h2>
          <p className="mt-1 text-xs text-gray-500">শেষ ৯০ দিনে এই ড্রপশিপার কোন পেজে গেছেন ও কী করেছেন (নতুনগুলো আগে)।</p>
        </div>

        {error ? (
          <p className="px-5 py-10 text-center text-sm text-rose-600">অ্যাক্টিভিটি লোড করা যায়নি।</p>
        ) : items.length === 0 && isFetching ? (
          <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-gray-400" /></div>
        ) : items.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-gray-500">শেষ ৯০ দিনে কোনো অ্যাক্টিভিটি নেই।</p>
        ) : (
          <div className="px-5 py-3">
            {groups.map((g) => (
              <div key={g.key} className="mb-4">
                <p className="sticky top-0 bg-white py-1 text-xs font-bold text-gray-500">{g.label}</p>
                <ol className="border-l border-gray-200 pl-4">
                  {g.items.map((it) => {
                    const DeviceIcon = DEVICE_ICON[it.device];
                    return (
                      <li key={it.id} className="relative py-1.5 text-sm">
                        <span className={`absolute -left-[21px] top-3 h-2 w-2 rounded-full ${SECTION_DOT[it.section] || "bg-gray-400"}`} />
                        <span className="mr-2 font-mono text-xs text-gray-400">{time(it.at)}</span>
                        <span className={it.code === "page.view" ? "text-gray-500" : "font-medium text-gray-800"}>
                          {it.code === "page.view" ? "📄 " : ""}
                          {describe(it)}
                        </span>
                        {it.product_name && (
                          <Link to={`/admin-panel/products/${it.subject_id}`} className="ml-1 text-xs text-blue-700 hover:underline">
                            · {it.product_name}
                          </Link>
                        )}
                        {it.value && <span className="ml-1 text-xs text-gray-500">· {it.value}</span>}
                        {DeviceIcon && <DeviceIcon className="ml-1 inline h-3 w-3 text-gray-300" aria-label={it.device} />}
                      </li>
                    );
                  })}
                </ol>
              </div>
            ))}
            {hasMore && (
              <button
                type="button"
                disabled={isFetching}
                onClick={() => fetchPage(items[items.length - 1])}
                className="mb-2 w-full rounded-lg border border-gray-200 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
              >
                {isFetching ? "লোড হচ্ছে…" : "আরও আগের অ্যাক্টিভিটি"}
              </button>
            )}
          </div>
        )}
      </section>

      <aside className="space-y-4">
        <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
          <p className="text-xs text-gray-500">শেষবার প্যানেলে</p>
          <p className="text-lg font-bold text-gray-900">{ago(meta?.lastSeen)}</p>
          <p className="mt-2 text-xs text-gray-500">শেষ ৩০ দিনে সক্রিয় দিন</p>
          <p className="text-lg font-bold text-gray-900">{meta?.summary?.active_days ?? "—"} দিন</p>
        </section>
        <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
          <p className="mb-2 text-sm font-bold text-gray-800">শেষ ৩০ দিনে বেশি যা করেছেন</p>
          {top.length === 0 ? (
            <p className="text-xs text-gray-400">এখনো তথ্য নেই (রাতের হিসাবের পর দেখাবে)।</p>
          ) : (
            <ul className="space-y-1.5">
              {top.map((t) => (
                <li key={t.code}>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-700">{t.label}</span>
                    <span className="font-semibold tabular-nums">{t.events}</span>
                  </div>
                  <div className="h-1.5 rounded bg-gray-100"><div className="h-1.5 rounded bg-indigo-400" style={{ width: `${(t.events / maxTop) * 100}%` }} /></div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </aside>
    </div>
  );
};

export default DropshipperActivityTab;
