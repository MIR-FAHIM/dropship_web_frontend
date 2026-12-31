import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useLinkParam } from "../../../hooks/useLinkParam";
import PropTypes from "prop-types";
import { BriefcaseBusiness, Check, ExternalLink, Loader2, MessageCircle, MessageSquareText, Pencil, Phone, Play, Search, UserPlus } from "lucide-react";
import { toast } from "sonner";
import {
  useAdminHireActionMutation, useFreelancerHireActionMutation, useGetAdminFreelancersQuery, useGetAdminHireQuery, useGetAdminHiresQuery, useSetAdminHireStatusMutation,
  useVerifyFreelancerMutation,
} from "../../../redux/features/freelance";
import HireThread from "../../../components/freelance/HireThread";
import { useAsk } from "../../../components/freelance/AskDialog";
import { NextLine, NextStep, Tip } from "../../../components/freelance/hireSteps";
import DailyReports from "../../../components/freelance/DailyReports";
import { AdminMoney, PayNow } from "../../../components/freelance/HireMoney";
import JobAssign from "./JobAssign";
import ExpertReview, { PricingBar } from "./ExpertReview";
import ExpertEditor from "./ExpertEditor";
import { Avatar, HIRE_STATUS, Stars, StatusPill, Verified, fmtDateTime, money, skillLabel } from "../../../components/freelance/freelanceData";

/**
 * Admin → Freelance marketplace.
 *  Requests & jobs: hire requests dropshippers send from Hire Experts. The admin talks with both sides and
 *        gives the job to an expert (JobAssign); the dropshipper never sees who the expert is, nor the expert who the dropshipper is.
 *        "Needs you" is the list to work from; the box on top of a job says what to do next (HireProgress on the API).
 *        Older direct jobs (mode "connect") are here too, with quiet-job flags (no update for 3+ days) and cancel.
 *  Experts: partners who want to be listed; verify / unverify them.
 * Money of ad jobs: locked in the dropshipper's wallet, marketers are paid by hand and recorded (HireMoney).
 */
const FILTERS = [["needs_you", "Needs you"], ["others", "Waiting for others"], ["open", "All open"], ["closed", "Closed"]];
const MORE_FILTERS = [["to_assign", "Needs an expert"], ["money", "Money to check or pay"], ["quiet", "No update for 3+ days"], ["requested", "New requests"], ["contacted", "Contacted"], ["active", "In progress"], ["completed", "Completed"], ["cancelled", "Cancelled"], ["declined", "Declined"], ["all", "All"]];
const EMPTY = { needs_you: "Nothing needs you now. New requests and answers show here.", others: "No job is waiting for a dropshipper or an expert." };
const solid = "inline-flex items-center justify-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-sm font-bold text-white hover:bg-teal-700 disabled:opacity-50";
const ghost = "inline-flex items-center justify-center gap-1.5 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50";
const digits = (n) => String(n || "").replace(/\D/g, "").replace(/^88/, "");
const whatsapp = (n, text) => `https://wa.me/88${digits(n)}?text=${encodeURIComponent(text)}`;

function useDebounced(value) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const id = window.setTimeout(() => setV(value.trim()), 400);
    return () => window.clearTimeout(id);
  }, [value]);
  return v;
}

/** A lower service charge set after the lock counts at once (HireMoney::settle on the API). */
const chargeNow = (hire) => Math.min(hire.money.locked_fee, hire.money.need?.fee ?? hire.money.locked_fee);

/** Questions before a job is closed; the same ones for the big button and for "change by hand". */
const completeQuestion = (hire) => ({
  title: "Complete this job?",
  points: hire.money?.status === "locked" ? [
    `${money(hire.money.spent + chargeNow(hire))} is deducted from the dropshipper's wallet: ${money(hire.money.spent)} ad cost and ${money(chargeNow(hire))} service charge.`,
    `${money(hire.money.locked_ads + hire.money.locked_fee - hire.money.spent - chargeNow(hire))} is unlocked.`, "This can not be undone.",
  ] : ["The dropshipper is asked to rate the work.", "The expert is told that the job is completed."],
  yes: "Complete the job",
});
const declineQuestion = {
  title: "Decline this request?", points: ["The request is closed. Use this only when no expert can do it."],
  reason: { label: "Reason (the dropshipper will see it)", required: true, quick: ["এই কাজের জন্য এখন কোনো এক্সপার্ট নেই", "ফোনে যোগাযোগ করা যায়নি"] }, yes: "Decline", danger: true,
};

/** Status of a request that came to the admin, by hand. The dropshipper gets a notification for each change. */
function StatusSelect({ hire, ask, onSave, busy }) {
  const settled = hire.money?.status === "settled";
  const locked = hire.status === "cancelled" || !!hire.rating || settled;
  const change = async (e) => {
    const status = e.target.value;
    const answer = status === "completed" ? await ask(completeQuestion(hire)) : status === "declined" ? await ask(declineQuestion) : {};
    if (answer) onSave(status, answer.reason);
  };
  return (
    <details className="w-full text-sm">
      <summary className="cursor-pointer text-xs font-semibold text-gray-600">Change the status by hand</summary>
      <label className="mt-2 flex flex-wrap items-center gap-2 font-semibold text-gray-800">Status
        <select value={hire.status} onChange={change} disabled={busy || locked} className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm disabled:bg-gray-100">
          {["requested", "contacted", "active", "completed", ...(hire.money?.status === "locked" ? [] : ["declined"]), ...(hire.status === "cancelled" ? ["cancelled"] : [])].map((s) => <option key={s} value={s}>{HIRE_STATUS[s][0]}</option>)}
        </select>
        {busy && <Loader2 className="h-4 w-4 animate-spin text-gray-400" />}
      </label>
      <p className="mt-1 text-xs text-gray-600">{locked ? (settled && hire.status !== "cancelled" ? "The money is settled, so it is closed." : hire.rating ? "Rated by the dropshipper, so it is closed." : "Cancelled, so it is closed.")
        : "The buttons above are enough for most jobs. The dropshipper gets a notification for each change; \"Contacted\" means that you talked with them."}</p>
    </details>
  );
}
StatusSelect.propTypes = { hire: PropTypes.object.isRequired, ask: PropTypes.func.isRequired, onSave: PropTypes.func.isRequired, busy: PropTypes.bool };

function JobPanel({ id, onBack }) {
  const { data, isLoading, isError, error } = useGetAdminHireQuery(id, { pollingInterval: 30000 });
  const [act, { isLoading: acting }] = useAdminHireActionMutation();
  const [saveStatus, { isLoading: saving }] = useSetAdminHireStatusMutation();
  const [actForExpert, { isLoading: actingForExpert }] = useFreelancerHireActionMutation();
  const [ask, question] = useAsk("en");
  const [panel, setPanel] = useState(null); // "experts" | "form"
  const [writeTo, setWriteTo] = useState(null);
  const busy = acting || saving || actingForExpert;
  const hire = data?.data;
  const back = <button type="button" onClick={onBack} className="text-xs font-bold text-teal-700 hover:underline">← All requests and jobs</button>;
  const run = async (action, body, done) => {
    try {
      await act({ id, action, ...body }).unwrap();
      if (done) toast.success(done);
    } catch (err) {
      toast.error(err?.data?.message || "Could not save.");
      throw err;
    }
  };
  const setStatus = async (status, note) => {
    try {
      await saveStatus({ id, status, note: note || undefined }).unwrap();
      toast.success("Saved. The dropshipper was notified.");
    } catch (err) {
      toast.error(err?.data?.message || "Could not save.");
    }
  };
  if (isError && !hire) return <div className="space-y-3">{back}<p className="rounded-xl border border-gray-200 bg-white py-14 text-center text-sm text-gray-600">{error?.data?.message || "Could not load this job."}</p></div>;
  if (isLoading || !hire) return <p className="py-16 text-center"><Loader2 className="mx-auto h-6 w-6 animate-spin text-gray-400" /></p>;

  const m = hire.money;
  const locked = m?.status === "locked";
  const stop = async () => {
    const answer = await ask({
      title: "Stop this job?", points: [`Only the approved ad cost of ${money(m.spent)} is deducted.`, `${money(m.locked_ads + m.locked_fee - m.spent)} is unlocked, with the whole service charge.`, "This can not be undone."],
      reason: { label: "Reason (the dropshipper will see it)", required: true, value: m.stop_reason || "" }, yes: "Stop the job", danger: true,
    });
    if (answer) run("cancel", { reason: answer.reason }, "Job stopped. The dropshipper was notified.").catch(() => {});
  };
  const complete = async () => { if (await ask(completeQuestion(hire))) setStatus("completed"); };
  const notDone = async () => {
    const answer = await ask({ title: "Not finished yet?", points: ["The expert gets your message and goes on with the work.", "The dropshipper does not see it."], reason: { label: "What is missing? The expert will see this", required: true, quick: ["Send the final result", "Add the last ad spend with a screenshot"] }, yes: "Send to the expert" });
    if (answer) run("not-done", { reason: answer.reason }, "Sent to the expert.").catch(() => {});
  };
  const cancelDirect = async () => {
    const answer = await ask({ title: "Cancel this job?", reason: { label: "Reason (both sides will see it)", required: true }, yes: "Cancel the job", danger: true });
    if (answer) run("cancel", { reason: answer.reason }, "Job cancelled.").catch(() => {});
  };

  const acceptForExpert = async () => {
    const name = hire.freelancer?.business_name || hire.freelancer?.name;
    if (!(await ask({ title: `Accept this job for ${name}?`, points: ["Do this when they said yes on the phone, or when your team does the work.", hire.details && "The dropshipper is then asked to agree to the total.", "The expert gets a notification, and the history shows your name."], yes: "Accept the job" }))) return;
    try {
      await actForExpert({ expertId: hire.freelancer.id, id, action: "accept" }).unwrap();
      toast.success("Accepted for the expert.");
    } catch (err) {
      toast.error(err?.data?.message || "Could not save.");
    }
  };

  const key = hire.next?.key;
  const d = hire.dropshipper;
  const f = hire.freelancer;
  const link = `${window.location.origin}/app/my-hires?open=${hire.id}`;
  const greeting = "আসসালামু আলাইকুম, ResellerBrain থেকে বলছি।";
  const say = {
    price: hire.offer?.same_expert ? `${greeting} আপনার কাজের মোট খরচ ${money(hire.offer.estimate?.total)}। দেখে হ্যাঁ বা না বলুন: ${link}` : `${greeting} আপনার কাজের জন্য আরেকজন এক্সপার্ট পাওয়া গেছে, তাঁর দাম আলাদা। দেখে হ্যাঁ বা না বলুন: ${link}`,
    agree_total: `${greeting} আপনার এক্সপার্ট প্রস্তুত। মোট খরচ ${money(m?.need?.total)}। এখানে দেখে সম্মতি দিন, তাহলে কাজ শুরু হবে: ${link}`,
  }[key] || `${greeting} আপনার এক্সপার্ট হায়ার রিকোয়েস্ট নিয়ে কথা বলতে চাই।`;
  const callDropshipper = digits(d?.phone) && <>
    <a href={`tel:${d.phone}`} className={ghost}><Phone className="h-4 w-4 text-teal-600" />Call the dropshipper</a>
    <a href={whatsapp(d.phone, say)} target="_blank" rel="noreferrer" className={ghost}><MessageCircle className="h-4 w-4 text-emerald-600" />WhatsApp</a>
  </>;
  const writeExpert = <button type="button" onClick={() => setWriteTo({ thread: "expert", at: Date.now() })} className={ghost}><MessageSquareText className="h-4 w-4" />Write to the expert</button>;
  const chooseExpert = <button type="button" onClick={() => setPanel("experts")} className={["price", "answer"].includes(key) ? ghost : solid}><UserPlus className="h-4 w-4" />{["price", "answer"].includes(key) ? "Change expert" : "Give to an expert"}</button>;
  const completeButton = <button type="button" disabled={busy} onClick={complete} className={solid}><Check className="h-4 w-4" />Complete the job</button>;
  const expertNumber = f?.whatsapp || f?.phone;
  const noBudget = hire.skill === "ad_marketer" && !hire.details; // sent before the full form, or from the mobile app
  const buttons = {
    assign: <>{!noBudget && chooseExpert}<button type="button" onClick={() => setPanel("form")} className={noBudget ? solid : ghost}><Pencil className="h-4 w-4" />{noBudget ? "Add budget and rate" : "Edit the request"}</button>{noBudget && <button type="button" onClick={() => setPanel("experts")} className={ghost}><UserPlus className="h-4 w-4" />Give to an expert</button>}{callDropshipper}</>,
    expert_declined: chooseExpert,
    price_refused: <>{chooseExpert}{callDropshipper}</>,
    price: <>{callDropshipper}{chooseExpert}</>,
    answer: <><button type="button" disabled={busy} onClick={acceptForExpert} className={solid}><Check className="h-4 w-4" />Accept for the expert</button>{digits(expertNumber) && <a href={whatsapp(expertNumber, hire.whatsapp_text)} target="_blank" rel="noreferrer" className={ghost}><MessageCircle className="h-4 w-4 text-emerald-600" />Send on WhatsApp</a>}{chooseExpert}</>,
    agree_total: <>{callDropshipper}{m?.short_by > 0 && m.can_record_outside && <button type="button" onClick={() => document.getElementById("hire-outside")?.scrollIntoView({ block: "center" })} className={ghost}>They paid outside the website</button>}</>,
    start: <button type="button" disabled={busy} onClick={() => setStatus("active")} className={solid}><Play className="h-4 w-4" />Start the work</button>,
    check_spend: <button type="button" onClick={() => document.getElementById("hire-money")?.scrollIntoView({ block: "start" })} className={solid}>See the ad spend</button>,
    quiet: writeExpert,
    work: (!m || m.spent > 0) && completeButton, // the expert does not have to report the end
    finish: <>{completeButton}<button type="button" disabled={busy} onClick={notDone} className={ghost}>Not finished yet</button></>,
    budget_used: <>{completeButton}{writeExpert}</>,
    stop: <button type="button" disabled={busy || m?.spends?.some((s) => s.status === "pending")} onClick={stop} className="inline-flex items-center justify-center rounded-lg bg-rose-600 px-4 py-2 text-sm font-bold text-white hover:bg-rose-700 disabled:opacity-50">Stop the job</button>,
  }[key];

  return (
    <div className="space-y-3">
      {back}
      {question}
      <NextStep hire={hire} viewer="admin" lang="en">
        {hire.next?.can === false ? <p className="rounded-lg bg-gray-100 px-3 py-2 text-xs font-semibold text-gray-900">An accounts admin does this step. Tell them about job #{hire.id}.</p>
          : ["pay", "collect"].includes(key) ? <PayNow hire={hire} />
            : buttons && <div className="flex flex-wrap gap-2">{buttons}</div>}
      </NextStep>
      {hire.mode === "admin" && <JobAssign hire={hire} panel={panel} setPanel={setPanel} />}
      <DailyReports hire={hire} viewer="admin" />
      <AdminMoney hire={hire} />
      <HireThread hire={hire} viewer="admin" lang="en" canPost posting={busy} writeTo={writeTo} onPost={(b) => run("updates", b, hire.mode === "admin" ? `Sent to the ${b.to}.` : "Note posted. Both sides were notified.")}
        actions={hire.mode === "admin" ? (
          <>
            {locked && key !== "stop" && <button type="button" disabled={busy} onClick={stop} className="rounded-lg border border-rose-200 bg-white px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50">Stop the job</button>}
            <StatusSelect hire={hire} ask={ask} onSave={setStatus} busy={busy} />
          </>
        ) : ["requested", "active"].includes(hire.status) ? (
          <button type="button" disabled={busy} onClick={cancelDirect} className="rounded-lg border border-rose-200 bg-white px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-50">Cancel job</button>
        ) : null} />
    </div>
  );
}
JobPanel.propTypes = { id: PropTypes.number.isRequired, onBack: PropTypes.func.isRequired };

function JobRow({ hire: h, onOpen }) {
  const person = (title, u) => u && <p className="min-w-0"><span className="text-gray-500">{title}: </span><span className="font-semibold text-gray-900">{u.business_name || u.name}</span></p>;
  return (
    <button type="button" onClick={onOpen} className="block w-full space-y-2 rounded-xl border border-gray-200 bg-white p-4 text-left hover:border-teal-400">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-bold text-gray-900">{h.title}</span>
        <span className="flex items-center gap-1.5">{h.is_quiet && <span className="rounded bg-red-600 px-2 py-0.5 text-[11px] font-bold text-white">No update 3+ days</span>}<StatusPill status={h.status} />{h.rating && <span className="text-xs">⭐ {h.rating}/5</span>}</span>
      </div>
      <NextLine hire={h} viewer="admin" />
      <p className="line-clamp-2 text-xs text-gray-700">{h.brief}</p>
      <div className="grid grid-cols-1 gap-x-4 gap-y-1 text-xs sm:grid-cols-2">
        {person("Dropshipper", h.dropshipper)}
        {person(["offered", "accepted"].includes(h.assign_status) || h.mode !== "admin" ? "Expert" : "Asked for", h.freelancer)}
      </div>
      <p className="text-[11px] text-gray-500">#{h.id} · {skillLabel(h.skill)}{h.details && `${h.details.product_name ? ` · 📦 ${h.details.product_name}` : ""} · $${h.details.daily_budget_usd} × ${h.details.days} days${h.details.dollar_rate ? ` at ৳${h.details.dollar_rate}` : ""}`}{h.budget_note && ` · 💵 ${h.budget_note}`} · {fmtDateTime(h.created_at)} · 💬 {h.updates_count}</p>
    </button>
  );
}
JobRow.propTypes = { hire: PropTypes.object.isRequired, onOpen: PropTypes.func.isRequired };

function JobsTab() {
  const [params, setParams] = useSearchParams();
  const known = [...FILTERS, ...MORE_FILTERS].some(([k]) => k === params.get("status"));
  const status = known ? params.get("status") : "needs_you";
  const openId = Number(params.get("open")) || null;
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const query = useDebounced(search);
  const { data, isLoading, isFetching, isError } = useGetAdminHiresQuery({ status, search: query || undefined, page, per_page: 20 }, { pollingInterval: 60000 });
  const rows = data?.data?.hires?.data || [];
  const last = data?.data?.hires?.last_page || 1;
  const c = data?.data?.counts || {};
  // In the address, so a notification, the dashboard and the browser's back button open the right job or list.
  const show = (change) => setParams((p) => {
    const next = new URLSearchParams(p);
    Object.entries(change).forEach(([k, v]) => (v ? next.set(k, String(v)) : next.delete(k)));
    return next;
  });
  const filter = (v) => { show({ status: v }); setPage(1); };
  const more = MORE_FILTERS.some(([k]) => k === status);

  if (openId) return <JobPanel key={openId} id={openId} onBack={() => show({ open: null })} />;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {FILTERS.map(([v, l]) => (
          <button key={v} type="button" aria-pressed={status === v} onClick={() => filter(v)}
            className={`rounded-lg border px-3 py-2 text-xs font-semibold ${status === v ? "border-teal-600 bg-teal-600 text-white" : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"}`}>
            {l}{["needs_you", "open"].includes(v) && c[v] ? ` (${c[v]})` : ""}
          </button>
        ))}
        <select value={more ? status : ""} onChange={(e) => e.target.value && filter(e.target.value)} aria-label="More filters" className={`rounded-lg border px-2 py-2 text-xs font-semibold ${more ? "border-teal-600 text-teal-800" : "border-gray-200 text-gray-700"} bg-white`}>
          <option value="">More…</option>
          {MORE_FILTERS.map(([v, l]) => <option key={v} value={v}>{l}{c[v] ? ` (${c[v]})` : ""}</option>)}
        </select>
        <div className="relative w-full sm:ml-auto sm:w-64">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input type="search" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Service, dropshipper or expert" className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-3 text-sm" />
        </div>
      </div>
      {isLoading ? <p className="py-12 text-center"><Loader2 className="mx-auto h-6 w-6 animate-spin text-gray-400" /></p>
        : isError ? <p className="py-12 text-center text-sm text-red-600">Could not load requests.</p>
          : rows.length === 0 ? <p className="rounded-xl border border-gray-200 bg-white px-4 py-12 text-center text-sm text-gray-600">{query ? "Nothing found." : EMPTY[status] || "Nothing here."}</p> : (
            <div className={`space-y-2.5 ${isFetching ? "opacity-70" : ""}`}>{rows.map((h) => <JobRow key={h.id} hire={h} onOpen={() => show({ open: h.id })} />)}</div>
          )}
      {last > 1 && (
        <div className="flex items-center justify-end gap-2 text-xs">
          <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)} className="rounded-lg border bg-white px-3 py-1.5 disabled:opacity-40">Previous</button>
          <span>Page {page} / {last}</span>
          <button type="button" disabled={page >= last} onClick={() => setPage(page + 1)} className="rounded-lg border bg-white px-3 py-1.5 disabled:opacity-40">Next</button>
        </div>
      )}
      <p className="text-xs text-gray-600">In progress {c.active ?? 0} · Completed {c.completed ?? 0} · Average rating {c.avg_rating ? `${c.avg_rating}★` : "—"}</p>
    </div>
  );
}

/** The whole way of a job, for a new team member. */
const GUIDE = [
  ["Request", "The dropshipper sends it to us, not to the expert. Call them and check what they need."],
  ["Expert", "Give the job to an expert. Another expert with another price: the dropshipper answers first."],
  ["Money", "Ad jobs only: the dropshipper agrees to the total and it is locked in the wallet."],
  ["Work", "Press \"Start the work\". Check each ad spend and pass messages on between the two sides."],
  ["Finish", "The expert says it is done, you complete the job, then pay the marketer and record it."],
];

function FreelancersTab() {
  const [status, setStatus] = useState("waiting");
  const [openId, setOpenId] = useState(null);
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState("");
  const query = useDebounced(search);
  useLinkParam("expert", (id) => setOpenId(Number(id))); // from a notification
  const { data, isLoading, isFetching, isError } = useGetAdminFreelancersQuery({ status, search: query || undefined });
  const [verify, { isLoading: saving }] = useVerifyFreelancerMutation();
  const rows = data?.data?.freelancers?.data || [];
  const [ask, question] = useAsk("en");

  const toggle = async (f) => {
    if (f.verified && !(await ask({ title: `Remove ${f.business_name || f.name} from the marketplace?`, points: ["Dropshippers no longer see this expert or the services.", "Jobs that already run go on."], yes: "Remove", danger: true }))) return;
    try {
      await verify({ id: f.id, verified: !f.verified }).unwrap();
      toast.success(f.verified ? "Verification removed." : "Verified — now visible to dropshippers.");
    } catch (err) {
      toast.error(err?.data?.message || "Could not save.");
    }
  };

  return (
    <div className="space-y-4">
      {question}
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
      <Tip>Press &quot;Review&quot; first: check the screenshots, the level and the price, then verify. An expert without a price can not get ad jobs with a locked budget.</Tip>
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
      {openId && <ExpertReview id={openId} onClose={() => setOpenId(null)} onEdit={(e) => { setOpenId(null); setEditing(e); }} />}
      {editing && <ExpertEditor expert={editing} onClose={() => { setOpenId(editing.id); setEditing(null); }} />}
    </div>
  );
}

export default function AdminFreelance() {
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") === "freelancers" ? "freelancers" : "jobs";
  const setTab = (v) => setParams(v === "jobs" ? {} : { tab: v });
  return (
    <div className="space-y-5 p-4 sm:p-6">
      <div>
        <h1 className="flex items-center gap-2 text-xl font-bold text-gray-900"><BriefcaseBusiness className="h-5 w-5 text-teal-600" /> Freelance marketplace</h1>
        {!params.get("open") && <><p className="mt-1 text-xs text-gray-600">Dropshippers see the work of verified experts, but not how to reach them, and send you a hire request. Start with &quot;Needs you&quot;: each job says what to do next.</p>
        <details className="mt-2 text-xs text-gray-700">
          <summary className="cursor-pointer font-semibold text-teal-700">How a job goes, step by step</summary>
          <ol className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">{GUIDE.map(([title, text], i) => <li key={title} className="rounded-lg border border-gray-200 bg-white p-3"><b className="block text-gray-900">{i + 1}. {title}</b>{text}</li>)}</ol>
        </details></>}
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
