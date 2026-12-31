/* eslint-disable react/prop-types */
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { BriefcaseBusiness, Check, Info, LayoutGrid, Lightbulb, Loader2, Megaphone, Plus, Trash2, UserRound } from "lucide-react";
import { toast } from "sonner";
import {
  useFreelancerHireActionMutation, useGetFreelancerHireQuery, useGetFreelancerHiresQuery, useGetMyAdProfileQuery, useGetMyListingQuery, useGetMyServicesQuery, useSaveMyListingMutation,
} from "../../../redux/features/freelance";
import HireThread from "../../../components/freelance/HireThread";
import { useAsk } from "../../../components/freelance/AskDialog";
import { NextLine, NextStep, jobTitle } from "../../../components/freelance/hireSteps";
import DailyReports from "../../../components/freelance/DailyReports";
import { ExpertMoney } from "../../../components/freelance/HireMoney";
import { SKILLS, StatusPill, Stars, Verified, fmtDateTime, skillLabel } from "../../../components/freelance/freelanceData";
import { PageHeading, StateMessage } from "../partnerWorkspace";
import { field, panel, primary } from "../partnerWorkspaceData";
import { usePartnerPrefs } from "../partnerPrefs";
import MarketerServices from "./MarketerServices";
import AdExpertProfile from "./AdExpertProfile";

/**
 * Partner panel → Freelance. Jobs first (?open=ID opens one): the ones the ResellerBrain admin gave them, and older direct ones.
 * Then the partner's profile (skills, listed switch), the ad expert page and the services.
 * A new hire request goes to the admin first; it shows here once the admin gives it to this partner.
 */
const label = "block text-xs font-bold text-slate-700 mb-1";

/* ---------- listing form ---------- */
export function ListingForm({ listing }) {
  const { t, lang, expertId } = usePartnerPrefs();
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
      await save({ ...form, services, expertId }).unwrap();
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
const solid = "rounded-lg bg-teal-600 px-4 py-2 text-sm font-bold text-white hover:bg-teal-700 disabled:opacity-50";
const plain = "rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50";
const red = "rounded-lg border border-rose-200 bg-white px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50";

function JobDetail({ id, onBack }) {
  const { t, lang } = usePartnerPrefs();
  const { data, isLoading, isError, error } = useGetFreelancerHireQuery(id, { pollingInterval: 30000 });
  const [act, { isLoading: busy }] = useFreelancerHireActionMutation();
  const [ask, question] = useAsk(lang);
  const [writeTo, setWriteTo] = useState(null);
  const hire = data?.data;
  const back = <button type="button" onClick={onBack} className="text-xs font-bold text-teal-700 hover:underline dark:text-teal-400">← {t("All jobs", "সব কাজ")}</button>;

  const run = async (action, body = {}, done) => {
    try {
      await act({ id, action, ...body }).unwrap();
      if (done) toast.success(done);
      return true;
    } catch (err) {
      toast.error(err?.data?.message || t("Something went wrong.", "সমস্যা হয়েছে।"));
      return false;
    }
  };

  // A job that was given back or taken back is no longer theirs.
  if (isError && !hire) return <div className="space-y-3">{back}<div className={panel}><StateMessage title={error?.status === 404 ? t("You do not have this job now", "এই কাজটি এখন আপনার কাছে নেই") : t("Could not load this job", "কাজটি লোড করা যায়নি")} /></div></div>;
  if (isLoading || !hire) return <div className={panel}><StateMessage loading title={t("Loading…", "লোড হচ্ছে…")} /></div>;

  const viaAdmin = hire.mode === "admin";
  const running = ["work", "quiet", "budget_used"].includes(hire.next?.key);
  const hasSpend = hire.money?.spends?.some((s) => s.status !== "rejected");
  const accept = () => run("accept", {}, viaAdmin ? t("Accepted. ResellerBrain will tell you when to start.", "গ্রহণ করা হয়েছে। কখন শুরু করবেন ResellerBrain জানাবে।") : t("Accepted. Contact the dropshipper now.", "গ্রহণ করা হয়েছে। এখন ড্রপশিপারের সাথে যোগাযোগ করুন।"));
  const decline = async () => {
    const answer = await ask({
      title: t("Say no to this job?", "কাজটি নেবেন না?"), points: [t("ResellerBrain gives it to someone else.", "ResellerBrain কাজটি অন্য কাউকে দেবে।")], yes: t("Decline", "নেব না"), danger: true,
      reason: { label: t("Why?", "কেন?"), required: viaAdmin, quick: [t("I have no time now", "এখন সময় নেই"), t("The budget is too small", "বাজেট কম"), t("Not my kind of product", "এই ধরনের প্রোডাক্টে কাজ করি না")] },
    });
    if (answer && await run("decline", { reason: answer.reason }, t("Declined.", "প্রত্যাখ্যান করা হয়েছে।")) && viaAdmin) onBack();
  };
  const giveBack = async () => {
    const answer = await ask({
      title: t("Give the job back?", "কাজটি ফেরত দেবেন?"), yes: t("Give it back", "ফেরত দিন"), danger: true,
      points: [
        t("You will no longer see this job.", "কাজটি আর দেখতে পাবেন না।"),
        hire.money?.can_add && t("Stop the ads and add your last ad spend first. After this you can not.", "আগে অ্যাড বন্ধ করে শেষ খরচ যোগ করুন। এরপর আর পারবেন না।"),
        hire.money && t("ResellerBrain pays only the ad spend it approves, at your dollar rate.", "শুধু যাচাই করা অ্যাড খরচ ResellerBrain আপনার ডলার রেটে দেবে।"),
      ],
      reason: { label: t("Why?", "কেন?"), required: true },
    });
    if (answer && await run("decline", { reason: answer.reason }, t("Job given back.", "কাজ ফেরত দেওয়া হয়েছে।"))) onBack();
  };
  const workDone = async () => {
    const answer = await ask({
      title: t("Is the work done?", "কাজ কি শেষ?"), yes: t("Yes, it is done", "হ্যাঁ, শেষ"),
      points: hire.money ? [
        t("The ads are stopped.", "অ্যাড বন্ধ করেছেন।"), t("Every ad spend is added with a screenshot.", "প্রতিটি অ্যাড খরচ স্ক্রিনশটসহ যোগ করেছেন।"), t("ResellerBrain checks the work, then you get your payment.", "ResellerBrain যাচাই করবে, তারপর পেমেন্ট পাবেন।"),
      ] : [t("You sent the finished work or its link in a message.", "কাজটি বা তার লিংক মেসেজে পাঠিয়েছেন।"), t("ResellerBrain checks it and completes the job.", "ResellerBrain যাচাই করে কাজটি সম্পন্ন করবে।")],
      reason: { label: t("Final result (optional)", "শেষ ফলাফল (ঐচ্ছিক)"), placeholder: hire.money ? t("Orders, cost per order, what worked best", "কত অর্ডার, প্রতি অর্ডারে খরচ, কী ভালো কাজ করেছে") : t("What you delivered", "কী কী দিয়েছেন") },
    });
    if (answer) run("done", { note: answer.reason || undefined }, t("Sent. ResellerBrain will check it.", "পাঠানো হয়েছে। ResellerBrain যাচাই করবে।"));
  };
  const cancelDirect = async () => {
    const answer = await ask({ title: t("Cancel this job?", "কাজটি বাতিল করবেন?"), reason: { label: t("Reason", "কারণ"), required: true }, yes: t("Cancel job", "কাজ বাতিল"), danger: true });
    if (answer) run("cancel", { reason: answer.reason }, t("Job cancelled.", "কাজ বাতিল হয়েছে।"));
  };
  const answerButtons = (
    <div className="flex flex-wrap gap-2">
      <button type="button" disabled={busy} onClick={accept} className={solid}>{t("Accept", "গ্রহণ করুন")}</button>
      <button type="button" disabled={busy} onClick={decline} className={plain}>{t("Decline", "প্রত্যাখ্যান")}</button>
    </div>
  );

  return (
    <div className="space-y-3">
      {back}
      {question}
      <NextStep hire={hire} viewer="freelancer" lang={lang}>
        {hire.next?.key === "answer" && answerButtons}
        {(running || hire.next?.key === "stop") && (
          <div>
            <div className="flex flex-wrap gap-2">
              {hire.money?.can_add && hire.next.key !== "budget_used" && <button type="button" onClick={() => document.getElementById("hire-money")?.scrollIntoView({ block: "start" })} className={hire.next.key === "quiet" ? plain : solid}>{t("Add ad spend", "অ্যাড খরচ যোগ করুন")}</button>}
              {running && <button type="button" onClick={() => setWriteTo({ form: true, at: Date.now() })} className={hire.next.key === "quiet" || (hire.next.key === "work" && !hire.money) ? solid : plain}>{t("Send an update", "আপডেট দিন")}</button>}
              {running && <button type="button" disabled={busy || (!!hire.money && !hasSpend)} onClick={workDone} className={`${hire.next.key === "budget_used" ? solid : plain} inline-flex items-center gap-1.5`}><Check className="h-4 w-4" />{t("Work is done", "কাজ শেষ")}</button>}
            </div>
            {running && hire.money && !hasSpend && <p className="mt-1.5 text-xs text-gray-600">{t("\"Work is done\" opens after you add your ad spend.", "অ্যাড খরচ যোগ করার পর \"কাজ শেষ\" চাপতে পারবেন।")}</p>}
          </div>
        )}
      </NextStep>
      <DailyReports hire={hire} viewer="freelancer" lang={lang} />
      <ExpertMoney hire={hire} lang={lang} />
      <HireThread hire={hire} viewer="freelancer" lang={lang} writeTo={writeTo} canPost={viaAdmin ? ["requested", "accepted", "active"].includes(hire.status) : hire.status === "active"} posting={busy}
        onPost={async (b) => { if (!(await run("updates", b))) throw new Error(); }}
        actions={viaAdmin ? ["accepted", "active"].includes(hire.status) && !["finish", "stop"].includes(hire.next?.key) && <button type="button" disabled={busy} onClick={giveBack} className={red}>{t("Give the job back", "কাজ ফেরত দিন")}</button>
          : hire.status === "requested" ? answerButtons : hire.status === "active" && <button type="button" disabled={busy} onClick={cancelDirect} className={red}>{t("Cancel job", "কাজ বাতিল")}</button>} />
    </div>
  );
}

/* ---------- what is still missing before jobs can come ---------- */
function Readiness({ listing, onGo }) {
  const { t, lang } = usePartnerPrefs();
  const { data: ad } = useGetMyAdProfileQuery();
  const { data: own } = useGetMyServicesQuery();
  if (!ad?.data || !own?.data) return null;
  const adReady = !ad.data.missing.some((k) => ["details", "price"].includes(k));
  const isAdMarketer = listing.skills?.includes("ad_marketer");
  const hasService = own.data.services.some((s) => s.status === "active");
  const steps = [
    [!!listing.headline, "profile", t("Fill in your profile", "প্রোফাইল পূরণ করুন"), t("Who you are and your skills. ResellerBrain reads it.", "আপনি কে ও কী পারেন। এটি ResellerBrain পড়ে।")],
    [listing.freelance_listed, "profile", t("Turn on \"Show me in the marketplace\"", "\"মার্কেটপ্লেসে আমাকে দেখান\" চালু করুন"), t("At the bottom of your profile.", "প্রোফাইলের একদম নিচে।")],
    isAdMarketer
      ? [adReady, "ad-expert", t("Fill in the ad expert page", "অ্যাড এক্সপার্ট পেজ পূরণ করুন"), t("Your price and screenshots of your results. Dropshippers choose by these.", "আপনার দাম ও রেজাল্টের স্ক্রিনশট। এগুলো দেখেই ড্রপশিপাররা বেছে নেয়।")]
      : [hasService, "services", t("Add a service", "একটি সার্ভিস যোগ করুন"), t("Title, picture and what the dropshipper gets.", "টাইটেল, ছবি আর ড্রপশিপার কী পাবে।")],
    [listing.verified, null, t("ResellerBrain verifies you", "ResellerBrain আপনাকে ভেরিফাই করবে"), t("We look at your profile and pictures. You do nothing here.", "আমরা আপনার প্রোফাইল ও ছবি দেখি। এখানে আপনার কিছু করার নেই।")],
  ];
  const left = steps.filter(([ok]) => !ok).length;
  if (!left) return null;
  return (
    <section className={`${panel} space-y-3 p-4`}>
      <h2 className="text-sm font-extrabold text-slate-900 dark:text-slate-100">{t(`${left} ${left > 1 ? "steps" : "step"} left before you can get jobs`, `কাজ পেতে আর ${left.toLocaleString("bn-BD")}টি ধাপ বাকি`)}</h2>
      <ol className="space-y-2">
        {steps.map(([ok, tab, title, text], i) => (
          <li key={title} className="flex items-start gap-3 text-xs text-slate-600 dark:text-slate-400">
            <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-bold ${ok ? "bg-teal-600 text-white" : "bg-slate-200 text-slate-700"}`}>{ok ? <Check className="h-3.5 w-3.5" aria-label={t("Done", "হয়েছে")} /> : (i + 1).toLocaleString(lang === "bn" ? "bn-BD" : "en-US")}</span>
            <p className="min-w-0 flex-1"><b className={`block text-slate-900 dark:text-slate-100 ${ok ? "font-semibold line-through opacity-60" : ""}`}>{title}</b>{!ok && text}</p>
            {!ok && tab && <button type="button" onClick={() => onGo(tab)} className="shrink-0 rounded-lg bg-teal-600 px-3 py-1.5 font-bold text-white hover:bg-teal-700">{t("Do it", "করুন")}</button>}
          </li>
        ))}
      </ol>
    </section>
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

/* ---------- how a job goes ---------- */
function HowJobsGo() {
  const { t, lang } = usePartnerPrefs();
  const steps = [
    t("ResellerBrain gives you a job. Read it and accept or decline the same day.", "ResellerBrain আপনাকে কাজ দেবে। পড়ে সেদিনই গ্রহণ বা প্রত্যাখ্যান করুন।"),
    t("Ad jobs: wait until the budget is locked and the work is started. Do not spend before that.", "অ্যাডের কাজ: বাজেট লক হয়ে কাজ শুরু হওয়া পর্যন্ত অপেক্ষা করুন। তার আগে খরচ করবেন না।"),
    t("Do the work. Add each ad spend with a screenshot and send an update at least every 3 days.", "কাজ করুন। প্রতিটি অ্যাড খরচ স্ক্রিনশটসহ যোগ করুন, অন্তত প্রতি ৩ দিনে আপডেট দিন।"),
    t("Press \"Work is done\". ResellerBrain checks it.", "\"কাজ শেষ\" চাপুন। ResellerBrain যাচাই করবে।"),
    t("Ad jobs: ResellerBrain pays you your dollar rate for each approved dollar of ads.", "অ্যাডের কাজ: যাচাই করা প্রতি ডলার অ্যাড খরচের জন্য ResellerBrain আপনাকে আপনার ডলার রেট দেবে।"),
  ];
  return (
    <details className={`${panel} p-4 text-xs text-slate-700 dark:text-slate-300`}>
      <summary className="cursor-pointer text-sm font-bold text-slate-900 dark:text-slate-100">{t("How a job goes, step by step", "একটি কাজ কীভাবে চলে, ধাপে ধাপে")}</summary>
      <ol className="mt-3 space-y-2">{steps.map((s, i) => <li key={s} className="flex gap-2.5"><b className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-teal-600 text-[10px] text-white">{(i + 1).toLocaleString(lang === "bn" ? "bn-BD" : "en-US")}</b><span>{s}</span></li>)}</ol>
      <p className="mt-3">{t("All talks go through ResellerBrain. You do not see who the dropshipper is, and they do not see your business name or number.", "সব কথা ResellerBrain-এর মাধ্যমে হয়। ড্রপশিপার কে আপনি দেখবেন না, আর তিনিও আপনার ব্যবসার নাম বা নাম্বার দেখবেন না।")}</p>
    </details>
  );
}

/* ---------- jobs ---------- */
function Jobs({ listing, openId, onOpen, onGo }) {
  const { t, lang } = usePartnerPrefs();
  const [status, setStatus] = useState("open");
  const { data, isFetching } = useGetFreelancerHiresQuery({ status, per_page: 30 }, { pollingInterval: 30000 });
  const rows = data?.data?.hires?.data || [];
  const counts = data?.data?.counts || {};
  const tabs = [["open", t("Open", "চলমান")], ["requested", t("New requests", "নতুন রিকোয়েস্ট")], ["completed", t("Completed", "সম্পন্ন")], ["all", t("All", "সব")]];

  if (openId) return <JobDetail key={openId} id={openId} onBack={() => onOpen(null)} />;
  return (
    <div className="space-y-4">
      {listing && <Readiness listing={listing} onGo={onGo} />}
      <div className="flex flex-wrap gap-1.5">
        {tabs.map(([v, l]) => (
          <button key={v} type="button" onClick={() => setStatus(v)} aria-pressed={status === v}
            className={`rounded-lg px-3 py-2 text-xs font-bold ${status === v ? "bg-teal-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"}`}>
            {l}{["open", "requested"].includes(v) && counts[v] ? ` · ${counts[v].toLocaleString(lang === "bn" ? "bn-BD" : "en-US")}` : ""}
          </button>
        ))}
      </div>
      {isFetching && !rows.length ? <div className={panel}><StateMessage loading title={t("Loading…", "লোড হচ্ছে…")} /></div>
        : rows.length === 0 ? <div className={panel}><StateMessage title={t("No jobs here yet", "এখানে এখনো কোনো কাজ নেই")}
          detail={listing?.visible ? t("When ResellerBrain gives you a job, it shows here.", "ResellerBrain আপনাকে কাজ দিলে এখানে দেখা যাবে।") : t("Finish the steps above, then jobs can come.", "উপরের ধাপগুলো শেষ করুন, তাহলে কাজ আসতে পারবে।")} /></div>
          : rows.map((h) => (
            <button key={h.id} type="button" onClick={() => onOpen(h.id)} className="block w-full space-y-1.5 rounded-2xl border border-slate-200 bg-white p-4 text-left hover:border-teal-400">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-bold text-slate-900">{jobTitle(h, "freelancer")}</span>
                <StatusPill status={h.status} lang={lang} />
              </div>
              <NextLine hire={h} viewer="freelancer" lang={lang} />
              <p className="text-xs text-slate-500">
                {h.mode === "admin" ? "ResellerBrain" : h.dropshipper?.business_name || h.dropshipper?.name} · {skillLabel(h.skill, lang)} · {fmtDateTime(h.created_at)} · 💬 {h.updates_count}
              </p>
            </button>
          ))}
      <HowJobsGo />
      {listing?.stats && (
        <div className={`${panel} flex flex-wrap items-center gap-x-6 gap-y-2 p-4 text-sm`}>
          <span className="flex items-center gap-2">{t("Rating", "রেটিং")}: <Stars value={listing.stats.avg_rating} count={listing.stats.reviews} /></span>
          <span>{t("Completed jobs", "সম্পন্ন কাজ")}: <b>{listing.stats.completed}</b></span>
          <span>{t("In progress", "চলমান")}: <b>{listing.stats.active}</b></span>
        </div>
      )}
    </div>
  );
}

/* ---------- page ---------- */
export default function MarketerFreelance() {
  const { t } = usePartnerPrefs();
  const { data: listingData, isLoading: listingLoading, isError: listingError, refetch } = useGetMyListingQuery();
  const listing = listingData?.data;
  const [params, setParams] = useSearchParams();
  const view = ["profile", "services", "ad-expert"].includes(params.get("tab")) ? params.get("tab") : "jobs";
  const openId = view === "jobs" ? Number(params.get("open")) || null : null;
  const go = (v) => setParams(v === "jobs" ? {} : { tab: v });
  const views = [["jobs", BriefcaseBusiness, t("Jobs", "কাজ")], ["profile", UserRound, t("My profile", "প্রোফাইল")], ["ad-expert", Megaphone, t("Ad expert", "অ্যাড এক্সপার্ট")], ["services", LayoutGrid, t("My services", "আমার সার্ভিস")]];

  return (
    <div className="space-y-6">
      {!openId && <PageHeading icon={BriefcaseBusiness} eyebrow={t("Freelance", "ফ্রিল্যান্স")} title={t("Get hired by dropshippers", "ড্রপশিপারদের কাজ নিন")}
        description={t("Dropshippers send their requests to ResellerBrain. We give the job to you here, and we pay you.", "ড্রপশিপাররা ResellerBrain-কে রিকোয়েস্ট পাঠায়। আমরা এখানে আপনাকে কাজ দিই, টাকাও আমরা দিই।")} />}

      <div role="tablist" className="inline-flex max-w-full flex-wrap rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
        {views.map(([v, Icon, l]) => (
          <button key={v} type="button" role="tab" aria-selected={view === v} onClick={() => go(v)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-bold transition ${view === v ? "bg-white text-teal-700 shadow-sm dark:bg-slate-900 dark:text-teal-400" : "text-slate-600 hover:text-slate-900 dark:text-slate-300"}`}>
            <Icon className="h-4 w-4" />{l}
          </button>
        ))}
      </div>

      {["profile", "services"].includes(view) && <ProfileVsServicesNote />}

      {view === "services" ? <MarketerServices /> : view === "ad-expert" ? <AdExpertProfile />
        : view === "jobs" ? <Jobs listing={listing} openId={openId} onOpen={(id) => setParams(id ? { open: String(id) } : {})} onGo={go} />
          : listingLoading ? <div className={panel}><StateMessage loading title={t("Loading…", "লোড হচ্ছে…")} /></div>
            : listingError || !listing ? <div className={panel}><StateMessage title={t("Could not load your listing", "প্রোফাইল লোড করা যায়নি")} retry={refetch} /></div>
              : <ListingForm key={listing.headline ?? "new"} listing={listing} />}
    </div>
  );
}
