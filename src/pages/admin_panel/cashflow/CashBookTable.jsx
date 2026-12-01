import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDownLeft, ArrowUpRight, Download, Search } from "lucide-react";
import { dropshipperDetailsPath } from "../../../components/shared/DropshipperLink";
import { money } from "./money";


const partyPath = (e) => {
  if (!e.party_id) return null;
  if (e.party_type === "dropshipper") return dropshipperDetailsPath(e.party_id);
  if (e.party_type === "vendor") return `/admin-panel/vendors/${e.party_id}`;
  return null;
};

const csvCell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;

/** Every cash movement in the period, newest first, with the balance after each one. */
const CashBookTable = ({ entries, total, limit, categories, period }) => {
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return entries.filter((e) => {
      if (category !== "all" && e.category !== category) return false;
      if (!q) return true;
      return [e.party, e.reference, e.detail, e.method, e.label].some((v) => String(v || "").toLowerCase().includes(q));
    });
  }, [entries, category, search]);

  const totals = useMemo(
    () =>
      rows.reduce(
        (acc, e) => {
          acc[e.direction] += Number(e.amount || 0);
          return acc;
        },
        { in: 0, out: 0 }
      ),
    [rows]
  );

  const exportCsv = () => {
    const header = ["Date", "Type", "Party", "Details", "Reference", "Method", "Cash in", "Cash out", "Balance after", "Estimated"];
    const lines = rows.map((e) =>
      [
        e.date,
        e.label,
        e.party,
        e.detail,
        e.reference,
        e.method,
        e.direction === "in" ? e.amount : "",
        e.direction === "out" ? e.amount : "",
        e.balance_after,
        e.estimated ? "yes" : "",
      ]
        .map(csvCell)
        .join(",")
    );
    const blob = new Blob([[header.map(csvCell).join(","), ...lines].join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cash-book_${period.from}_to_${period.to}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200">
      <div className="p-5 border-b border-gray-100 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-gray-800">Cash book</h3>
          <p className="text-xs text-gray-400 mt-0.5">
            Every taka in and out of the platform's accounts in this period, newest first.
            {total > limit && ` Showing the latest ${limit} of ${total}.`}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Name, trx, invoice…"
              className="pl-8 pr-3 py-1.5 text-xs border border-gray-200 rounded-lg w-44 focus:outline-none focus:border-gray-400"
            />
          </div>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="text-xs border border-gray-200 rounded-lg px-2.5 py-1.5 bg-white focus:outline-none"
          >
            <option value="all">All types</option>
            {categories.map((c) => (
              <option key={c.key} value={c.key}>
                {c.direction === "in" ? "In · " : "Out · "}
                {c.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={exportCsv}
            disabled={!rows.length}
            className="flex items-center gap-1.5 text-xs font-semibold text-gray-600 border border-gray-200 rounded-lg px-2.5 py-1.5 hover:bg-gray-50 disabled:opacity-40"
          >
            <Download className="w-3.5 h-3.5" /> CSV
          </button>
        </div>
      </div>

      {rows.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-10">No cash movement in this period.</p>
      ) : (
        <div className="overflow-x-auto max-h-[560px]">
          <table className="w-full text-xs">
            <thead className="sticky top-0 bg-gray-50 z-10">
              <tr className="text-left text-gray-500">
                <th className="py-2.5 px-4 font-semibold">Date</th>
                <th className="py-2.5 px-3 font-semibold">Type</th>
                <th className="py-2.5 px-3 font-semibold">From / To</th>
                <th className="py-2.5 px-3 font-semibold">Details</th>
                <th className="py-2.5 px-3 font-semibold text-right">Cash in</th>
                <th className="py-2.5 px-3 font-semibold text-right">Cash out</th>
                <th className="py-2.5 px-4 font-semibold text-right">Balance</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((e, i) => {
                const path = partyPath(e);
                const isIn = e.direction === "in";
                return (
                  <tr key={`${e.date}-${e.category}-${e.reference}-${i}`} className="border-t border-gray-50 hover:bg-gray-50/60 align-top">
                    <td className="py-2.5 px-4 text-gray-500 whitespace-nowrap">{e.date}</td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 font-semibold ${isIn ? "text-emerald-700" : "text-rose-700"}`}
                      >
                        {isIn ? <ArrowDownLeft className="w-3.5 h-3.5" /> : <ArrowUpRight className="w-3.5 h-3.5" />}
                        {e.label}
                      </span>
                      {e.estimated && (
                        <span className="ml-1.5 text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200 rounded px-1">
                          estimated
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 font-medium text-gray-700 whitespace-nowrap">
                      {path ? (
                        <Link to={path} className="hover:text-blue-700 hover:underline">
                          {e.party}
                        </Link>
                      ) : (
                        e.party || "—"
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-gray-500 min-w-[220px]">
                      <p>
                        {e.order_id ? (
                          <Link to={`/admin-panel/orders/${e.order_id}`} className="hover:text-blue-700 hover:underline">
                            {e.detail}
                          </Link>
                        ) : (
                          e.detail
                        )}
                      </p>
                      {(e.reference || e.method) && (
                        <p className="text-[11px] text-gray-400 mt-0.5">
                          {e.method && <span className="uppercase">{e.method}</span>}
                          {e.method && e.reference && " · "}
                          {e.reference && <span className="font-mono">{e.reference}</span>}
                        </p>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-right font-bold text-emerald-700 whitespace-nowrap">{isIn ? money(e.amount) : ""}</td>
                    <td className="py-2.5 px-3 text-right font-bold text-rose-700 whitespace-nowrap">{!isIn ? money(e.amount) : ""}</td>
                    <td className="py-2.5 px-4 text-right font-semibold text-gray-800 whitespace-nowrap">{money(e.balance_after)}</td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot className="sticky bottom-0 bg-gray-50">
              <tr className="font-bold text-gray-700">
                <td className="py-2.5 px-4" colSpan={4}>
                  {rows.length} entr{rows.length === 1 ? "y" : "ies"} shown
                </td>
                <td className="py-2.5 px-3 text-right text-emerald-700">{money(totals.in)}</td>
                <td className="py-2.5 px-3 text-right text-rose-700">{money(totals.out)}</td>
                <td className="py-2.5 px-4" />
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </div>
  );
};

export default CashBookTable;
