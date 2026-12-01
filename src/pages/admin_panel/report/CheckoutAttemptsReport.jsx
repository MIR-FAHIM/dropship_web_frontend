import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { MousePointerClick, Ban, ShoppingCart, CheckCircle2, Users, Loader2, Search, Table2 } from "lucide-react";
import { useGetCheckoutAttemptsQuery } from "../../../redux/features/report";
import { dropshipperDetailsPath } from "../../../components/shared/DropshipperLink";
import VerifiedBadge from "../../../components/shared/VerifiedBadge";

const bdToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());
const shift = (ymd, days) => {
  const d = new Date(`${ymd}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};
const money = (n) => (n == null ? "—" : `৳${Number(n).toLocaleString("en-US", { maximumFractionDigits: 2 })}`);
const formatDateTime = (v) =>
  v
    ? new Date(v).toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dhaka" })
    : "—";

const STATUS_FILTERS = [
  { key: "", label: "All" },
  { key: "ordered", label: "Ordered" },
  { key: "not_ordered", label: "Not ordered" },
  { key: "continued", label: "Reached checkout" },
  { key: "blocked", label: "Stopped by form" },
];

const StatCard = ({ icon: Icon, label, value, sub, tone }) => (
  <div className="bg-white rounded-xl border border-gray-200 p-4">
    <div className={`w-9 h-9 rounded-lg flex items-center justify-center mb-2 ${tone}`}>
      <Icon className="w-5 h-5" />
    </div>
    <p className="text-2xl font-black text-gray-900">{value}</p>
    <p className="text-xs font-semibold text-gray-500">{label}</p>
    {sub && <p className="text-[11px] text-gray-400 mt-0.5">{sub}</p>}
  </div>
);

const StatusPill = ({ a }) => {
  if (a.order_id) {
    return (
      <Link to={`/admin-panel/orders/${a.order_id}`} className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-bold text-emerald-700 hover:underline">
        <CheckCircle2 className="w-3 h-3" /> Ordered {a.order?.order_number ? `· ${a.order.order_number}` : ""}
      </Link>
    );
  }
  if (a.outcome === "blocked") {
    return <span className="inline-block rounded-full bg-rose-50 border border-rose-200 px-2 py-0.5 text-[11px] font-bold text-rose-700">Stopped by form</span>;
  }
  return <span className="inline-block rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[11px] font-bold text-amber-800">Reached checkout · no order</span>;
};

const DailyBars = ({ daily }) => {
  const [table, setTable] = useState(false);
  const max = Math.max(1, ...daily.map((d) => d.attempts));
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="text-sm font-bold text-gray-800">Day by day</h3>
          <p className="text-[11px] text-gray-400">Attempts each day, and how many became orders</p>
        </div>
        <button type="button" onClick={() => setTable((v) => !v)} className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 border border-gray-200 rounded-lg px-2.5 py-1.5">
          <Table2 className="w-3.5 h-3.5" /> {table ? "Chart" : "Table"}
        </button>
      </div>
      {daily.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-6">No attempts in this period.</p>
      ) : table ? (
        <div className="max-h-64 overflow-auto">
          <table className="w-full text-xs">
            <thead className="sticky top-0 bg-white text-left text-gray-400">
              <tr>
                <th className="py-1.5">Date</th>
                <th className="py-1.5 text-right">Attempts</th>
                <th className="py-1.5 text-right">Stopped</th>
                <th className="py-1.5 text-right">Reached checkout</th>
                <th className="py-1.5 text-right">Ordered</th>
              </tr>
            </thead>
            <tbody>
              {[...daily].reverse().map((d) => (
                <tr key={d.date} className="border-t border-gray-50">
                  <td className="py-1.5 text-gray-600">{d.date}</td>
                  <td className="py-1.5 text-right font-bold">{d.attempts}</td>
                  <td className="py-1.5 text-right text-rose-700">{d.blocked}</td>
                  <td className="py-1.5 text-right text-amber-700">{d.reached_checkout}</td>
                  <td className="py-1.5 text-right text-emerald-700 font-bold">{d.ordered}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="flex items-end gap-1 h-36 border-b border-gray-100">
          {daily.map((d) => (
            <div key={d.date} title={`${d.date}: ${d.attempts} attempts, ${d.ordered} ordered`} className="flex-1 min-w-[4px] h-full flex flex-col justify-end">
              <div className="w-full bg-indigo-200 rounded-t-sm relative" style={{ height: `${(d.attempts / max) * 100}%` }}>
                <div className="absolute bottom-0 left-0 right-0 bg-emerald-500 rounded-t-sm" style={{ height: `${d.attempts ? (d.ordered / d.attempts) * 100 : 0}%` }} />
              </div>
            </div>
          ))}
        </div>
      )}
      {!table && daily.length > 0 && (
        <div className="flex items-center gap-4 mt-2 text-[11px] text-gray-500">
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-indigo-200 inline-block" /> Attempts</span>
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 inline-block" /> Ordered</span>
          <span className="ml-auto">{daily[0].date} → {daily[daily.length - 1].date}</span>
        </div>
      )}
    </div>
  );
};

/** Admin → Reports and Analytics → Checkout Attempts. */
const CheckoutAttemptsReport = () => {
  const today = bdToday();
  const [range, setRange] = useState({ from: shift(today, -29), to: today });
  const [status, setStatus] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const params = useMemo(() => {
    const p = { date_from: range.from, date_to: range.to, page };
    if (status) p.status = status;
    if (search) p.search = search;
    return p;
  }, [range, status, search, page]);

  const { data, isLoading, isFetching, isError, error } = useGetCheckoutAttemptsQuery(params, { refetchOnMountOrArgChange: true });
  const report = data?.data;
  const s = report?.summary;
  const list = report?.attempts;
  const rows = list?.data || [];

  const presets = [
    { label: "Today", from: today, to: today },
    { label: "7 days", from: shift(today, -6), to: today },
    { label: "30 days", from: shift(today, -29), to: today },
    { label: "90 days", from: shift(today, -89), to: today },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2.5">
        <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
          <MousePointerClick className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-gray-800">Checkout Attempts</h1>
          <p className="text-xs text-gray-400">Every “Continue to Checkout” click in the quick order form — who tried, what stopped them, and who placed the order</p>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-3 flex flex-wrap items-center gap-2">
        {presets.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => {
              setRange({ from: p.from, to: p.to });
              setPage(1);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${range.from === p.from && range.to === p.to ? "bg-gray-900 text-white" : "text-gray-500 hover:bg-gray-100"}`}
          >
            {p.label}
          </button>
        ))}
        <input type="date" value={range.from} max={range.to} onChange={(e) => e.target.value && (setRange((r) => ({ ...r, from: e.target.value })), setPage(1))} className="border border-gray-200 rounded-lg px-2 py-1.5 text-xs" />
        <span className="text-xs text-gray-400">to</span>
        <input type="date" value={range.to} min={range.from} max={today} onChange={(e) => e.target.value && (setRange((r) => ({ ...r, to: e.target.value })), setPage(1))} className="border border-gray-200 rounded-lg px-2 py-1.5 text-xs" />
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16"><Loader2 className="w-7 h-7 animate-spin text-indigo-500" /></div>
      ) : isError || !report ? (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-600">
          {error?.status === 403 ? "You don't have access to this report." : "Could not load checkout attempts."}
        </div>
      ) : (
        <div className={`space-y-5 ${isFetching ? "opacity-60" : ""}`}>
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
            <StatCard icon={MousePointerClick} tone="bg-indigo-50 text-indigo-600" label="Tried to checkout" value={s.total_attempts} sub={`${s.unique_dropshippers} dropshipper(s)`} />
            <StatCard icon={Ban} tone="bg-rose-50 text-rose-600" label="Stopped by the form" value={s.blocked} sub="Missing or wrong info" />
            <StatCard icon={ShoppingCart} tone="bg-amber-50 text-amber-600" label="Reached checkout" value={s.reached_checkout} sub={`${s.reached_but_not_ordered} left without ordering`} />
            <StatCard icon={CheckCircle2} tone="bg-emerald-50 text-emerald-600" label="Placed the order" value={s.ordered} sub={`${s.conversion_percent}% of attempts · ${s.checkout_conversion_percent}% of checkouts`} />
            <StatCard icon={Users} tone="bg-sky-50 text-sky-600" label="Dropshippers" value={s.unique_dropshippers} sub="who tried in this period" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-1 bg-white rounded-xl border border-gray-200 p-5">
              <h3 className="text-sm font-bold text-gray-800 mb-1">What stopped them</h3>
              <p className="text-[11px] text-gray-400 mb-3">The message the form showed</p>
              {s.top_block_reasons.length === 0 ? (
                <p className="text-xs text-gray-400">Nobody was stopped.</p>
              ) : (
                <div className="space-y-2">
                  {s.top_block_reasons.map((r) => (
                    <div key={r.block_reason} className="flex justify-between gap-3 text-xs">
                      <span className="text-gray-600">{r.block_reason}</span>
                      <span className="font-bold text-rose-700">{r.count}</span>
                    </div>
                  ))}
                </div>
              )}
              <h3 className="text-sm font-bold text-gray-800 mt-5 mb-1">Tried most, not ordered</h3>
              <p className="text-[11px] text-gray-400 mb-3">Products people tried but didn't order</p>
              {s.top_products_not_ordered.length === 0 ? (
                <p className="text-xs text-gray-400">None.</p>
              ) : (
                <div className="space-y-2">
                  {s.top_products_not_ordered.map((p) => (
                    <div key={p.product_id} className="flex justify-between gap-3 text-xs">
                      <span className="text-gray-600 line-clamp-1">{p.product_name || `#${p.product_id}`}</span>
                      <span className="text-gray-500 whitespace-nowrap"><b className="text-gray-800">{p.attempts}</b> · {p.dropshippers} ppl</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="lg:col-span-2">
              <DailyBars daily={report.daily} />
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200">
            <div className="p-4 border-b border-gray-100 flex flex-wrap items-center gap-2">
              {STATUS_FILTERS.map((f) => (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => {
                    setStatus(f.key);
                    setPage(1);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${status === f.key ? "bg-indigo-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}
                >
                  {f.label}
                </button>
              ))}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setSearch(searchInput.trim());
                  setPage(1);
                }}
                className="relative ml-auto"
              >
                <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input value={searchInput} onChange={(e) => setSearchInput(e.target.value)} placeholder="Dropshipper, phone, product, district…" className="pl-8 pr-3 py-1.5 text-xs border border-gray-200 rounded-lg w-60" />
              </form>
            </div>

            {rows.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-10">No attempts found.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-gray-50 text-left text-gray-500">
                    <tr>
                      <th className="px-4 py-2.5 font-semibold">Time</th>
                      <th className="px-3 py-2.5 font-semibold">Dropshipper</th>
                      <th className="px-3 py-2.5 font-semibold">Product</th>
                      <th className="px-3 py-2.5 font-semibold text-right">COD · Profit</th>
                      <th className="px-3 py-2.5 font-semibold">Area</th>
                      <th className="px-3 py-2.5 font-semibold">Result</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((a) => (
                      <tr key={a.id} className="border-t border-gray-50 align-top hover:bg-gray-50/60">
                        <td className="px-4 py-2.5 text-gray-500 whitespace-nowrap">{formatDateTime(a.created_at)}</td>
                        <td className="px-3 py-2.5 whitespace-nowrap">
                          {a.user ? (
                            <>
                              <Link to={dropshipperDetailsPath(a.user.id)} className="font-semibold text-gray-800 hover:text-blue-700 hover:underline">{a.user.name}</Link>{" "}
                              <VerifiedBadge verified={a.user.is_verified} compact className="align-[-2px]" />
                              {a.user.phone && <p className="text-[11px] text-gray-400">{a.user.phone}</p>}
                            </>
                          ) : "—"}
                        </td>
                        <td className="px-3 py-2.5 min-w-[200px]">
                          <p className="text-gray-800 font-medium line-clamp-2">{a.product_name || (a.product_id ? `#${a.product_id}` : "—")}</p>
                          <p className="text-[11px] text-gray-400">
                            Qty {a.quantity ?? "—"}{a.attribute_label ? ` · ${a.attribute_label}` : ""}
                          </p>
                        </td>
                        <td className="px-3 py-2.5 text-right whitespace-nowrap">
                          <p className="font-semibold text-gray-800">{money(a.collection_amount)}</p>
                          <p className={`text-[11px] ${Number(a.estimated_profit) < 0 ? "text-rose-600" : "text-emerald-700"}`}>{money(a.estimated_profit)}</p>
                        </td>
                        <td className="px-3 py-2.5 text-gray-500">{[a.thana_name, a.district_name].filter(Boolean).join(", ") || "—"}</td>
                        <td className="px-3 py-2.5">
                          <StatusPill a={a} />
                          {a.outcome === "blocked" && a.block_reason && <p className="text-[11px] text-rose-600 mt-1">{a.block_reason}</p>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {(list?.last_page || 1) > 1 && (
              <div className="flex items-center justify-center gap-2 p-3 border-t border-gray-100">
                <button type="button" disabled={page === 1} onClick={() => setPage((p) => p - 1)} className="px-3 py-1.5 text-xs rounded-lg border border-gray-300 disabled:opacity-40">Previous</button>
                <span className="text-xs text-gray-600">Page {page} of {list.last_page} · {list.total} attempts</span>
                <button type="button" disabled={page === list.last_page} onClick={() => setPage((p) => p + 1)} className="px-3 py-1.5 text-xs rounded-lg border border-gray-300 disabled:opacity-40">Next</button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default CheckoutAttemptsReport;
