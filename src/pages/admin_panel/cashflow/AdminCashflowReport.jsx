import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useGetCashflowDashboardQuery } from "../../../redux/features/report";
import CashBookTable from "./CashBookTable";
import { money } from "./money";
import {
  Wallet,
  Landmark,
  ArrowDownLeft,
  ArrowUpRight,
  AlertTriangle,
  Info,
  ShieldAlert,
  ChevronDown,
  ChevronRight,
  Table2,
  RefreshCw,
  TrendingUp,
  Hourglass,
} from "lucide-react";

/* ---------- dates (Bangladesh time) ---------- */
const bdToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());
const shift = (ymd, days) => {
  const d = new Date(`${ymd}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};
const presets = () => {
  const today = bdToday();
  const year = today.slice(0, 4);
  const monthStart = `${today.slice(0, 7)}-01`;
  const lastMonthEnd = shift(monthStart, -1);
  return [
    { key: "today", label: "Today", from: today, to: today },
    { key: "7d", label: "Last 7 days", from: shift(today, -6), to: today },
    { key: "month", label: "This month", from: monthStart, to: today },
    { key: "last_month", label: "Last month", from: `${lastMonthEnd.slice(0, 7)}-01`, to: lastMonthEnd },
    { key: "90d", label: "Last 90 days", from: shift(today, -89), to: today },
    { key: "year", label: "This year", from: `${year}-01-01`, to: today },
  ];
};
const prettyDate = (ymd) =>
  new Date(`${ymd}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

/* ---------- small pieces ---------- */
const CheckList = ({ checks }) => {
  if (!checks?.length) return null;
  const style = {
    danger: { box: "bg-rose-50 border-rose-200 text-rose-800", Icon: ShieldAlert },
    warning: { box: "bg-amber-50 border-amber-200 text-amber-800", Icon: AlertTriangle },
    info: { box: "bg-sky-50 border-sky-200 text-sky-800", Icon: Info },
  };
  return (
    <div className="space-y-2">
      {checks.map((c, i) => {
        const s = style[c.level] || style.info;
        return (
          <div key={i} className={`flex items-start gap-2.5 border rounded-lg px-3.5 py-2.5 text-xs ${s.box}`}>
            <s.Icon className="w-4 h-4 shrink-0 mt-0.5" />
            <p className="flex-1 leading-relaxed">{c.message}</p>
            {c.link && (
              <Link to={c.link} className="font-bold underline whitespace-nowrap">
                Open
              </Link>
            )}
          </div>
        );
      })}
    </div>
  );
};

const FlowEquation = ({ summary, period }) => {
  const items = [
    { label: "Opening balance", sub: `before ${prettyDate(period.from)}`, value: summary.opening_balance, tone: "text-gray-800" },
    { sign: "+", label: "Cash in", sub: "money received", value: summary.cash_in, tone: "text-emerald-600" },
    { sign: "−", label: "Cash out", sub: "money paid", value: summary.cash_out, tone: "text-rose-600" },
    { sign: "=", label: "Closing balance", sub: `on ${prettyDate(period.to)}`, value: summary.closing_balance, tone: "text-white", dark: true },
  ];
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {items.map((it) => (
        <div key={it.label} className={`relative rounded-xl p-4 border ${it.dark ? "bg-gray-900 border-gray-900" : "bg-white border-gray-200"}`}>
          {it.sign && (
            <span className="absolute -left-2.5 top-1/2 -translate-y-1/2 hidden lg:flex w-5 h-5 rounded-full bg-gray-100 border border-gray-200 text-gray-500 text-xs font-black items-center justify-center">
              {it.sign}
            </span>
          )}
          <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">{it.label}</p>
          <p className={`text-xl font-black mt-1 ${it.tone}`}>{money(it.value)}</p>
          <p className="text-[11px] mt-0.5 text-gray-400">
            {it.sub}
            {it.dark && ` · net ${summary.net_change >= 0 ? "+" : "−"}${money(Math.abs(summary.net_change))}`}
          </p>
        </div>
      ))}
    </div>
  );
};

const CategoryBreakdown = ({ title, direction, items, total }) => {
  const isIn = direction === "in";
  const Icon = isIn ? ArrowDownLeft : ArrowUpRight;
  const bar = isIn ? "bg-emerald-500" : "bg-rose-500";
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${isIn ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"}`}>
            <Icon className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-gray-800">{title}</p>
            <p className="text-[11px] text-gray-400">{isIn ? "Money that reached the platform's accounts" : "Money that left the platform's accounts"}</p>
          </div>
        </div>
        <p className={`text-lg font-black ${isIn ? "text-emerald-600" : "text-rose-600"}`}>{money(total)}</p>
      </div>
      <div className="space-y-3.5">
        {items.map((c) => {
          const pct = total > 0 ? Math.max(0, Math.min(100, (c.amount / total) * 100)) : 0;
          return (
            <div key={c.key}>
              <div className="flex items-baseline justify-between gap-3">
                <p className="text-xs font-semibold text-gray-700">
                  {c.label}
                  <span className="text-gray-400 font-normal"> · {c.count}</span>
                  {c.estimated_amount > 0 && (
                    <span className="ml-1.5 text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200 rounded px-1">
                      {money(c.estimated_amount)} estimated
                    </span>
                  )}
                </p>
                <p className={`text-sm font-bold ${c.amount ? "text-gray-800" : "text-gray-300"}`}>{money(c.amount)}</p>
              </div>
              <div className="h-1.5 bg-gray-100 rounded-full mt-1.5 overflow-hidden">
                <div className={`h-full ${bar} rounded-full`} style={{ width: `${pct}%` }} />
              </div>
              <p className="text-[11px] text-gray-400 mt-1">{c.hint}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const PartyRow = ({ item, tone }) => {
  const [open, setOpen] = useState(false);
  const parties = item.parties || [];
  const canOpen = parties.length > 0;
  return (
    <div className="py-2.5 border-b border-gray-50 last:border-0">
      <button
        type="button"
        onClick={() => canOpen && setOpen((v) => !v)}
        className={`w-full flex items-start justify-between gap-3 text-left ${canOpen ? "cursor-pointer" : "cursor-default"}`}
      >
        <span className="flex items-start gap-1.5 min-w-0">
          {canOpen ? (
            open ? (
              <ChevronDown className="w-3.5 h-3.5 mt-0.5 text-gray-400 shrink-0" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5 mt-0.5 text-gray-400 shrink-0" />
            )
          ) : (
            <span className="w-3.5 shrink-0" />
          )}
          <span className="min-w-0">
            <span className="block text-xs font-semibold text-gray-700">
              {item.label}
              {item.count !== undefined && <span className="text-gray-400 font-normal"> · {item.count}</span>}
            </span>
            <span className="block text-[11px] text-gray-400 mt-0.5">{item.hint}</span>
          </span>
        </span>
        <span className={`text-sm font-bold whitespace-nowrap ${item.amount ? tone : "text-gray-300"}`}>{money(item.amount)}</span>
      </button>
      {open && (
        <div className="ml-5 mt-2 rounded-lg bg-gray-50 divide-y divide-gray-100 max-h-56 overflow-y-auto">
          {parties.map((p) => (
            <div key={`${p.id}-${p.name}`} className="flex justify-between px-3 py-1.5 text-[11px]">
              <span className="text-gray-600">
                {p.name} <span className="text-gray-400">· {p.orders} order{p.orders === 1 ? "" : "s"}</span>
              </span>
              <span className="font-bold text-gray-700">{money(p.amount)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const PositionCard = ({ position }) => {
  const cash = position.cash_balance;
  const ownPct = cash > 0 ? Math.max(0, Math.min(100, (position.platform_own / cash) * 100)) : 0;
  const ownOk = position.platform_own >= 0;
  return (
    <div className="bg-white rounded-xl border border-gray-200">
      <div className="p-5 border-b border-gray-100">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-gray-900 text-white flex items-center justify-center">
            <Landmark className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-gray-800">Where the money is right now</p>
            <p className="text-[11px] text-gray-400">Today's position, all time — not limited to the dates above</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">
          <div className="rounded-lg bg-gray-50 p-3.5">
            <p className="text-[11px] text-gray-500 font-semibold">Cash in platform accounts</p>
            <p className="text-xl font-black text-gray-900 mt-0.5">{money(cash)}</p>
          </div>
          <div className="rounded-lg bg-amber-50 p-3.5">
            <p className="text-[11px] text-amber-700 font-semibold">Belongs to others</p>
            <p className="text-xl font-black text-amber-700 mt-0.5">{money(position.belongs_to_others_total)}</p>
          </div>
          <div className={`rounded-lg p-3.5 ${ownOk ? "bg-emerald-50" : "bg-rose-50"}`}>
            <p className={`text-[11px] font-semibold ${ownOk ? "text-emerald-700" : "text-rose-700"}`}>Platform's own money</p>
            <p className={`text-xl font-black mt-0.5 ${ownOk ? "text-emerald-700" : "text-rose-700"}`}>{money(position.platform_own)}</p>
          </div>
        </div>

        {cash > 0 && (
          <div className="mt-3">
            <div className="h-2.5 rounded-full bg-amber-300 overflow-hidden flex">
              <div className="h-full bg-emerald-500" style={{ width: `${ownPct}%` }} />
            </div>
            <div className="flex justify-between text-[10px] text-gray-400 mt-1">
              <span>Platform's own {Math.round(ownPct)}%</span>
              <span>Others {Math.round(100 - ownPct)}%</span>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-gray-100">
        <div className="p-5">
          <p className="text-xs font-bold text-amber-700 mb-1">In the account but belongs to others</p>
          {position.belongs_to_others.map((it) => (
            <PartyRow key={it.key} item={it} tone="text-amber-700" />
          ))}
        </div>
        <div className="p-5">
          <p className="text-xs font-bold text-sky-700 mb-1">Coming in (not in the account yet)</p>
          {position.coming_in.map((it) => (
            <PartyRow key={it.key} item={it} tone="text-sky-700" />
          ))}
          <div className="mt-3 rounded-lg bg-sky-50 p-3">
            <p className="text-[11px] text-sky-700">When all of this arrives and everyone is paid, the platform keeps</p>
            <p className="text-lg font-black text-sky-800">{money(position.platform_after_all_settled)}</p>
          </div>
        </div>
        <div className="p-5">
          <p className="text-xs font-bold text-rose-700 mb-1">Going out soon</p>
          {position.going_out_soon.map((it) => (
            <PartyRow key={it.key} item={it} tone="text-rose-700" />
          ))}
          {position.vendor_accounts_waiting > 0 && (
            <p className="text-[11px] text-gray-400 mt-3">
              CarryBee also holds {money(position.vendor_accounts_waiting)} for vendors with their own CarryBee account. That goes to the
              vendors; the admin's share comes later through vendor invoices.
            </p>
          )}
        </div>
      </div>

      <div className="px-5 py-3 border-t border-gray-100 flex items-start gap-2 text-[11px] text-gray-400">
        <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
        <p>{position.note}</p>
      </div>
    </div>
  );
};

const IncomeCard = ({ income }) => (
  <div className="bg-white rounded-xl border border-gray-200 p-5">
    <div className="flex items-center gap-2.5 mb-4">
      <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
        <TrendingUp className="w-5 h-5" />
      </div>
      <div>
        <p className="text-sm font-bold text-gray-800">Platform income in this period</p>
        <p className="text-[11px] text-gray-400">Profit, not cash · {income.completed_orders} fully settled order(s)</p>
      </div>
    </div>
    <div className="space-y-2 text-xs">
      <div className="flex justify-between">
        <span className="text-gray-500">Admin income from orders</span>
        <span className="font-bold text-gray-800">{money(income.admin_income)}</span>
      </div>
      <div className="flex justify-between">
        <span className="text-gray-500">− Marketer commission paid</span>
        <span className="font-bold text-rose-600">{money(income.marketer_commission_paid)}</span>
      </div>
      <div className="flex justify-between pt-2 border-t border-gray-100">
        <span className="font-bold text-gray-700">Net income</span>
        <span className={`font-black ${income.net_income >= 0 ? "text-emerald-600" : "text-rose-600"}`}>{money(income.net_income)}</span>
      </div>
    </div>
    <div className="grid grid-cols-2 gap-2 mt-4">
      <div className="rounded-lg bg-gray-50 p-2.5">
        <p className="text-[10px] text-gray-400">All-time admin income</p>
        <p className="text-sm font-bold text-gray-800">{money(income.all_time_admin_income)}</p>
      </div>
      <div className="rounded-lg bg-gray-50 p-2.5">
        <p className="text-[10px] text-gray-400 flex items-center gap-1">
          <Hourglass className="w-3 h-3" /> Expected on open orders
        </p>
        <p className="text-sm font-bold text-gray-800">{money(income.expected_on_open_orders)}</p>
      </div>
    </div>
    <p className="text-[11px] text-gray-400 mt-3 leading-relaxed">{income.note}</p>
  </div>
);

const DailyChart = ({ daily }) => {
  const [showTable, setShowTable] = useState(false);
  const [hover, setHover] = useState(null);
  const max = useMemo(() => Math.max(1, ...daily.map((d) => Math.max(d.cash_in, d.cash_out))), [daily]);
  const labelEvery = daily.length > 60 ? 15 : daily.length > 20 ? 5 : daily.length > 10 ? 3 : 1;

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 h-full">
      <div className="flex items-center justify-between mb-2">
        <div>
          <h3 className="text-sm font-bold text-gray-800">Day by day</h3>
          <p className="text-[11px] text-gray-400">Cash in and out each day, and the balance at the end of the day</p>
        </div>
        <button
          type="button"
          onClick={() => setShowTable((v) => !v)}
          className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-gray-800 border border-gray-200 rounded-lg px-2.5 py-1.5"
        >
          <Table2 className="w-3.5 h-3.5" />
          {showTable ? "Chart" : "Table"}
        </button>
      </div>

      {showTable ? (
        <div className="overflow-x-auto max-h-72">
          <table className="w-full text-xs">
            <thead className="sticky top-0 bg-white">
              <tr className="text-left text-gray-400 border-b border-gray-100">
                <th className="py-2 pr-3 font-semibold">Date</th>
                <th className="py-2 pr-3 font-semibold text-right">Cash in</th>
                <th className="py-2 pr-3 font-semibold text-right">Cash out</th>
                <th className="py-2 pr-3 font-semibold text-right">Net</th>
                <th className="py-2 font-semibold text-right">Balance</th>
              </tr>
            </thead>
            <tbody>
              {[...daily].reverse().map((d) => (
                <tr key={d.date} className="border-b border-gray-50">
                  <td className="py-1.5 pr-3 text-gray-600">{d.date}</td>
                  <td className="py-1.5 pr-3 text-right text-emerald-700">{d.cash_in ? money(d.cash_in) : "—"}</td>
                  <td className="py-1.5 pr-3 text-right text-rose-700">{d.cash_out ? money(d.cash_out) : "—"}</td>
                  <td className={`py-1.5 pr-3 text-right font-semibold ${d.net >= 0 ? "text-gray-700" : "text-rose-700"}`}>{money(d.net)}</td>
                  <td className="py-1.5 text-right font-bold text-gray-800">{money(d.balance)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div>
          <div className="h-8 text-[11px] text-gray-600 flex flex-wrap items-center gap-x-4">
            {hover ? (
              <>
                <span className="font-bold text-gray-800">{prettyDate(hover.date)}</span>
                <span className="text-emerald-700">In {money(hover.cash_in)}</span>
                <span className="text-rose-700">Out {money(hover.cash_out)}</span>
                <span>Balance {money(hover.balance)}</span>
              </>
            ) : (
              <span className="text-gray-400">Point at a day to see its numbers</span>
            )}
          </div>
          <div className="flex items-end gap-[2px] h-40 border-b border-gray-100">
            {daily.map((d) => (
              <div
                key={d.date}
                className="flex-1 min-w-[3px] h-full flex items-end justify-center gap-[1px] cursor-pointer hover:bg-gray-50"
                onMouseEnter={() => setHover(d)}
                onMouseLeave={() => setHover(null)}
              >
                <div className="w-1/2 bg-emerald-400 rounded-t-sm" style={{ height: `${(d.cash_in / max) * 100}%`, minHeight: d.cash_in > 0 ? 2 : 0 }} />
                <div className="w-1/2 bg-rose-400 rounded-t-sm" style={{ height: `${(d.cash_out / max) * 100}%`, minHeight: d.cash_out > 0 ? 2 : 0 }} />
              </div>
            ))}
          </div>
          <div className="flex gap-[2px] mt-1.5">
            {daily.map((d, i) => (
              <div key={d.date} className="flex-1 min-w-[3px] text-center">
                {i % labelEvery === 0 && <span className="text-[9px] text-gray-400">{d.date.slice(5)}</span>}
              </div>
            ))}
          </div>
          <div className="flex items-center gap-4 mt-3 text-[11px] text-gray-500">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-400 inline-block" /> Cash in
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-rose-400 inline-block" /> Cash out
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

/* ---------- page ---------- */
const AdminCashflowReport = () => {
  const presetList = useMemo(presets, []);
  const [range, setRange] = useState(() => {
    const month = presetList.find((p) => p.key === "month");
    return { key: "month", from: month.from, to: month.to };
  });
  const { data, isLoading, isFetching, isError, error, refetch } = useGetCashflowDashboardQuery({
    date_from: range.from,
    date_to: range.to,
  });
  const report = data?.data;
  const categories = useMemo(() => (report ? [...report.cash_in, ...report.cash_out] : []), [report]);

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-gray-900 text-white flex items-center justify-center">
            <Wallet className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-gray-800">Cashflow report</h1>
            <p className="text-xs text-gray-400">Money in and out of ResellerBrain's accounts, and who it belongs to · Bangladesh time</p>
          </div>
        </div>
        <button
          type="button"
          onClick={refetch}
          className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 border border-gray-200 rounded-lg px-2.5 py-1.5 bg-white hover:bg-gray-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? "animate-spin" : ""}`} /> Refresh
        </button>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-3 flex flex-wrap items-center gap-2">
        {presetList.map((p) => (
          <button
            key={p.key}
            type="button"
            onClick={() => setRange({ key: p.key, from: p.from, to: p.to })}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              range.key === p.key ? "bg-gray-900 text-white" : "text-gray-500 hover:bg-gray-100"
            }`}
          >
            {p.label}
          </button>
        ))}
        <div className="flex items-center gap-1.5 ml-auto text-xs">
          <input
            type="date"
            value={range.from}
            max={range.to}
            onChange={(e) => e.target.value && setRange((r) => ({ ...r, key: "custom", from: e.target.value }))}
            className="border border-gray-200 rounded-lg px-2 py-1.5"
          />
          <span className="text-gray-400">to</span>
          <input
            type="date"
            value={range.to}
            min={range.from}
            max={bdToday()}
            onChange={(e) => e.target.value && setRange((r) => ({ ...r, key: "custom", to: e.target.value }))}
            className="border border-gray-200 rounded-lg px-2 py-1.5"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="bg-gray-100 rounded-xl h-24 animate-pulse" />
          ))}
        </div>
      ) : isError || !report ? (
        <div className="text-center text-rose-600 py-12 text-sm">
          {error?.status === 403 ? "You don't have access to the accounts report." : "Could not load the cashflow report."}
        </div>
      ) : (
        <div className={`space-y-5 transition-opacity ${isFetching ? "opacity-60" : ""}`}>
          <CheckList checks={report.checks} />
          <FlowEquation summary={report.summary} period={report.period} />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <CategoryBreakdown title="Cash in" direction="in" items={report.cash_in} total={report.summary.cash_in} />
            <CategoryBreakdown title="Cash out" direction="out" items={report.cash_out} total={report.summary.cash_out} />
          </div>

          <PositionCard position={report.position} />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <IncomeCard income={report.income} />
            <div className="lg:col-span-2">
              <DailyChart daily={report.daily} />
            </div>
          </div>

          <CashBookTable
            entries={report.entries}
            total={report.entries_total}
            limit={report.entries_limit}
            categories={categories}
            period={report.period}
          />
        </div>
      )}
    </div>
  );
};

export default AdminCashflowReport;
