/* eslint-disable react/prop-types */
import { useState } from "react";
import { useAsk } from "../../../components/freelance/AskDialog";
import { Tip } from "../../../components/freelance/hireSteps";
import { Copy, Loader2, MessageCircle, Pencil, UserPlus, X } from "lucide-react";
import { toast } from "sonner";
import { useAssignHireMutation, useGetHireExpertsQuery, useSaveHireFormMutation, useSearchAdminHireProductsQuery } from "../../../redux/features/freelance";
import { CAMPAIGNS, EXPERIENCE, HireFields, VIDEOS, blankDetails, missingDetails } from "../../../components/freelance/hireForm";
import { LevelBadge, PLATFORMS, pick } from "../../../components/freelance/adExpert";
import { Stars, fmtDateTime, money } from "../../../components/freelance/freelanceData";
import { NICHES, labelOf } from "../../marketer_panel/partnerOptions";

/** Admin → one hire request: who has the job, give it to an expert, edit the form (budget, days, dollar rate), forward to WhatsApp, history. */
const box = "rounded-xl border border-gray-200 bg-white p-4";
const ghost = "inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs font-bold text-gray-700 hover:bg-gray-50 disabled:opacity-50";
const solid = "inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-3 py-2 text-xs font-bold text-white hover:bg-teal-700 disabled:opacity-50";
const fail = (x) => toast.error(x?.data?.message || "Could not save.");
const isOpen = (h) => ["requested", "contacted", "active"].includes(h.status);

function Shell({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-[800] !mt-0 flex justify-end bg-black/40" role="dialog" aria-modal="true" aria-label={title} onClick={onClose}>
      <div className="h-full w-full max-w-2xl overflow-y-auto bg-gray-50 p-4 shadow-xl sm:p-5" onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex items-center justify-between"><h2 className="text-base font-bold text-gray-900">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-200"><X className="h-5 w-5" /></button></div>
        {children}
      </div>
    </div>
  );
}

function ExpertPicker({ hire, onClose }) {
  const { data, isLoading, isError } = useGetHireExpertsQuery(hire.id, { refetchOnMountOrArgChange: true });
  const [assign, { isLoading: busy }] = useAssignHireMutation();
  const rows = data?.data?.experts || [];
  const [ask, question] = useAsk("en");
  const give = async (e) => {
    const answer = await ask(e.needs_agreement
      ? { title: `Send the price of ${e.name} to the dropshipper?`, points: [e.notice, "The dropshipper has not agreed to this price yet, so they answer first.", "After a yes, the job goes to the expert by itself."], yes: "Send the price" }
      : { title: `Give this job to ${e.name}?`, points: [e.notice, "The expert sees the work and their own price, not who the dropshipper is.", "They accept or decline, and you get a notification."], yes: "Give the job" });
    if (!answer) return;
    try {
      const res = await assign({ id: hire.id, expert_id: e.id }).unwrap();
      toast.success(res.message);
      onClose();
    } catch (x) { fail(x); }
  };
  return (
    <Shell title="Give the job to an expert" onClose={onClose}>
      {question}
      <Tip className="mb-3">Look at the rating and at how many jobs are active now. An expert at the same price can start sooner: the dropshipper is not asked again.</Tip>
      {isLoading ? <p className="py-16 text-center"><Loader2 className="mx-auto h-6 w-6 animate-spin text-gray-400" /></p>
        : isError ? <p className="py-16 text-center text-sm text-red-600">Could not load the experts.</p>
          : rows.length === 0 ? <p className={`${box} text-center text-sm text-gray-600`}>No verified, active expert can do this job. Verify one under Experts.</p> : (
            <ul className="space-y-3">{rows.map((e) => (
              <li key={e.id} className={box}>
                <div className="flex flex-wrap items-start gap-3">
                  <div className="min-w-0 flex-1 text-xs text-gray-700">
                    <p className="flex flex-wrap items-center gap-1.5 text-sm font-bold text-gray-900">{e.name}{e.display_name && <span className="font-normal text-gray-500">({e.display_name})</span>}<LevelBadge level={e.level} lang="en" />
                      {e.asked && <span className="rounded bg-indigo-100 px-1.5 py-0.5 text-[10px] font-bold text-indigo-800">Dropshipper asked for this expert</span>}</p>
                    <p className="mt-1 flex items-center gap-3"><Stars value={e.stats?.avg_rating} count={e.stats?.reviews} /><span>{e.stats?.completed} done · {e.stats?.active} active</span></p>
                    {e.estimate && <p className="mt-1">Dropshipper pays <b>{money(e.estimate.total)}</b> · expert gets <b>{money(e.expert_estimate.total)}</b> ({money(e.expert_estimate.ad_cost)} for ads + {money(e.expert_estimate.fee)})</p>}
                    {e.needs_agreement && !e.problem && <p className="mt-1 font-semibold text-indigo-700">The dropshipper must agree to this price first.</p>}
                    {e.notice && !e.problem && <p className="mt-1 font-semibold text-amber-800">{e.notice}</p>}
                    {e.problem && <p className="mt-1 font-semibold text-rose-700">{e.problem}</p>}
                  </div>
                  <button type="button" disabled={busy || e.has_job || !!e.problem} onClick={() => give(e)} className={solid}>{e.has_job ? "Has the job" : e.needs_agreement ? "Send price" : "Give job"}</button>
                </div>
              </li>
            ))}</ul>
          )}
    </Shell>
  );
}

function FormEditor({ hire, onClose }) {
  const [text, setText] = useState({ brief: hire.brief, budget_note: hire.budget_note || "", preferred_time: hire.preferred_time || "" });
  const isAd = hire.skill === "ad_marketer";
  const [details, setDetails] = useState(hire.details || (isAd ? blankDetails : null));
  const [product, setProduct] = useState(hire.product?.id ? { ...hire.product, has_video: hire.product.videos?.length > 0 } : null);
  const [errors, setErrors] = useState({});
  const [save, { isLoading }] = useSaveHireFormMutation();
  const set = (k) => (e) => setText((s) => ({ ...s, [k]: e.target.value }));
  const field = "mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm";
  const price = hire.assign_status === "price" ? hire.offer?.quote : hire.job_price;
  const normal = price?.list_dollar_rate ?? price?.dollar_rate;
  const fee = price?.list_fee || price; // the normal charge, without the one set for this job
  const own = fee && { dollar_rate: price.base_dollar_rate, fee: fee.base_fee, slabs: (fee.slabs || []).map((s) => ({ ...s, fee: s.base_fee })) };
  const locked = hire.money?.status === "locked";
  const fields = (part) => <HireFields part={part} value={details} onChange={setDetails} product={product} onProduct={setProduct} errors={errors} lang="en" useProducts={useSearchAdminHireProductsQuery} sourcing={null}
    expert={{ platforms: Object.keys(PLATFORMS), price: price && { ...price, fee: fee.fee, slabs: fee.slabs, dollar_rate: normal } }} admin={{ normal, base: price?.base_dollar_rate, own }} />;
  const heading = (text) => <h3 className="border-t border-gray-100 pt-3 text-sm font-bold text-gray-900">{text}</h3>;
  const submit = async (e) => {
    e.preventDefault();
    try {
      await save({ id: hire.id, ...text, details: details || undefined }).unwrap();
      toast.success("Saved. The dropshipper was notified if something changed.");
      onClose();
    } catch (x) {
      const found = Object.fromEntries(Object.entries(x?.data?.errors || {}).map(([k, v]) => [k, v[0]]));
      setErrors(found);
      toast.error(Object.values(found)[0] || x?.data?.message || "Could not save.");
    }
  };
  return (
    <Shell title="Edit the request" onClose={onClose}>
      <form onSubmit={submit} noValidate className={`${box} space-y-3`}>
        <label className="block text-xs font-semibold text-gray-700">What the dropshipper wants *<textarea rows={4} maxLength={3000} value={text.brief} onChange={set("brief")} className={field} />{errors.brief && <span className="mt-1 block text-[11px] text-rose-600">{errors.brief}</span>}</label>
        {locked && <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-gray-900">{money(hire.money.locked_ads + hire.money.locked_fee)} is locked now. A new budget, rate or higher charge counts only after the dropshipper says yes to the new total. With a new rate, the marketer can not add ad spend until then.</p>}
        {details ? <>{heading("Budget, rate and service charge")}{fields(2)}{heading("Page and campaign")}{fields(0)}{heading("Product and video")}{fields(1)}</>
          : <label className="block text-xs font-semibold text-gray-700">Budget<input value={text.budget_note} maxLength={160} onChange={set("budget_note")} className={field} /></label>}
        <label className="block text-xs font-semibold text-gray-700">Good time to talk<input value={text.preferred_time} maxLength={120} onChange={set("preferred_time")} className={field} /></label>
        <button type="submit" disabled={isLoading} className={solid}>{isLoading && <Loader2 className="h-4 w-4 animate-spin" />}Save</button>
      </form>
    </Shell>
  );
}

const ACTIONS = { report_added: "Added daily ad results", spend_added: "Added ad spend", work_done: "Finished the work", not_done: "Sent it back, not finished yet", edited: "Edited the request", assigned: "Gave the job to", unassigned: "Took the job back", price_sent: "Sent the dropshipper the price of", price_agreed: "Agreed to the price", price_refused: "Refused the price", accepted: "Accepted the job", declined: "Declined the job",
  money_locked: "Agreed to the total; money locked", money_settled: "Closed the money", stop_requested: "Asked to stop the job", spend_approved: "Approved ad spend", spend_rejected: "Did not accept ad spend", outside_payment: "Recorded a payment from the dropshipper outside the website", outside_payment_void: "Removed a payment from the dropshipper", payment: "Recorded a payment to the marketer", payment_back: "Recorded money given back", payment_void: "Removed a payment" };
const amounts = (d) => [d?.usd != null && `$${d.usd}`, d?.amount != null && money(d.amount), d?.ads != null && `ads ${money(d.ads)}`, d?.fee != null && `service charge ${money(d.fee)}`, d?.unlocked != null && `unlocked ${money(d.unlocked)}`].filter(Boolean).join(", ");
const FIELDS = { brief: "Text", budget_note: "Budget note", preferred_time: "Time to talk", platform: "Platform", campaign: "Campaign", page_link: "Page link", website_url: "Website", category: "Category", product_name: "Product", video: "Video", video_link: "Video link", daily_budget_usd: "Daily budget $", days: "Days", dollar_rate: "Rate per dollar ৳", service_charge: "Service charge ৳", service_charge_percent: "Service charge %", experience: "Experience", experience_note: "Experience note" };
const MAPS = { platform: PLATFORMS, campaign: CAMPAIGNS, video: VIDEOS, experience: EXPERIENCE };
const show = (k, v) => (v == null || v === "" ? "—" : k === "category" ? labelOf(NICHES, v) : MAPS[k] ? pick(MAPS[k], v, "en") : String(v));

function History({ rows }) {
  if (!rows?.length) return null;
  return (
    <details className={box}>
      <summary className="cursor-pointer text-sm font-bold text-gray-900">History ({rows.length})</summary>
      <ol className="mt-3 space-y-2.5 text-xs text-gray-700">{rows.map((r) => (
        <li key={r.id} className="border-t border-gray-100 pt-2">
          <p><b className="text-gray-900">{r.by || "—"}</b>: {ACTIONS[r.action] || r.action} {r.data?.expert || ""}{r.data?.for_expert && "for the expert"}{r.action !== "edited" && amounts(r.data) && ` (${amounts(r.data)})`}{r.data?.reason && ` — ${r.data.reason}`} <span className="text-gray-400">· {fmtDateTime(r.created_at)}</span></p>
          {r.action === "edited" && <ul className="mt-1 space-y-0.5 pl-3">{Object.entries(r.data || {}).filter(([k]) => FIELDS[k]).map(([k, [a, b]]) => <li key={k} className="break-words"><b>{FIELDS[k]}:</b> <span className="text-gray-500 line-through">{show(k, a)}</span> → {show(k, b)}</li>)}</ul>}
        </li>
      ))}</ol>
    </details>
  );
}

/** panel ("experts" or "form") lives in the page, so the "your turn" box can open it too. */
export default function JobAssign({ hire, panel, setPanel }) {
  const [ask, question] = useAsk("en");
  const [assign, { isLoading }] = useAssignHireMutation();
  const f = hire.freelancer;
  const expert = f?.business_name || f?.name;
  const state = {
    price: ["bg-indigo-50 border-indigo-200", `Waiting for the dropshipper to agree to the price of ${hire.offer?.expert}${hire.offer?.estimate ? ` (${money(hire.offer.estimate.total)} in total)` : ""}.`],
    price_refused: ["bg-rose-50 border-rose-200", "The dropshipper refused the price. Choose another expert or talk with the dropshipper."],
    offered: ["bg-sky-50 border-sky-200", `Sent to ${expert}. Waiting for the answer.`],
    accepted: ["bg-emerald-50 border-emerald-200", `${expert} accepted the job.`],
    declined: ["bg-rose-50 border-rose-200", `${expert} declined: ${hire.assign_note || "—"}`],
  }[hire.assign_status] || ["bg-amber-50 border-amber-200", `No expert has this job yet. The dropshipper asked for ${hire.asked_expert || expert}.`];
  const withdraw = async () => {
    if (!(await ask({ title: "Take the job back?", points: [`${hire.assign_status === "price" ? hire.offer?.expert : expert} no longer has the job.`, "Then give it to another expert. The dropshipper is not told."], yes: "Take back", danger: true }))) return;
    try { toast.success((await assign({ id: hire.id, expert_id: null }).unwrap()).message); } catch (x) { fail(x); }
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(hire.whatsapp_text); toast.success("Copied."); } catch { toast.error("Could not copy."); }
  };
  const number = String(f?.whatsapp || f?.phone || "").replace(/\D/g, "").replace(/^88/, "");
  const waiting = ["price", "offered", "accepted"].includes(hire.assign_status);
  // The "your turn" box on top has these buttons already.
  const onTop = ["assign", "expert_declined", "price_refused"].includes(hire.next?.key);

  return (
    <div className="space-y-3">
      <section className={box}>
        <h3 className="text-sm font-bold text-gray-900">Expert for this job</h3>
        {isOpen(hire) && <p className={`mt-2 rounded-lg border px-3 py-2 text-xs text-gray-900 ${state[0]}`}>{state[1]}</p>}
        {hire.asked_expert && <p className="mt-1 text-xs text-gray-600">The dropshipper first asked for {hire.asked_expert}.</p>}
        {isOpen(hire) && hire.skill === "ad_marketer" && !hire.details && <p className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-gray-900">This request has no ad budget. Add the daily budget, the days and the rate first, so the dropshipper sees the total and the money can be locked.</p>}
        {isOpen(hire) && missingDetails(hire.details).length > 0 && <p className="mt-2 text-xs text-gray-700">Not filled in yet: {missingDetails(hire.details).join(", ")}. The expert will need it.</p>}
        <div className="mt-3 flex flex-wrap gap-2">
          {isOpen(hire) && <>
            {!onTop && <button type="button" onClick={() => setPanel("experts")} className={waiting ? ghost : solid}><UserPlus className="h-4 w-4" />{waiting ? "Change expert" : "Give to an expert"}</button>}
            {waiting && <button type="button" disabled={isLoading} onClick={withdraw} className={ghost}>Take back</button>}
            {hire.next?.key !== "assign" && <button type="button" onClick={() => setPanel("form")} className={ghost}><Pencil className="h-4 w-4" />Edit the request</button>}
          </>}
          {number && <a href={`https://wa.me/88${number}?text=${encodeURIComponent(hire.whatsapp_text)}`} target="_blank" rel="noreferrer" className={ghost}><MessageCircle className="h-4 w-4 text-emerald-600" />WhatsApp to {expert}</a>}
          <button type="button" onClick={copy} className={ghost}><Copy className="h-4 w-4" />Copy text</button>
        </div>
        <p className="mt-2 text-[11px] text-gray-500">The WhatsApp text has the work and the expert&apos;s own price, without the dropshipper&apos;s contact, page link or your markup.</p>
      </section>
      {question}
      <History rows={hire.history} />
      {panel === "experts" && <ExpertPicker hire={hire} onClose={() => setPanel(null)} />}
      {panel === "form" && <FormEditor hire={hire} onClose={() => setPanel(null)} />}
    </div>
  );
}
