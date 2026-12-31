import { useState } from "react";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import { AlertTriangle, Loader2 } from "lucide-react";
import { useGetHireReportsQuery } from "../../../redux/features/marketerSafety";
import { ReportRow } from "../../../components/freelance/DailyReports";

const job = (id, title, product, dropshipper) => <><Link to={`/admin-panel/freelance?open=${id}`} className="font-bold text-teal-700 hover:underline">{product || title}</Link> for {dropshipper}</>;

/** Jobs that run and have a finished day without results. */
export function MissingReports({ rows }) {
  if (!rows.length) return <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-gray-900">Every running campaign has its results up to yesterday.</p>;
  return (
    <section className="rounded-xl border border-rose-200 bg-rose-50 p-4">
      <h3 className="flex items-center gap-1.5 text-sm font-bold text-gray-900"><AlertTriangle className="h-4 w-4 text-rose-600" />Results are missing ({rows.length})</h3>
      <ul className="mt-2 space-y-1.5 text-xs text-gray-900">{rows.map((r) => (
        <li key={r.hire_id} className="break-words"><b>{r.missing_days} day{r.missing_days > 1 && "s"}</b> · {r.marketer}: {job(r.hire_id, r.title, r.product_name, r.dropshipper)}{` (${r.missing.map((d) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short" })).join(", ")})`}</li>
      ))}</ul>
    </section>
  );
}
MissingReports.propTypes = { rows: PropTypes.array.isRequired };

export default function ReportsPanel({ marketerId, start = "pending" }) {
  const [status, setStatus] = useState(start);
  const [page, setPage] = useState(1);
  const { data, isLoading, isFetching, isError, refetch } = useGetHireReportsQuery({ marketer_id: marketerId, status, page, per_page: 20 });
  const d = data?.data;
  if (isLoading) return <p className="py-8 text-center"><Loader2 className="mx-auto h-6 w-6 animate-spin text-gray-400" /></p>;
  if (isError || !d) return <p className="py-6 text-center text-sm text-gray-700">Could not load. <button type="button" onClick={refetch} className="font-bold text-teal-700 underline">Try again</button></p>;
  const last = d.reports.last_page;
  return (
    <div className="space-y-4">
      {marketerId && <MissingReports rows={d.missing} />}
      <div className="flex flex-wrap gap-1.5">{[["pending", `To check (${d.waiting})`], ["approved", "Shown"], ["rejected", "Not accepted"], ["all", "All"]].map(([k, name]) => (
        <button key={k} type="button" aria-pressed={status === k} onClick={() => { setStatus(k); setPage(1); }} className={`rounded-lg px-3 py-1.5 text-xs font-bold ${status === k ? "bg-teal-600 text-white" : "border border-gray-200 bg-white text-gray-700 hover:bg-gray-50"}`}>{name}</button>
      ))}</div>
      <p className="text-xs text-gray-600">Open each picture. Reject it when a phone number, email, account name or account ID is visible.</p>
      {d.reports.data.length === 0 ? <p className="py-8 text-center text-sm text-gray-600">Nothing here.</p> : (
        <ul className={`divide-y divide-gray-200 ${isFetching ? "opacity-60" : ""}`}>{d.reports.data.map((r) => <ReportRow key={r.id} r={r} viewer="admin" head={<p>{!marketerId && <Link to={`/admin-panel/marketers/${r.marketer_id}?tab=reports`} className="font-bold text-gray-900 hover:underline">{r.by}: </Link>}{r.job && job(r.hire_id, r.job.title, r.job.product_name, r.job.dropshipper)}</p>} />)}</ul>
      )}
      {last > 1 && (
        <div className="flex items-center justify-between text-xs text-gray-700">
          <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)} className="rounded-lg border border-gray-300 px-3 py-1.5 font-semibold disabled:opacity-40">Previous</button>{page} / {last}
          <button type="button" disabled={page >= last} onClick={() => setPage(page + 1)} className="rounded-lg border border-gray-300 px-3 py-1.5 font-semibold disabled:opacity-40">Next</button>
        </div>
      )}
    </div>
  );
}
ReportsPanel.propTypes = { marketerId: PropTypes.number, start: PropTypes.string };
