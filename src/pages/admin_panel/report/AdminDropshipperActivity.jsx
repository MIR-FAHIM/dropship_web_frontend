/* eslint-disable react/prop-types */
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Activity, BarChart3, Loader2, MousePointerClick, RefreshCw, Users, X } from "lucide-react";
import {
  useGetDropshipperActivityPagesQuery,
  useGetDropshipperActivityPeopleQuery,
  useGetDropshipperActivityQuery,
} from "../../../redux/features/dropshipperActivity";

/**
 * Admin → Reports → Dropshipper Activity.
 * What dropshippers do in their panel: every tracked action, the product → order funnel,
 * most visited pages, and who did each action. Past days read daily summaries; today is
 * refreshed at most once a minute.
 */

const PERIODS = [
  { value: "day", label: "আজ" },
  { value: "week", label: "এই সপ্তাহ" },
  { value: "month", label: "এই মাস" },
  { value: "custom", label: "কাস্টম" },
];

const PAGE_LABELS = {
  "/app/dashboard-new": "Home",
  "/app/dashboard": "Home",
  "/app/take-care": "Take Care Me",
  "/app/all-product-category": "All Products",
  "/app/weekly-top-products": "Weekly Top Products",
  "/app/product-leaderboard": "Product Leaderboard",
  "/app/items/category": "All Categories",
  "/app/sourcing-request": "Sourcing Request",
  "/app/hire-experts": "Find Experts",
  "/app/my-hires": "My Hires",
  "/app/favproducts": "Favourite Product",
  "/app/post": "Facebook Content",
  "/app/order": "Order List",
  "/app/track-order": "Track Order",
  "/app/saleandprofit": "Sales & Profit",
  "/app/billing": "Transactions",
  "/app/billing/payments": "Payments",
  "/app/billing/payout-invoices": "Profit Payouts",
  "/app/my-team": "My Team",
  "/app/add-payment-account": "Add Payment Account",
  "/app/withdraw": "Withdraw",
  "/app/store-profile": "My Store",
  "/app/facebook-pages": "Facebook Page",
  "/app/claude-ai": "Claude AI",
  "/app/my-website": "My Website (API)",
  "/app/ecommerce-website": "Get Ecommerce Website",
  "/app/notifications": "Notifications",
  "/app/notices": "Notice Board",
  "/app/users": "Support Ticket",
  "/app/marketer-partnership": "Marketer Partnership",
  "/app/change-password": "Change Password",
  "/app/learning-video": "Learning Video",
  "/app/sale-guide-line": "Sales Guideline",
  "/app/passive-income": "Passive Income",
  "/app/cart": "Cart",
  "/app/checkout": "Checkout",
  "/app/productdetails/:id": "Product details",
  "/app/orders-details/:id": "Order details",
  "/app/store-products/:id": "Store products",
  "/app/faq": "FAQ",
  "/app/contact-us-form": "Contact Us",
};

const num = (n) => Number(n || 0).toLocaleString("en-IN");
const fmtDay = (d) => (d ? new Date(`${d}T00:00:00`).toLocaleDateString("en-GB", { day: "2-digit", month: "short" }) : "");
const fmtTime = (v) =>
  v ? new Date(v).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dhaka" }) : "";

const PeopleDrawer = ({ line, params, onClose }) => {
  const { data, isFetching } = useGetDropshipperActivityPeopleQuery({ code: line.code, ...params });
  const rows = data?.data?.rows || [];

  return (
    <div className="fixed inset-0 z-[900] flex justify-end bg-black/40" onClick={onClose}>
      <aside className="h-full w-full max-w-lg overflow-y-auto bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 flex items-center justify-between border-b bg-white px-5 py-3">
          <div>
            <p className="text-sm font-bold text-gray-900">{line.label}</p>
            <p className="text-xs text-gray-500">
              {num(line.events)} বার · {num(line.users)} জন ড্রপশিপার
            </p>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>
        {isFetching ? (
          <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-gray-400" /></div>
        ) : rows.length === 0 ? (
          <p className="px-5 py-12 text-center text-sm text-gray-500">কেউ নেই।</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left text-xs text-gray-500">
              <tr>
                <th className="px-5 py-2">ড্রপশিপার</th>
                <th className="px-3 py-2 text-right">বার</th>
                <th className="px-3 py-2 text-right">দিন</th>
                <th className="px-3 py-2">শেষ</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {rows.map((r) => (
                <tr key={r.user_id}>
                  <td className="px-5 py-2">
                    <Link to={`/admin-panel/dropshippers/${r.user_id}?tab=activity`} className="font-semibold text-blue-700 hover:underline">
                      {r.name || `#${r.user_id}`}
                    </Link>
                    <span className="block text-xs text-gray-500">{r.phone}</span>
                  </td>
                  <td className="px-3 py-2 text-right font-semibold tabular-nums">{num(r.events)}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{r.days}</td>
                  <td className="px-3 py-2 text-xs text-gray-500">{fmtDay(r.last_day)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </aside>
    </div>
  );
};

const AdminDropshipperActivity = () => {
  const [period, setPeriod] = useState("day");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [drawer, setDrawer] = useState(null);

  const params = useMemo(
    () => (period === "custom" ? (from && to ? { period, from, to } : { period: "day" }) : { period }),
    [period, from, to]
  );
  const { data, isFetching, refetch } = useGetDropshipperActivityQuery(params);
  const { data: pagesData } = useGetDropshipperActivityPagesQuery(params);

  const report = data?.data;
  const lines = report?.lines || [];
  const sections = report?.sections || {};
  const funnel = report?.funnel || [];
  const trend = report?.trend || [];
  const pages = pagesData?.data?.pages || [];
  const totalEvents = lines.reduce((s, l) => s + l.events, 0);
  const maxTrend = Math.max(1, ...trend.map((t) => t.events));
  const funnelTop = Math.max(1, funnel[0]?.users || 0);
  const maxViews = Math.max(1, ...pages.map((p) => p.views));

  const grouped = useMemo(() => {
    const out = {};
    lines.filter((l) => l.code !== "page.view").forEach((l) => {
      (out[l.section] ||= []).push(l);
    });
    return out;
  }, [lines]);

  return (
    <div className="space-y-5 p-4 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-bold text-gray-800">
            <MousePointerClick className="h-6 w-6 text-indigo-600" /> ড্রপশিপার অ্যাক্টিভিটি
          </h1>
          <p className="text-sm text-gray-500">ড্রপশিপাররা প্যানেলে কোন পেজে যাচ্ছেন, কোন বাটনে ক্লিক করছেন — কে, কতবার।</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {PERIODS.map((p) => (
            <button
              key={p.value}
              type="button"
              onClick={() => setPeriod(p.value)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold ${period === p.value ? "bg-gray-900 text-white" : "border bg-white text-gray-600 hover:bg-gray-50"}`}
            >
              {p.label}
            </button>
          ))}
          {period === "custom" && (
            <>
              <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="rounded-lg border px-2 py-1 text-xs" />
              <input type="date" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} className="rounded-lg border px-2 py-1 text-xs" />
            </>
          )}
          <button type="button" onClick={refetch} className="rounded-lg border bg-white p-1.5 text-gray-600 hover:bg-gray-50" title="Refresh">
            <RefreshCw className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {report?.range && (
        <p className="text-xs text-gray-500">
          {fmtDay(report.range.from)} – {fmtDay(report.range.to)} (ঢাকা সময়)
          {report.updated_at && ` · আজকের তথ্য আপডেট: ${fmtTime(report.updated_at)}`}
        </p>
      )}

      {/* Headline numbers */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          { label: "সক্রিয় ড্রপশিপার", value: report?.active_users, Icon: Users },
          { label: "মোট অ্যাক্টিভিটি", value: totalEvents, Icon: Activity },
          { label: "পেজ ভিজিট", value: lines.find((l) => l.code === "page.view")?.events, Icon: BarChart3 },
          { label: "বাটন / অ্যাকশন", value: totalEvents - (lines.find((l) => l.code === "page.view")?.events || 0), Icon: MousePointerClick },
        ].map(({ label, value, Icon }) => (
          <div key={label} className="rounded-2xl border bg-white p-4">
            <p className="flex items-center gap-1.5 text-xs text-gray-500"><Icon className="h-4 w-4" /> {label}</p>
            <p className="mt-1 text-2xl font-extrabold text-gray-900">{isFetching && !report ? "…" : num(value)}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Funnel */}
        <section className="rounded-2xl border bg-white p-4">
          <h2 className="mb-3 text-sm font-bold text-gray-800">ফানেল: প্রোডাক্ট থেকে অর্ডার (ইউনিক ড্রপশিপার)</h2>
          <div className="space-y-2">
            {funnel.map((step, i) => (
              <div key={step.key}>
                <div className="mb-0.5 flex justify-between text-xs">
                  <span className="text-gray-700">{i + 1}. {step.label}</span>
                  <span className="font-semibold tabular-nums">
                    {num(step.users)}
                    {i > 0 && funnel[i - 1].users > 0 && (
                      <span className="ml-1 text-gray-400">({Math.round((step.users / funnel[i - 1].users) * 100)}%)</span>
                    )}
                  </span>
                </div>
                <div className="h-3 rounded bg-gray-100">
                  <div className="h-3 rounded bg-indigo-500" style={{ width: `${(step.users / funnelTop) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Trend */}
        <section className="rounded-2xl border bg-white p-4">
          <h2 className="mb-3 text-sm font-bold text-gray-800">দিনভিত্তিক অ্যাক্টিভিটি</h2>
          {trend.length <= 1 ? (
            <p className="py-6 text-center text-xs text-gray-400">সপ্তাহ / মাস বাছাই করলে দিনভিত্তিক চার্ট দেখাবে।</p>
          ) : (
            <div className="flex h-36 items-end gap-1">
              {trend.map((t) => (
                <div key={t.day} className="group relative flex-1" title={`${fmtDay(t.day)}: ${num(t.events)}`}>
                  <div className="w-full rounded-t bg-indigo-400 group-hover:bg-indigo-600" style={{ height: `${Math.max(2, (t.events / maxTrend) * 136)}px` }} />
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Actions by section */}
      <div className="grid gap-4 lg:grid-cols-2">
        {Object.entries(grouped).map(([section, items]) => (
          <section key={section} className="overflow-hidden rounded-2xl border bg-white">
            <h2 className="border-b bg-gray-50 px-4 py-2 text-sm font-bold text-gray-800">{sections[section] || section}</h2>
            <table className="w-full text-sm">
              <tbody className="divide-y">
                {items.map((l) => (
                  <tr key={l.code} className={l.events ? "" : "text-gray-400"}>
                    <td className="px-4 py-2">{l.label}</td>
                    <td className="px-2 py-2 text-right tabular-nums font-semibold">{num(l.events)}</td>
                    <td className="px-2 py-2 text-right text-xs tabular-nums">{num(l.users)} জন</td>
                    <td className="px-3 py-2 text-right">
                      {l.users > 0 && (
                        <button type="button" onClick={() => setDrawer(l)} className="text-xs font-semibold text-indigo-600 hover:underline">
                          কারা?
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        ))}
      </div>

      {/* Top pages */}
      <section className="overflow-hidden rounded-2xl border bg-white">
        <div className="flex items-center justify-between border-b bg-gray-50 px-4 py-2">
          <h2 className="text-sm font-bold text-gray-800">সবচেয়ে বেশি ভিজিট করা পেজ</h2>
          {lines.find((l) => l.code === "page.view")?.users > 0 && (
            <button type="button" onClick={() => setDrawer(lines.find((l) => l.code === "page.view"))} className="text-xs font-semibold text-indigo-600 hover:underline">
              কারা ভিজিট করেছেন?
            </button>
          )}
        </div>
        {pages.length === 0 ? (
          <p className="py-8 text-center text-sm text-gray-400">এখনো কোনো ভিজিট নেই।</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-gray-500">
              <tr>
                <th className="px-4 py-2">পেজ</th>
                <th className="px-2 py-2 text-right">ভিজিট</th>
                <th className="px-2 py-2 text-right" title="প্রতিদিনের ইউনিক ভিজিটর যোগ করে">ভিজিটর*</th>
                <th className="w-1/3 px-4 py-2" />
              </tr>
            </thead>
            <tbody className="divide-y">
              {pages.map((p) => (
                <tr key={p.path}>
                  <td className="px-4 py-2">
                    <span className="font-medium text-gray-800">{PAGE_LABELS[p.path] || p.path}</span>
                    <span className="block font-mono text-[10.5px] text-gray-400">{p.path}</span>
                  </td>
                  <td className="px-2 py-2 text-right font-semibold tabular-nums">{num(p.views)}</td>
                  <td className="px-2 py-2 text-right tabular-nums">{num(p.visitors)}</td>
                  <td className="px-4 py-2">
                    <div className="h-2 rounded bg-gray-100"><div className="h-2 rounded bg-emerald-500" style={{ width: `${(p.views / maxViews) * 100}%` }} /></div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <p className="border-t px-4 py-2 text-[11px] text-gray-400">
          * একাধিক দিনের ক্ষেত্রে প্রতিদিনের ইউনিক ভিজিটর যোগ করা। একই পেজে ৫ মিনিটের মধ্যে আবার এলে ভিজিট আবার গোনা হয় না। অর্ডার, কার্ট, টপ-আপ ইত্যাদি আগের মতো{" "}
          <Link to="/admin-panel/reports/activity" className="text-indigo-600 hover:underline">অ্যাক্টিভিটি রিপোর্টে</Link> আছে।
        </p>
      </section>

      {drawer && <PeopleDrawer line={drawer} params={params} onClose={() => setDrawer(null)} />}
    </div>
  );
};

export default AdminDropshipperActivity;
