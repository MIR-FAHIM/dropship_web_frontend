import { useState } from "react";
import { Link } from "react-router-dom";
import { Activity, ArrowRight, Loader2 } from "lucide-react";
import { useGetActivityReportQuery } from "../../../redux/features/report";
import { bdToday, HighlightedSentence, num } from "./activityReportText";

// The lines an admin wants first on the dashboard; the full page has all of them.
const DASHBOARD_KEYS = [
  "active_users",
  "logins",
  "orders_placed",
  "order_failed",
  "cart_adds",
  "product_clicks",
  "login_wrong_password",
  "registrations",
  "landing_pages_created",
  "dropshipper_leads",
  "ecommerce_leads",
  "contact_clicks",
];

const PERIOD_TABS = [
  { key: "day", label: "আজ" },
  { key: "week", label: "এই সপ্তাহ" },
  { key: "month", label: "এই মাস" },
];

/** Admin dashboard: short colored text report with a link to the full activity report. */
const ActivityDashboardSection = () => {
  const [period, setPeriod] = useState("day");
  const { data: res, isFetching, isError } = useGetActivityReportQuery({ period, date: bdToday() });
  const lines = res?.data?.lines || [];
  const shown = DASHBOARD_KEYS.map((k) => lines.find((l) => l.key === k)).filter((l) => l && l.events > 0);
  const moreCount = lines.filter((l) => l.events > 0).length - shown.length;
  const detailsPath = `/admin-panel/reports/activity?period=${period}`;

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-4 sm:p-5">
      <div className="mb-3 flex flex-col gap-3 border-b border-gray-100 pb-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white"><Activity className="h-5 w-5" /></span>
          <div>
            <h2 className="text-base font-bold text-gray-900">অ্যাক্টিভিটি রিপোর্ট</h2>
            <p className="text-xs text-gray-500">
              কে কী করছে — এক নজরে
              {res?.data ? <b className="text-gray-900"> · মোট {num(res.data.points, "bn")} পয়েন্ট</b> : null}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="grid grid-cols-3 rounded-lg bg-gray-100 p-0.5">
            {PERIOD_TABS.map((p) => (
              <button
                key={p.key}
                type="button"
                onClick={() => setPeriod(p.key)}
                className={`rounded-md px-2.5 py-1 text-xs font-bold ${period === p.key ? "bg-white text-blue-700 shadow-sm" : "text-gray-600"}`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <Link to={detailsPath} className="hidden items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-700 sm:inline-flex">
            বিস্তারিত দেখুন <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {isFetching && !lines.length ? (
        <div className="flex items-center gap-2 py-6 text-sm text-gray-500"><Loader2 className="h-4 w-4 animate-spin" /> লোড হচ্ছে…</div>
      ) : isError ? (
        <p className="py-6 text-sm text-rose-600">অ্যাক্টিভিটি রিপোর্ট আনা যায়নি।</p>
      ) : !shown.length ? (
        <p className="py-6 text-sm text-gray-500">এখনো কোনো অ্যাক্টিভিটি নেই।</p>
      ) : (
        <ul className={`grid grid-cols-1 gap-x-8 lg:grid-cols-2 ${isFetching ? "opacity-60" : ""}`}>
          {shown.map((l) => (
            <li key={l.key} className="border-b border-gray-50 last:border-0 lg:[&:nth-last-child(2)]:border-0">
              <Link to={detailsPath} className="flex items-start gap-2 py-2 text-sm leading-relaxed text-gray-800 hover:bg-gray-50">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600" />
                <span><HighlightedSentence line={l} lang="bn" /></span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-3">
        <span className="text-xs text-gray-500">{moreCount > 0 ? `আরও ${num(moreCount, "bn")}টি অ্যাক্টিভিটি বিস্তারিত পেজে` : ""}</span>
        <Link to={detailsPath} className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 hover:underline">
          সম্পূর্ণ রিপোর্ট ও কারা করেছে দেখুন <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </section>
  );
};

export default ActivityDashboardSection;
