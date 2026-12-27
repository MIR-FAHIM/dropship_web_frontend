/* eslint-disable react/prop-types */
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { BriefcaseBusiness, Info, LayoutGrid, Lightbulb, Loader2, Megaphone, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  useFreelancerHireActionMutation, useGetFreelancerHireQuery, useGetFreelancerHiresQuery, useGetMyListingQuery, useSaveMyListingMutation,
} from "../../../redux/features/freelance";
import HireThread from "../../../components/freelance/HireThread";
import { ExpertMoney } from "../../../components/freelance/HireMoney";
import { SKILLS, StatusPill, Stars, Verified, fmtDateTime, skillLabel } from "../../../components/freelance/freelanceData";
import { PageHeading, StateMessage } from "../partnerWorkspace";
import { field, panel, primary } from "../partnerWorkspaceData";
import { usePartnerPrefs } from "../partnerPrefs";
import MarketerServices from "./MarketerServices";
import AdExpertProfile from "./AdExpertProfile";

/**
 * Partner panel → Freelance: the partner's marketplace listing (skills, services, listed switch)
 * and their jobs: the ones the ResellerBrain admin gave them, and older direct ones (accept / decline, updates).
 * A new hire request goes to the admin first; it shows here once the admin gives it to this partner.
 */
const label = "block text-xs font-bold text-slate-700 mb-1";

/* ---------- listing form ---------- */
function ListingForm({ listing }) {
  const { t, lang } = usePartnerPrefs();
  const [form, setForm] = useState(() => ({
    headline: listing.headline || "",
    bio: listing.bio || "",
    skills: listing.skills || [],
    services: listing.services?.length ? listing.services : [{ title: "", price_from: "", delivery_days: "" }],
    freelance_listed: listing.freelance_listed,
  }));
  const [errors, setErrors] = useState({});
  const [save, { isLoading }] = useSaveMyListingMutation();

  const toggleSkill = (k) => setForm((f) => ({ ...f, skills: f.skills.includes(k) ? f.skills.filter((s) => s !== k) : [...f.skills, k] }));
  const setService = (i, k, v) => setForm((f) => ({ ...f, services: f.services.map((s, j) => (j === i ? { ...s, [k]: v } : s)) }));

  const submit = async (e) => {
    e.preventDefault();
    const services = form.services.filter((s) => s.title.trim()).map((s) => ({
      title: s.title.trim(),
      price_from: s.price_from === "" ? null : Number(s.price_from),
      delivery_days: s.delivery_days === "" ? null : Number(s.delivery_days),
    }));
    try {
      await save({ ...form, services }).unwrap();
      setErrors({});
      toast.success(t("Listing saved.", "লিস্টিং সেভ হয়েছে।"));
    } catch (err) {
      setErrors(err?.data?.errors || {});
      toast.error(err?.data?.message || t("Could not save.", "সেভ করা যায়নি।"));
    }
  };
  const Err = ({ k }) => (errors[k] ? <p className="mt-1 text-[11px] font-semibold text-rose-600">{errors[k][0]}</p> : null);

  return (
    <form onSubmit={submit} className={`${panel} space-y-3.5 p-5`} noValidate>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-extrabold text-slate-900">{t("My freelance listing", "আমার ফ্রিল্যান্স প্রোফাইল")}</h2>
        {listing.visible ? <Verified label={t("Live in marketplace", "মার্কেটপ্লেসে দেখা যাচ্ছে")} />
          : listing.freelance_listed ? <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">{t("Waiting for verification", "ভেরিফিকেশনের অপেক্ষায়")}</span>
            : <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">{t("Hidden", "লুকানো")}</span>}
      </div>
      <p className="text-xs text-slate-500">{t("ResellerBrain reads this profile to verify you. Dropshippers do not see it: they see only your services, so add at least one under \"My services\".",
        "আপনাকে যাচাই করতে ResellerBrain এই প্রোফাইল দেখে। ড্রপশিপাররা এটি দেখে না, তারা শুধু আপনার সার্ভিস দেখে। তাই \"আমার সার্ভিস\" থেকে অন্তত একটি সার্ভিস যোগ করুন।")}</p>

      <div>
        <label htmlFor="fl-headline" className={label}>{t("Headline *", "শিরোনাম *")}</label>
        <input id="fl-headline" value={form.headline} maxLength={120} onChange={(e) => setForm((f) => ({ ...f, headline: e.target.value }))}
          placeholder={t("Facebook ads expert for gadget shops", "গ্যাজেট শপের জন্য ফেসবুক অ্যাড এক্সপার্ট")} className={field} />
        <Err k="headline" />
      </div>
      <div>
        <label htmlFor="fl-bio" className={label}>{t("About you *", "আপনার সম্পর্কে *")}</label>
        <textarea id="fl-bio" rows={4} value={form.bio} maxLength={3000} onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
          placeholder={t("Experience, results, niches you know…", "অভিজ্ঞতা, ফলাফল, কোন ক্যাটাগরিতে কাজ করেন…")} className={field} />
        <Err k="bio" />
      </div>
      <div>
        <span className={label}>{t("Skills *", "দক্ষতা *")}</span>
        <div className="flex flex-wrap gap-1.5">
          {Object.keys(SKILLS).map((k) => (
            <button key={k} type="button" onClick={() => toggleSkill(k)} aria-pressed={form.skills.includes(k)}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-bold ${form.skills.includes(k) ? "bg-teal-600 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}>
              {skillLabel(k, lang)}
            </button>
          ))}
        </div>
        <Err k="skills" />
      </div>
      <div>
        <span className={label}>{t("Services & starting price", "সার্ভিস ও শুরুর দাম")}</span>
        <div className="space-y-2">
          {form.services.map((s, i) => (
            <div key={i} className="grid grid-cols-12 gap-2">
              <input value={s.title} onChange={(e) => setService(i, "title", e.target.value)} placeholder={t("e.g. Monthly ad management", "যেমন: মাসিক অ্যাড ম্যানেজমেন্ট")} className={`${field} col-span-12 sm:col-span-6`} />
              <input type="number" min="0" value={s.price_from ?? ""} onChange={(e) => setService(i, "price_from", e.target.value)} placeholder={t("From ৳", "শুরু ৳")} className={`${field} col-span-5 sm:col-span-3`} />
              <input type="number" min="1" value={s.delivery_days ?? ""} onChange={(e) => setService(i, "delivery_days", e.target.value)} placeholder={t("Days", "দিন")} className={`${field} col-span-5 sm:col-span-2`} />
              <button type="button" onClick={() => setForm((f) => ({ ...f, services: f.services.filter((_, j) => j !== i) }))} aria-label={t("Remove", "মুছুন")}
                className="col-span-2 grid place-items-center rounded-xl text-slate-400 hover:bg-rose-50 hover:text-rose-600 sm:col-span-1"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
        </div>
        {form.services.length < 8 && (
          <button type="button" onClick={() => setForm((f) => ({ ...f, services: [...f.services, { title: "", price_from: "", delivery_days: "" }] }))}
            className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-teal-700 hover:underline"><Plus className="h-3.5 w-3.5" />{t("Add service", "সার্ভিস যোগ করুন")}</button>
        )}
      </div>
      <label className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-800">
        <input type="checkbox" checked={form.freelance_listed} onChange={(e) => setForm((f) => ({ ...f, freelance_listed: e.target.checked }))} className="h-4 w-4 accent-teal-600" />
        {t("Show me in the marketplace (available for hire)", "মার্কেটপ্লেসে আমাকে দেখান (কাজ নিতে প্রস্তুত)")}
      </label>
      <button type="submit" disabled={isLoading} className={`${primary} w-full`}>{isLoading && <Loader2 className="h-4 w-4 animate-spin" />}{t("Save listing", "সেভ করুন")}</button>
    </form>
  );
}

/* ---------- one job ---------- */
function JobDetail({ id, onBack }) {
  const { t, lang } = usePartnerPrefs();
  const { data, isLoading } = useGetFreelancerHireQuery(id, { pollingInterval: 30000 });
  const [act, { isLoading: busy }] = useFreelancerHireActionMutation();
  const hire = data?.data;
  const viaAdmin = hire?.mode === "admin";
  const decline = async (question, done) => {
    const r = window.prompt(question);
    if (!r?.trim()) return;
    try {
      await run("decline", { reason: r.trim() }, done);
      onBack(); // the job is no longer theirs
    } catch { /* run() showed the message */ }
  };

  const run = async (action, body = {}, done) => {
    try {
      await act({ id, action, ...body }).unwrap();
      if (done) toast.success(done);
    } catch (err) {
      toast.error(err?.data?.message || t("Something went wrong.", "সমস্যা হয়েছে।"));
      throw err;
    }
  };
  const ask = (q) => window.prompt(q);

  if (isLoading || !hire) return <div className={panel}><StateMessage loading title={t("Loading…", "লোড হচ্ছে…")} /></div>;
  return (
    <div className="space-y-3">
      <button type="button" onClick={onBack} className="text-xs font-bold text-teal-700 hover:underline">← {t("All jobs", "সব কাজ")}</button>
      <ExpertMoney hire={hire} lang={lang} />
      <HireThread hire={hire} viewer="freelancer" lang={lang} canPost={viaAdmin ? ["requested", "accepted", "active"].includes(hire.status) : hire.status === "active"} posting={busy}
        onPost={(b) => run("updates", b)}
        actions={viaAdmin && hire.status === "requested" ? (
          <>
            <button type="button" disabled={busy} onClick={() => run("accept", {}, t("Accepted. ResellerBrain will tell you when to start.", "গ্রহণ করা হয়েছে। কখন শুরু করবেন ResellerBrain জানাবে।")).catch(() => {})}
              className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-bold text-white hover:bg-teal-700 disabled:opacity-50">{t("Accept", "গ্রহণ করুন")}</button>
            <button type="button" disabled={busy} onClick={() => decline(t("Why can you not take this job? (required)", "কাজটি কেন নিতে পারছেন না? (আবশ্যক)"), t("Declined.", "প্রত্যাখ্যান করা হয়েছে।"))}
              className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50">{t("Decline", "প্রত্যাখ্যান")}</button>
          </>
        ) : viaAdmin ? (["accepted", "active"].includes(hire.status) ? (
          <button type="button" disabled={busy} onClick={() => decline(hire.money?.can_add
            ? t("Add your last ad spend first; after this you can not. Why are you giving the job back? (required)", "আগে শেষ অ্যাড খরচ যোগ করুন; এরপর আর পারবেন না। কাজটি কেন ফেরত দিচ্ছেন? (আবশ্যক)")
            : t("Why are you giving the job back? (required)", "কাজটি কেন ফেরত দিচ্ছেন? (আবশ্যক)"), t("Job given back.", "কাজ ফেরত দেওয়া হয়েছে।"))}
            className="rounded-lg border border-rose-200 bg-white px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-50">{t("Give the job back", "কাজ ফেরত দিন")}</button>
        ) : null) : hire.status === "requested" ? (
          <>
            <button type="button" disabled={busy} onClick={() => run("accept", {}, t("Accepted. Contact the dropshipper now.", "গ্রহণ করা হয়েছে। এখন ড্রপশিপারের সাথে যোগাযোগ করুন।")).catch(() => {})}
              className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-bold text-white hover:bg-teal-700 disabled:opacity-50">{t("Accept", "গ্রহণ করুন")}</button>
            <button type="button" disabled={busy} onClick={() => { const r = ask(t("Why are you declining? (optional)", "কেন প্রত্যাখ্যান করছেন? (ঐচ্ছিক)")); if (r !== null) run("decline", { reason: r }, t("Declined.", "প্রত্যাখ্যান করা হয়েছে।")).catch(() => {}); }}
              className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50">{t("Decline", "প্রত্যাখ্যান")}</button>
          </>
        ) : hire.status === "active" ? (
          <button type="button" disabled={busy} onClick={() => { const r = ask(t("Reason for cancelling this job:", "কাজ বাতিলের কারণ:")); if (r) run("cancel", { reason: r }, t("Job cancelled.", "কাজ বাতিল হয়েছে।")).catch(() => {}); }}
            className="rounded-lg border border-rose-200 bg-white px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-50">{t("Cancel job", "কাজ বাতিল")}</button>
        ) : null} />
      {hire.status === "accepted" && <p className="text-xs font-semibold text-slate-700">{t("Do not start the ads yet. ResellerBrain will change the status when the work can start.", "এখনই অ্যাড শুরু করবেন না। কাজ শুরুর সময় হলে ResellerBrain স্ট্যাটাস বদলে দেবে।")}</p>}
      {hire.status === "active" && (
        <p className="text-[11px] text-slate-500">{t("Post an update at least every 3 days. ResellerBrain monitors jobs with no updates.", "অন্তত প্রতি ৩ দিনে একটি আপডেট দিন। আপডেট না থাকলে ResellerBrain কাজটি পর্যবেক্ষণ করে।")}</p>
      )}
    </div>
  );
}

/* ---------- note: profile vs services, with an example ---------- */
function ProfileVsServicesNote() {
  const { t } = usePartnerPrefs();
  const services = [
    [t("Purchase campaign setup", "পারচেজ ক্যাম্পেইন সেটআপ"), "৳৩,০০০"],
    [t("Monthly ad management", "মাসিক অ্যাড ম্যানেজমেন্ট"), "৳৮,০০০"],
    [t("Product reels video", "প্রোডাক্ট রিলস ভিডিও"), "৳১,৫০০"],
  ];

  return (
    <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-4 dark:border-sky-900/50 dark:bg-sky-950/30">
      <div className="flex items-start gap-2.5">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" aria-hidden="true" />
        <div className="min-w-0 flex-1 space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
          <p>
            <b className="text-slate-900 dark:text-slate-100">{t("My freelance profile", "আমার ফ্রিল্যান্স প্রোফাইল")}</b>{" "}
            {t("= who you are (introduction, skills, experience). Only ResellerBrain sees it.", "= আপনি কে (পরিচয়, দক্ষতা, অভিজ্ঞতা)। এটি শুধু ResellerBrain দেখে।")}{" "}
            <b className="text-slate-900 dark:text-slate-100">{t("My services", "আমার সার্ভিস")}</b>{" "}
            {t("= what you sell (up to 10 offers). Dropshippers see the title, mockup, description and screenshot, without your name or contact.",
              "= আপনি কী বিক্রি করেন (সর্বোচ্চ ১০টি অফার)। ড্রপশিপাররা টাইটেল, মকাপ, ডেসক্রিপশন ও স্ক্রিনশট দেখে; আপনার নাম বা যোগাযোগের তথ্য দেখে না।")}
          </p>

          <div className="rounded-xl border border-dashed border-sky-300 bg-white/80 p-3 dark:border-sky-800 dark:bg-slate-900/60">
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
              <Lightbulb className="h-3 w-3" aria-hidden="true" />{t("Example", "উদাহরণ")}
            </span>
            <p className="mt-2 text-[13px]">
              <span className="font-bold text-slate-900 dark:text-slate-100">{t("Profile:", "প্রোফাইল:")}</span>{" "}
              {t("\"Rahim — Facebook ads expert for gadget shops, 3 years of experience\"",
                "\"রহিম — গ্যাজেট শপের জন্য ফেসবুক অ্যাড এক্সপার্ট, ৩ বছরের অভিজ্ঞতা\"")}
            </p>
            <p className="mt-1.5 text-[13px] font-bold text-slate-900 dark:text-slate-100">{t("His services:", "তার সার্ভিস:")}</p>
            <ul className="mt-1 flex flex-wrap gap-1.5">
              {services.map(([name, price]) => (
                <li key={name} className="rounded-lg bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-800 ring-1 ring-teal-100 dark:bg-teal-900/30 dark:text-teal-300 dark:ring-teal-900">
                  {name} · {price}
                </li>
              ))}
            </ul>
            <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
              {t("Each service has its own mockup, proof screenshot and rating.", "প্রতিটি সার্ভিসের নিজস্ব মকাপ, প্রুফ স্ক্রিনশট ও রেটিং থাকবে।")}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- page ---------- */
export default function MarketerFreelance() {
  const { t, lang } = usePartnerPrefs();
  const [status, setStatus] = useState("open");
  const [openId, setOpenId] = useState(null);
  const { data: listingData, isLoading: listingLoading, isError: listingError, refetch } = useGetMyListingQuery();
  const { data, isFetching } = useGetFreelancerHiresQuery({ status, per_page: 30 }, { pollingInterval: 30000 });
  const listing = listingData?.data;
  const rows = data?.data?.hires?.data || [];
  const counts = data?.data?.counts || {};
  const tabs = [["open", t("Open", "চলমান")], ["requested", t("New requests", "নতুন রিকোয়েস্ট")], ["completed", t("Completed", "সম্পন্ন")], ["all", t("All", "সব")]];
  const [params, setParams] = useSearchParams();
  const view = ["services", "ad-expert"].includes(params.get("tab")) ? params.get("tab") : "jobs";
  const views = [["jobs", BriefcaseBusiness, t("Profile & jobs", "প্রোফাইল ও কাজ")], ["ad-expert", Megaphone, t("Ad expert", "অ্যাড এক্সপার্ট")], ["services", LayoutGrid, t("My services", "আমার সার্ভিস")]];

  return (
    <div className="space-y-6">
      <PageHeading icon={BriefcaseBusiness} eyebrow={t("Freelance", "ফ্রিল্যান্স")} title={t("Get hired by dropshippers", "ড্রপশিপারদের কাজ নিন")}
        description={t("5,000+ ResellerBrain dropshippers need ads, designs, videos and page management. Get verified and add your services. Dropshippers send their requests to ResellerBrain, and we give you the job here.",
          "ResellerBrain-এর ৫,০০০+ ড্রপশিপারের অ্যাড, ডিজাইন, ভিডিও ও পেজ ম্যানেজমেন্ট দরকার। ভেরিফায়েড হন, সার্ভিস যোগ করুন। ড্রপশিপাররা ResellerBrain-কে রিকোয়েস্ট পাঠাবে, আমরা এখানে আপনাকে কাজ দেব।")} />

      <div role="tablist" className="inline-flex max-w-full flex-wrap rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
        {views.map(([v, Icon, l]) => (
          <button key={v} type="button" role="tab" aria-selected={view === v}
            onClick={() => setParams(v === "jobs" ? {} : { tab: v }, { replace: true })}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-bold transition ${view === v ? "bg-white text-teal-700 shadow-sm dark:bg-slate-900 dark:text-teal-400" : "text-slate-600 hover:text-slate-900 dark:text-slate-300"}`}>
            <Icon className="h-4 w-4" />{l}
          </button>
        ))}
      </div>

      {view !== "ad-expert" && <ProfileVsServicesNote />}

      {view === "services" ? <MarketerServices /> : view === "ad-expert" ? <AdExpertProfile /> : (
      <>

      {listing?.stats && (
        <div className={`${panel} flex flex-wrap items-center gap-x-6 gap-y-2 p-4 text-sm`}>
          <span className="flex items-center gap-2">{t("Rating", "রেটিং")}: <Stars value={listing.stats.avg_rating} count={listing.stats.reviews} /></span>
          <span>{t("Completed jobs", "সম্পন্ন কাজ")}: <b>{listing.stats.completed}</b></span>
          <span>{t("In progress", "চলমান")}: <b>{listing.stats.active}</b></span>
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          {listingLoading ? <div className={panel}><StateMessage loading title={t("Loading…", "লোড হচ্ছে…")} /></div>
            : listingError || !listing ? <div className={panel}><StateMessage title={t("Could not load your listing", "প্রোফাইল লোড করা যায়নি")} retry={refetch} /></div>
              : <ListingForm key={listing.headline ?? "new"} listing={listing} />}
        </div>

        <div className="space-y-4 lg:col-span-7">
          {openId ? <JobDetail id={openId} onBack={() => setOpenId(null)} /> : (
            <>
              <div className={`${panel} flex flex-wrap items-center justify-between gap-3 p-4`}>
                <h2 className="text-sm font-extrabold text-slate-900">{t("Hire requests & jobs", "হায়ার রিকোয়েস্ট ও কাজ")}</h2>
                <div className="flex flex-wrap gap-1.5">
                  {tabs.map(([v, l]) => (
                    <button key={v} type="button" onClick={() => setStatus(v)} aria-pressed={status === v}
                      className={`rounded-lg px-2.5 py-1 text-xs font-bold ${status === v ? "bg-teal-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>
                      {l}{v === "requested" && counts.requested ? ` · ${counts.requested}` : ""}
                    </button>
                  ))}
                </div>
              </div>
              {isFetching && !rows.length ? <div className={panel}><StateMessage loading title={t("Loading…", "লোড হচ্ছে…")} /></div>
                : rows.length === 0 ? <div className={panel}><StateMessage title={t("No jobs here yet", "এখানে এখনো কোনো কাজ নেই")}
                  detail={listing?.visible ? t("When ResellerBrain gives you a job, it shows here.", "ResellerBrain আপনাকে কাজ দিলে এখানে দেখা যাবে।") : t("Fill your listing and turn on \"Show me in the marketplace\".", "প্রোফাইল পূরণ করে \"মার্কেটপ্লেসে আমাকে দেখান\" চালু করুন।")} /></div>
                  : rows.map((h) => (
                    <button key={h.id} type="button" onClick={() => setOpenId(h.id)} className={`${panel} block w-full p-4 text-left hover:border-teal-300`}>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-bold text-slate-900">{h.title}</span>
                        <StatusPill status={h.status} lang={lang} />
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        {h.mode === "admin" ? h.product_name || "ResellerBrain" : h.dropshipper?.business_name || h.dropshipper?.name} · {skillLabel(h.skill, lang)} · {fmtDateTime(h.created_at)} · 💬 {h.updates_count}
                      </p>
                    </button>
                  ))}
            </>
          )}
        </div>
      </div>
      </>
      )}
    </div>
  );
}
