import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import PropTypes from "prop-types";
import { BriefcaseBusiness, ExternalLink, Loader2, Search } from "lucide-react";
import { toast } from "sonner";
import {
  useAdminHireActionMutation, useGetAdminFreelancersQuery, useGetAdminHireQuery, useGetAdminHiresQuery, useSetAdminHireStatusMutation,
  useVerifyFreelancerMutation,
} from "../../../redux/features/freelance";
import HireThread from "../../../components/freelance/HireThread";
import { AdminMoney } from "../../../components/freelance/HireMoney";
import JobAssign from "./JobAssign";
import ExpertReview, { PricingBar } from "./ExpertReview";
import { Avatar, HIRE_STATUS, Stars, StatusPill, Verified, fmtDateTime, money, skillLabel } from "../../../components/freelance/freelanceData";

/**
 * Admin → Freelance marketplace.
 *  Requests & jobs: hire requests dropshippers send from Hire Experts. The admin talks with both sides and
 *        gives the job to an expert (JobAssign); the dropshipper never sees who the expert is, nor the expert who the dropshipper is.
 *        Older direct jobs (mode "connect") are here too, with quiet-job flags (no update for 3+ days) and cancel.
 *  Experts: partners who want to be listed; verify / unverify them.
 * Money of ad jobs: locked in the dropshipper's wallet, marketers are paid by hand and recorded (HireMoney).
 */
const HIRE_FILTERS = [["open", "Open"], ["requested", "New requests"], ["to_assign", "Needs an expert"], ["contacted", "Contacted"], ["active", "In progress"], ["money", "Money to check"], ["quiet", "No update 3+ days"], ["completed", "Completed"], ["cancelled", "Cancelled"], ["declined", "Declined"], ["all", "All"]];

const ASSIGN = { price: ["Waiting for the price answer", "bg-indigo-100 text-indigo-800"], price_refused: ["Price refused", "bg-rose-100 text-rose-800"], offered: ["Waiting for the expert", "bg-sky-100 text-sky-800"], accepted: ["Accepted", "bg-emerald-100 text-emerald-800"], declined: ["Expert declined", "bg-rose-100 text-rose-800"] };

function useDebounced(value) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const id = window.setTimeout(() => setV(value.trim()), 400);
    return () => window.clearTimeout(id);
  }, [value]);
  return v;
}

/** Status of a request that came to the admin. The dropshipper gets a notification for each change. */
function StatusSelect({ hire }) {
  const [save, { isLoading }] = useSetAdminHireStatusMutation();
  const settled = hire.money?.status === "settled";
  const locked = hire.status === "cancelled" || !!hire.rating || settled;
  const change = async (e) => {
    const status = e.target.value;
    let note;
    if (status === "completed" && hire.money?.status === "locked" && !window.confirm(`Complete the job? ${money(hire.money.spent + hire.money.locked_fee)} will be deducted from the dropshipper's wallet: ${money(hire.money.spent)} ad cost and ${money(hire.money.locked_fee)} service charge. This can not be undone.`)) return;
    if (status === "declined") {
      note = window.prompt("Reason (the dropshipper will see it):");
      if (note === null) return;
    }
    try {
      await save({ id: hire.id, status, note: note?.trim() || undefined }).unwrap();
      toast.success("Status saved. The dropshipper was notified.");
    } catch (err) {
      toast.error(err?.data?.message || "Could not save.");
    }
  };
  return (
    <label className="flex flex-wrap items-center gap-2 text-sm font-semibold text-gray-800">Status
      <select value={hire.status} onChange={change} disabled={isLoading || locked} className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm disabled:bg-gray-100">
        {["requested", "contacted", "active", "completed", ...(hire.money?.status === "locked" ? [] : ["declined"]), ...(hire.status === "cancelled" ? ["cancelled"] : [])].map((s) => <option key={s} value={s}>{HIRE_STATUS[s][0]}</option>)}
      </select>
      {isLoading && <Loader2 className="h-4 w-4 animate-spin text-gray-400" />}
      {locked && <span className="text-xs font-normal text-gray-500">{settled && hire.status !== "cancelled" ? "The money is settled, so it is closed." : hire.rating ? "Rated by the dropshipper, so it is closed." : "Cancelled, so it is closed."}</span>}
    </label>
  );
}
StatusSelect.propTypes = { hire: PropTypes.object.isRequired };

function JobPanel({ id, onBack }) {
  const { data, isLoading } = useGetAdminHireQuery(id, { pollingInterval: 30000 });
  const [act, { isLoading: busy }] = useAdminHireActionMutation();
  const hire = data?.data;
  const run = async (action, body, done) => {
    try {
      await act({ id, action, ...body }).unwrap();
      if (done) toast.success(done);
    } catch (err) {
      toast.error(err?.data?.message || "Could not save.");
      throw err;
    }
  };
  if (isLoading || !hire) return <p className="py-16 text-center"><Loader2 className="mx-auto h-6 w-6 animate-spin text-gray-400" /></p>;
  const stop = () => {
    const m = hire.money;
    const reason = window.prompt(`Stop this job? Only the approved ad cost of ${money(m.spent)} will be deducted; ${money(m.locked_ads + m.locked_fee - m.spent)} will be unlocked, with the whole service charge. This can not be undone.\n\nReason (the dropshipper will see it):`, m.stop_reason || "");
    if (reason?.trim()) run("cancel", { reason: reason.trim() }, "Job stopped. The dropshipper was notified.").catch(() => {});
  };
  return (
    <div className="space-y-3">
      <button type="button" onClick={onBack} className="text-xs font-bold text-teal-700 hover:underline">← All requests and jobs</button>
      {hire.mode === "admin" && <JobAssign hire={hire} />}
      <AdminMoney hire={hire} />
      <HireThread hire={hire} viewer="admin" lang="en" canPost posting={busy} onPost={(b) => run("updates", b, hire.mode === "admin" ? `Sent to the ${b.to}.` : "Note posted. Both sides were notified.")}
        actions={hire.mode === "admin" ? <><StatusSelect hire={hire} />{hire.money?.status === "locked" && <button type="button" disabled={busy} onClick={stop} className="rounded-lg border border-rose-200 bg-white px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50">Stop the job</button>}</> : (hire.status === "requested" || hire.status === "active") ? (
          <button type="button" disabled={busy}
            onClick={() => { const r = window.prompt("Reason for cancelling (both sides will see it):"); if (r?.trim()) run("cancel", { reason: r }, "Job cancelled.").catch(() => {}); }}
            className="rounded-lg border border-rose-200 bg-white px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-50">Cancel job</button>
        ) : null} />
    </div>
  );
}
JobPanel.propTypes = { id: PropTypes.number.isRequired, onBack: PropTypes.func.isRequired };

function JobsTab() {
  const [status, setStatus] = useState("open");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [openId, setOpenId] = useState(null);
  const query = useDebounced(search);
  const { data, isLoading, isFetching, isError } = useGetAdminHiresQuery({ status, search: query || undefined, page, per_page: 20 }, { pollingInterval: 60000 });
  const rows = data?.data?.hires?.data || [];
  const last = data?.data?.hires?.last_page || 1;
  const c = data?.data?.counts || {};

  if (openId) return <JobPanel id={openId} onBack={() => setOpenId(null)} />;
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {[["New requests", c.requested, "text-amber-700"], ["Contacted", c.contacted, "text-indigo-700"], ["In progress", c.active, "text-sky-700"], ["Completed", c.completed, "text-emerald-700"], ["Avg rating", c.avg_rating ? `${c.avg_rating}★` : "—", "text-gray-900"]].map(([l, v, cls]) => (
          <div key={l} className="rounded-xl border border-gray-200 bg-white p-3">
            <p className="text-xs text-gray-600">{l}</p>
            <p className={`mt-0.5 text-xl font-extrabold tabular-nums ${cls}`}>{v ?? 0}</p>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {HIRE_FILTERS.map(([v, l]) => (
          <button key={v} type="button" onClick={() => { setStatus(v); setPage(1); }}
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${status === v ? "border-teal-600 bg-teal-600 text-white" : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"}`}>
            {l}{["quiet", "to_assign", "money"].includes(v) && c[v] ? ` (${c[v]})` : ""}
          </button>
        ))}
        <div className="relative ml-auto w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input type="search" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Service, dropshipper or expert" className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-3 text-sm" />
        </div>
      </div>
      <div className={`overflow-x-auto rounded-xl border border-gray-200 bg-white ${isFetching ? "opacity-70" : ""}`}>
        {isLoading ? <p className="py-12 text-center"><Loader2 className="mx-auto h-6 w-6 animate-spin text-gray-400" /></p>
          : isError ? <p className="py-12 text-center text-sm text-red-600">Could not load requests.</p>
            : rows.length === 0 ? <p className="py-12 text-center text-sm text-gray-500">Nothing here.</p> : (
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead className="bg-gray-50 text-[11px] uppercase tracking-wide text-gray-500">
                  <tr><th className="px-4 py-2">Request</th><th className="px-4 py-2">Dropshipper</th><th className="px-4 py-2">Expert</th><th className="px-4 py-2">Status</th><th className="px-4 py-2">Last update</th><th className="px-4 py-2" /></tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {rows.map((h) => (
                    <tr key={h.id} className={h.is_quiet ? "bg-red-50/60" : ""}>
                      <td className="px-4 py-2.5"><span className="font-semibold text-gray-900">{h.title}</span><span className="block text-[11px] text-gray-500">{skillLabel(h.skill)} · #{h.id} · {fmtDateTime(h.created_at)}</span><span className="mt-0.5 line-clamp-2 max-w-xs text-xs text-gray-700">{h.brief}</span>{h.details && <span className="block text-[11px] text-gray-500">📦 {h.details.product_name} · ${h.details.daily_budget_usd} × {h.details.days} days</span>}{(h.budget_note || h.preferred_time) && <span className="block text-[11px] text-gray-500">{[h.budget_note && `💵 ${h.budget_note}`, h.preferred_time && `🕒 ${h.preferred_time}`].filter(Boolean).join(" · ")}</span>}</td>
                      <td className="px-4 py-2.5 text-xs">{h.dropshipper?.business_name || h.dropshipper?.name}<span className="block text-gray-500">{h.dropshipper?.phone}</span></td>
                      <td className="px-4 py-2.5 text-xs">{h.freelancer?.business_name || h.freelancer?.name}<span className="block text-gray-500">{h.freelancer?.phone}</span>{ASSIGN[h.assign_status] && ["requested", "contacted", "active"].includes(h.status) && <span className={`mt-0.5 inline-block rounded px-1.5 py-0.5 text-[10px] font-bold ${ASSIGN[h.assign_status][1]}`}>{ASSIGN[h.assign_status][0]}</span>}</td>
                      <td className="px-4 py-2.5"><StatusPill status={h.status} />{h.stop_requested_at && h.money_status === "locked" && <span className="mt-1 block text-[11px] font-bold text-red-700">Wants to stop</span>}{h.is_quiet && <span className="mt-1 block text-[11px] font-bold text-red-700">No update 3+ days</span>}{h.rating && <span className="mt-1 block text-[11px]">⭐ {h.rating}/5</span>}</td>
                      <td className="px-4 py-2.5 text-xs text-gray-600">{fmtDateTime(h.last_update_at)}<span className="block text-gray-400">💬 {h.updates_count}</span></td>
                      <td className="px-4 py-2.5 text-right"><button type="button" onClick={() => setOpenId(h.id)} className="rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-teal-700">Open</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
      </div>
      {last > 1 && (
        <div className="flex items-center justify-end gap-2 text-xs">
          <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)} className="rounded-lg border bg-white px-3 py-1.5 disabled:opacity-40">Previous</button>
          <span>Page {page} / {last}</span>
          <button type="button" disabled={page >= last} onClick={() => setPage(page + 1)} className="rounded-lg border bg-white px-3 py-1.5 disabled:opacity-40">Next</button>
        </div>
      )}
    </div>
  );
}

function FreelancersTab() {
  const [status, setStatus] = useState("waiting");
  const [openId, setOpenId] = useState(null);
  const [search, setSearch] = useState("");
  const query = useDebounced(search);
  const { data, isLoading, isFetching, isError } = useGetAdminFreelancersQuery({ status, search: query || undefined });
  const [verify, { isLoading: saving }] = useVerifyFreelancerMutation();
  const rows = data?.data?.freelancers?.data || [];

  const toggle = async (f) => {
    if (f.verified && !window.confirm(`Remove ${f.business_name || f.name} from the marketplace?`)) return;
    try {
      await verify({ id: f.id, verified: !f.verified }).unwrap();
      toast.success(f.verified ? "Verification removed." : "Verified — now visible to dropshippers.");
    } catch (err) {
      toast.error(err?.data?.message || "Could not save.");
    }
  };

  return (
    <div className="space-y-4">
      <PricingBar />
      <div className="flex flex-wrap items-center gap-2">
        {[["waiting", `Waiting for verification${data?.data?.waiting ? ` (${data.data.waiting})` : ""}`], ["pictures", `Pictures to check${data?.data?.pictures_waiting ? ` (${data.data.pictures_waiting})` : ""}`], ["verified", "Verified"], ["all", "All"]].map(([v, l]) => (
          <button key={v} type="button" onClick={() => setStatus(v)} className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${status === v ? "border-teal-600 bg-teal-600 text-white" : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"}`}>{l}</button>
        ))}
        <div className="relative ml-auto w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Name or phone" className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-3 text-sm" />
        </div>
      </div>
      <p className="text-xs text-gray-500">Partners appear here after they fill their freelance listing in the Partner Portal. Check their profile, portfolio and past results before verifying. Dropshippers see only verified experts: their services, and an ad expert&apos;s first name, checked screenshots and price. Never the business name, links or contact.</p>
      {isLoading ? <p className="py-12 text-center"><Loader2 className="mx-auto h-6 w-6 animate-spin text-gray-400" /></p>
        : isError ? <p className="py-12 text-center text-sm text-red-600">Could not load experts.</p>
          : rows.length === 0 ? <p className="rounded-xl border border-gray-200 bg-white py-12 text-center text-sm text-gray-500">No experts here.</p> : (
            <div className={`grid grid-cols-1 gap-3 lg:grid-cols-2 ${isFetching ? "opacity-70" : ""}`}>
              {rows.map((f) => (
                <article key={f.id} className="rounded-xl border border-gray-200 bg-white p-4">
                  <div className="flex items-start gap-3">
                    <Avatar src={f.avatar} name={f.business_name || f.name} />
                    <div className="min-w-0 flex-1">
                      <h2 className="flex flex-wrap items-center gap-1.5 text-sm font-bold text-gray-900">{f.business_name || f.name}{f.verified && <Verified />}
                        {!f.freelance_listed && <span className="rounded bg-gray-100 px-1.5 py-0.5 text-[10px] text-gray-600">Hidden by partner</span>}
                        {f.banned ? <span className="rounded bg-rose-100 px-1.5 py-0.5 text-[10px] text-rose-700">Account inactive</span> : null}
                      </h2>
                      <p className="text-xs text-gray-600">{f.headline}</p>
                      <p className="mt-1 flex flex-wrap items-center gap-3 text-[11px] text-gray-600"><Stars value={f.stats?.avg_rating} count={f.stats?.reviews} /><span>✅ {f.stats?.completed} done · {f.stats?.active} active</span>{f.level && <span>Level: {f.level}</span>}</p>
                    </div>
                    <button type="button" onClick={() => setOpenId(f.id)} className="shrink-0 rounded-lg border border-teal-600 bg-white px-3 py-1.5 text-xs font-bold text-teal-700 hover:bg-teal-50">
                      Review{f.pictures_waiting > 0 && ` (${f.pictures_waiting})`}
                    </button>
                    <button type="button" disabled={saving} onClick={() => toggle(f)}
                      className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-bold ${f.verified ? "border border-gray-300 bg-white text-gray-700 hover:bg-gray-50" : "bg-teal-600 text-white hover:bg-teal-700"}`}>
                      {f.verified ? "Unverify" : "Verify"}
                    </button>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1">{(f.skills || []).map((k) => <span key={k} className="rounded bg-gray-100 px-1.5 py-0.5 text-[11px] text-gray-700">{skillLabel(k)}</span>)}</div>
                  <p className="mt-2 line-clamp-3 text-xs text-gray-700">{f.bio}</p>
                  <div className="mt-2 flex flex-wrap gap-3 text-[11px]">
                    {f.portfolio_url && <a href={f.portfolio_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-teal-700 hover:underline"><ExternalLink className="h-3 w-3" />Portfolio</a>}
                    {f.facebook_page && <a href={f.facebook_page} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-teal-700 hover:underline"><ExternalLink className="h-3 w-3" />Facebook</a>}
                    {(f.ad_spend_usd > 0 || f.campaigns_run > 0) && <span className="text-gray-600">Ad spend ${Number(f.ad_spend_usd || 0).toLocaleString()} · {f.campaigns_run} campaigns</span>}
                  </div>
                </article>
              ))}
            </div>
          )}
      {openId && <ExpertReview id={openId} onClose={() => setOpenId(null)} />}
    </div>
  );
}

export default function AdminFreelance() {
  const [params] = useSearchParams();
  const [tab, setTab] = useState(params.get("tab") === "freelancers" ? "freelancers" : "jobs");
  return (
    <div className="space-y-5 p-4 sm:p-6">
      <div>
        <h1 className="flex items-center gap-2 text-xl font-bold text-gray-900"><BriefcaseBusiness className="h-5 w-5 text-teal-600" /> Freelance marketplace</h1>
        <p className="mt-1 text-xs text-gray-600">Dropshippers see the work of verified experts, but not how to reach them, and send you a hire request. Give the job to an expert, pass messages on and change the status here.</p>
      </div>
      <div role="tablist" className="flex gap-1 border-b border-gray-200">
        {[["jobs", "Requests & jobs"], ["freelancers", "Experts"]].map(([v, l]) => (
          <button key={v} type="button" role="tab" aria-selected={tab === v} onClick={() => setTab(v)}
            className={`-mb-px border-b-2 px-4 py-2 text-sm font-semibold ${tab === v ? "border-teal-600 text-teal-700" : "border-transparent text-gray-600 hover:text-gray-900"}`}>{l}</button>
        ))}
      </div>
      {tab === "jobs" ? <JobsTab /> : <FreelancersTab />}
    </div>
  );
}
