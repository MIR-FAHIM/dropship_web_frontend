import { useState } from "react";
import PropTypes from "prop-types";
import { Loader2, Megaphone } from "lucide-react";
import DropshipperLink from "../../../components/shared/DropshipperLink";
import { useGetMarketingSourcesReportQuery } from "../../../redux/features/marketingSources";
import { channelLabel } from "../../../utils/marketingSource";
import { bdToday, shiftDate } from "../report/activityReportText";
import LinkMaker from "./LinkMaker";

const RANGES = [
  { days: 7, label: "7 days" },
  { days: 30, label: "30 days" },
  { days: 90, label: "90 days" },
];

const COLUMNS = [
  { key: "visitors", label: "Visitors" },
  { key: "registered", label: "Registered" },
  { key: "take_care", label: "Form sent" },
  { key: "ordered", label: "Ordered" },
  { key: "got_delivery", label: "Delivered" },
];
const percent = (part, whole) => (whole > 0 && part <= whole ? `${Math.round((part / whole) * 100)}%` : null);

const Value = ({ row, column }) => {
  // Only people with a counted visit: not those who just answered the question or joined before counting started.
  const counted = row.registered - row.by_answer - (row.before_tracking || 0);
  const share = column === "registered" && counted > 0 ? percent(counted, row.visitors) : null;
  return (
    <>
      <span className={row[column] ? "font-bold text-gray-900" : "text-gray-500"}>{row[column].toLocaleString("en-US")}</span>
      {share && <span className="ml-1 text-xs text-gray-600">{share}</span>}
    </>
  );
};
Value.propTypes = { row: PropTypes.object.isRequired, column: PropTypes.string.isRequired };

const ChannelRow = ({ row }) => (
  <li className="px-4 py-3">
    <div className="lg:grid lg:grid-cols-[minmax(0,2fr)_repeat(5,minmax(0,1fr))] lg:items-center lg:gap-3">
      <div className="min-w-0">
        <p className="font-bold text-gray-900">{channelLabel(row.channel)}</p>
        {row.before_tracking > 0 && <p className="text-xs text-gray-600">{row.before_tracking} registered before counting started</p>}
        {row.by_answer > 0 && <p className="text-xs text-gray-600">{row.by_answer} by their own answer on the form</p>}
      </div>
      <dl className="mt-2 grid grid-cols-3 gap-x-3 gap-y-2 sm:grid-cols-5 lg:contents">
        {COLUMNS.map((c) => (
          <div key={c.key}>
            <dt className="text-xs text-gray-600 lg:sr-only">{c.label}</dt>
            <dd className="text-sm"><Value row={row} column={c.key} /></dd>
          </div>
        ))}
      </dl>
    </div>
    {row.campaigns.length > 0 && (
      <details className="mt-2">
        <summary className="cursor-pointer text-sm font-semibold text-blue-800">By name ({row.campaigns.length})</summary>
        <ul className="mt-1 divide-y divide-gray-100 rounded-lg bg-gray-50 px-3">
          {row.campaigns.map((c) => (
            <li key={c.campaign} className="py-2 text-sm text-gray-700">
              <span className="break-words font-semibold text-gray-900">{c.campaign}</span>
              <span className="block">{c.visitors} visitors, {c.registered} registered, {c.ordered} placed an order</span>
            </li>
          ))}
        </ul>
      </details>
    )}
  </li>
);
ChannelRow.propTypes = { row: PropTypes.object.isRequired };

const fmtDate = (iso) => new Date(iso).toLocaleDateString("en-GB", { timeZone: "Asia/Dhaka", day: "numeric", month: "short", year: "numeric" });

/** Admin → Marketing Channels: a link for each place, and what each place brought. */
const MarketingChannels = () => {
  const [days, setDays] = useState(30);
  const to = bdToday();
  const { data, isLoading, isFetching, isError, refetch } = useGetMarketingSourcesReportQuery({ date_from: shiftDate(to, "day", 1 - days), date_to: to });
  const report = data?.data;
  const used = report?.channels.filter((c) => c.visitors || c.registered) || [];
  const unused = report?.channels.filter((c) => !c.visitors && !c.registered && c.channel !== "unknown") || [];

  return (
    <div className="mx-auto max-w-6xl space-y-5 p-4 sm:p-6">
      <div>
        <h1 className="flex items-center gap-2 text-xl font-bold text-gray-900"><Megaphone className="h-5 w-5 text-blue-700" /> Marketing Channels</h1>
        <p className="mt-0.5 text-sm text-gray-600">See which posts, comments, videos and ads bring new dropshippers and orders.</p>
      </div>

      <LinkMaker />

      <section className="rounded-xl border border-gray-200 bg-white" aria-labelledby="mk-results">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 pt-4">
          <h2 id="mk-results" className="flex items-center gap-2 text-base font-bold text-gray-900">
            Results {isFetching && <Loader2 className="h-4 w-4 animate-spin text-gray-500" />}
          </h2>
          <div className="flex rounded-lg border border-gray-300 p-0.5" role="group" aria-label="Period">
            {RANGES.map((r) => (
              <button key={r.days} type="button" aria-pressed={days === r.days} onClick={() => setDays(r.days)}
                className={`rounded-md px-3 py-1.5 text-sm font-semibold ${days === r.days ? "bg-gray-900 text-white" : "text-gray-700 hover:bg-gray-100"}`}>
                {r.label}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-gray-500" /></div>
        ) : isError || !report ? (
          <div className="p-4 text-sm text-red-800">
            Could not load the results. <button type="button" onClick={() => refetch()} className="font-bold underline">Try again</button>
          </div>
        ) : (
          <>
            <p className="px-4 pt-1 text-sm text-gray-700">
              {report.total.visitors.toLocaleString("en-US")} visitors, {report.total.registered} new dropshippers, {report.total.ordered} of them placed an order ({report.total.orders} orders, {report.total.delivered_orders} delivered).
            </p>
            {report.tracking_since ? (
              report.tracking_since > report.from && <p className="px-4 pt-1 text-xs text-gray-600">Counting started on {fmtDate(report.tracking_since)}. Dropshippers from before that are under “Website”.</p>
            ) : (
              <p className="px-4 pt-1 text-xs text-gray-600">No visit counted yet. Share a link made above to start.</p>
            )}
            <div aria-hidden="true" className="mt-3 hidden gap-3 border-y border-gray-200 bg-gray-50 px-4 py-2 text-xs font-semibold text-gray-600 lg:grid lg:grid-cols-[minmax(0,2fr)_repeat(5,minmax(0,1fr))]">
              <span>Channel</span>
              {COLUMNS.map((c) => <span key={c.key}>{c.label}</span>)}
            </div>
            <ul className="mt-3 divide-y divide-gray-200 border-t border-gray-200 lg:mt-0 lg:border-t-0">
              {used.map((row) => <ChannelRow key={row.channel} row={row} />)}
            </ul>
            {!used.length && <p className="px-4 pb-4 text-sm text-gray-600">Nothing in this period.</p>}
            {used.length > 0 && unused.length > 0 && (
              <p className="border-t border-gray-200 px-4 py-3 text-sm text-gray-600">Nothing yet from: {unused.map((c) => channelLabel(c.channel)).join(", ")}.</p>
            )}
          </>
        )}
      </section>

      {report?.people.length > 0 && (
        <section className="rounded-xl border border-gray-200 bg-white" aria-labelledby="mk-people">
          <h2 id="mk-people" className="px-4 pt-4 text-base font-bold text-gray-900">New dropshippers{report.total.registered > report.people.length ? ` (latest ${report.people.length})` : ""}</h2>
          <ul className="mt-2 max-h-[32rem] divide-y divide-gray-100 overflow-y-auto">
            {report.people.map((p) => (
              <li key={p.id} className="flex flex-col gap-0.5 px-4 py-2.5 text-sm sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <div className="min-w-0">
                  <DropshipperLink id={p.id} className="font-semibold text-gray-900">{p.name}</DropshipperLink>
                  <p className="text-xs text-gray-600">
                    {fmtDate(p.registered_at)}, {p.active ? "active" : "not active"}{p.orders > 0 ? `, ${p.orders} orders (${p.delivered} delivered)` : ""}
                  </p>
                </div>
                <div className="min-w-0 sm:text-right">
                  <p className="font-semibold text-gray-900">{channelLabel(p.channel)}</p>
                  {p.campaign && <p className="break-words text-xs text-gray-600">{p.campaign}</p>}
                  {p.heard_from && p.heard_from !== p.channel && <p className="text-xs text-gray-600">Their answer: {channelLabel(p.heard_from)}</p>}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
};

export default MarketingChannels;
