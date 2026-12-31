/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Eye, EyeOff, ImagePlus, Loader2 } from "lucide-react";
import { useApplyAsPartnerMutation } from "../../redux/features/partnerProfile";
import { PartnerPrefsProvider, usePartnerPrefs } from "./partnerPrefs";
import { CAMPAIGN_TYPES, LEVEL_LABEL, NICHES, levelFor } from "./partnerOptions";
import { UPLOAD_LIMIT_BYTES, shrinkImage } from "../../utils/shrinkImage.utils";
import { FILE_TYPES, readyToUpload } from "../../utils/privateFile.utils";

/**
 * Partner Portal F8 — public Partner Registration (the demo's sign-up form).
 * Creates a marketer account in "pending approval"; an admin approves it in Admin → Marketers.
 */
const RB_LOGO = "https://apidropship.resellerbrain.com/storage/app/public/all/1776237215_YeclKITg.png";
const input = "w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20";
const label = "mb-1 block text-xs font-bold text-slate-700";
const EMPTY = { name: "", business_name: "", email: "", password: "", whatsapp: "", facebook_page: "", portfolio_url: "", ad_spend_usd: "", campaigns_run: "", niche: "gadgets_electronics", campaign_type: "purchase_website" };

// Server field → input id (to jump to it) and its label in the error list.
const FIELD_ID = {
  name: "pr-name", business_name: "pr-agency", email: "pr-email", password: "pr-pw", whatsapp: "pr-wa",
  facebook_page: "pr-fb", portfolio_url: "pr-port", ad_spend_usd: "pr-spend", campaigns_run: "pr-camps",
  niche: "pr-niche", campaign_type: "pr-type", nid_front: "pr-nid-front", nid_back: "pr-nid-back", avatar: "pr-avatar", agency_logo: "pr-logo", campaign_screenshot: "pr-shot",
};
const FIELD_LABEL = {
  name: ["Full name", "নাম"], business_name: ["Agency / business name", "এজেন্সির নাম"], email: ["Email", "ইমেইল"],
  password: ["Password", "পাসওয়ার্ড"], whatsapp: ["WhatsApp", "হোয়াটসঅ্যাপ"], facebook_page: ["Facebook page", "ফেসবুক পেজ"],
  portfolio_url: ["Portfolio", "পোর্টফোলিও"], ad_spend_usd: ["Ad spend", "অ্যাড খরচ"], campaigns_run: ["Campaigns run", "ক্যাম্পেইন সংখ্যা"],
  niche: ["Primary niche", "প্রধান নিশ"], campaign_type: ["Campaign type", "ক্যাম্পেইনের ধরন"],
  nid_front: ["NID front side", "NID-এর সামনের দিক"], nid_back: ["NID back side", "NID-এর পেছনের দিক"],
  avatar: ["Marketer photo", "মার্কেটারের ছবি"], agency_logo: ["Agency logo", "এজেন্সির লোগো"], campaign_screenshot: ["Campaign screenshot", "ক্যাম্পেইনের স্ক্রিনশট"],
};

/** A clear sentence for failures that are not about one field. */
function formErrorText(err, t) {
  // A non-JSON reply (e.g. the web server's own "413 Request Entity Too Large" page) arrives as
  // PARSING_ERROR with the real HTTP code in originalStatus.
  const status = err?.status === "PARSING_ERROR" && err?.originalStatus === 413 ? 413 : err?.status;
  if (status === 429) return t("Too many attempts. Please wait a minute and try again.", "অনেকবার চেষ্টা হয়েছে। এক মিনিট পর আবার চেষ্টা করুন।");
  if (status === 413) return t("Your images are too large for the server. Use smaller JPG or PNG files (up to 5 MB each).", "ছবিগুলো অনেক বড়। ছোট JPG বা PNG (প্রতিটি ৫ MB পর্যন্ত) দিন।");
  if (status === "FETCH_ERROR" || status === "TIMEOUT_ERROR") return t("Could not reach Reseller Brain. Check your internet connection and try again.", "সার্ভারে পৌঁছানো যায়নি। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।");
  if (status === "PARSING_ERROR" || (typeof status === "number" && status >= 500 && !err?.data?.message)) {
    return t(`The server had a problem (error ${err?.originalStatus || status}). Please try again in a few minutes.`, `সার্ভারে সমস্যা হয়েছে (ত্রুটি ${err?.originalStatus || status})। কিছুক্ষণ পর আবার চেষ্টা করুন।`);
  }
  return err?.data?.message || t("Could not send your application.", "আবেদন পাঠানো যায়নি।");
}

/** Photo / logo / screenshot picker with preview. */
function ImagePick({ id, title, file, onFile, error, round }) {
  const { t } = usePartnerPrefs();
  const [preview, setPreview] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!file) { setPreview(""); return undefined; }
    const u = URL.createObjectURL(file);
    setPreview(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);
  return (
    <div>
      <span className={label}>{title}</span>
      <label htmlFor={id} className="flex cursor-pointer items-center gap-3 rounded-xl border-2 border-dashed border-slate-200 p-2.5 hover:border-teal-400 hover:bg-teal-50/40">
        {preview ? <img src={preview} alt="" className={`h-12 w-12 object-cover ${round ? "rounded-full" : "rounded-lg"}`} />
          : <span className={`grid h-12 w-12 place-items-center bg-slate-100 text-slate-400 ${round ? "rounded-full" : "rounded-lg"}`}><ImagePlus size={20} aria-hidden="true" /></span>}
        <span className="min-w-0 truncate text-[11px] text-slate-600">
          {busy ? t("Making the photo smaller…", "ছবি ছোট করা হচ্ছে…") : file ? file.name : t("JPG, PNG, WEBP · any size", "JPG, PNG, WEBP · যেকোনো সাইজ")}
        </span>
        <input id={id} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only"
          onChange={async (e) => {
            const picked = e.target.files?.[0] || null;
            if (!picked) { onFile(null, ""); return; }
            // Phone photos are often bigger than the server's 2 MB limit: shrink them first.
            setBusy(true);
            const f = await shrinkImage(picked);
            setBusy(false);
            if (f.size > UPLOAD_LIMIT_BYTES) {
              e.target.value = "";
              onFile(null, t("This image is too large. Please choose a smaller JPG or PNG.", "ছবিটি অনেক বড়। ছোট একটি JPG বা PNG দিন।"));
              return;
            }
            onFile(f, "");
          }} />
      </label>
      {error && <p className="mt-1 text-[11px] font-semibold text-rose-600">{error}</p>}
    </div>
  );
}

/** One side of the NID: a photo (made smaller here) or a PDF. */
function NidPick({ id, title, file, onFile, error }) {
  const { t } = usePartnerPrefs();
  const [busy, setBusy] = useState(false);
  const pick = async (e) => {
    const picked = e.target.files?.[0];
    if (!picked) return;
    setBusy(true);
    const ready = await readyToUpload(picked, { limit: 1.5 * 1024 * 1024 }); // all files of this form together must stay under the server's 8 MB
    setBusy(false);
    if (!ready) e.target.value = "";
    onFile(ready, ready ? "" : t("This file is larger than 1.5 MB. Take a photo, or choose a smaller PDF.", "ফাইলটি ১.৫ MB-এর বেশি। ছবি তুলে দিন, অথবা ছোট PDF দিন।"));
  };
  return (
    <div>
      <label htmlFor={id} className={`flex cursor-pointer items-center gap-3 rounded-xl border-2 border-dashed p-2.5 focus-within:ring-2 focus-within:ring-teal-500 hover:border-teal-400 ${file ? "border-teal-400 bg-white" : "border-slate-200 bg-white"}`}>
        <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-lg ${file ? "bg-teal-50 text-teal-600" : "bg-slate-100 text-slate-400"}`}>{busy ? <Loader2 size={20} className="animate-spin" /> : file ? <CheckCircle2 size={20} aria-hidden="true" /> : <ImagePlus size={20} aria-hidden="true" />}</span>
        <span className="min-w-0"><span className="block text-xs font-bold text-slate-700">{title} *</span><span className="block truncate text-[11px] text-slate-600">{file ? file.name : t("Photo or PDF", "ছবি বা PDF")}</span></span>
        <input id={id} type="file" accept={FILE_TYPES} onChange={pick} className="sr-only" />
      </label>
      {error && <p className="mt-1 text-[11px] font-semibold text-rose-600">{error}</p>}
    </div>
  );
}

function RegisterForm() {
  const { t, lang, toggleLang } = usePartnerPrefs();
  const [form, setForm] = useState(EMPTY);
  const [files, setFiles] = useState({ avatar: null, agency_logo: null, campaign_screenshot: null, nid_front: null, nid_back: null });
  const [errors, setErrors] = useState({});
  const [showPw, setShowPw] = useState(false);
  const [done, setDone] = useState(null);
  const [apply, { isLoading }] = useApplyAsPartnerMutation();
  const level = levelFor(form.ad_spend_usd, form.campaigns_run);
  const set = (k) => (e) => { setForm((f) => ({ ...f, [k]: e.target.value })); setErrors((x) => ({ ...x, [k]: undefined })); };
  const setFile = (k) => (f, err) => { setFiles((x) => ({ ...x, [k]: f })); setErrors((x) => ({ ...x, [k]: err || undefined })); };

  const submit = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => v !== "" && fd.append(k, v));
    Object.entries(files).forEach(([k, v]) => v && fd.append(k, v));
    try {
      const res = await apply(fd).unwrap();
      setDone(res?.data);
    } catch (err) {
      // Field errors from the server: shown under each field and listed by the button.
      const errs = err?.data?.errors && typeof err.data.errors === "object" ? err.data.errors : {};
      const fieldErrors = Object.fromEntries(
        Object.entries(errs).filter(([k]) => FIELD_ID[k]).map(([k, v]) => [k, Array.isArray(v) ? v[0] : String(v)])
      );
      if (Object.keys(fieldErrors).length) {
        setErrors(fieldErrors);
        document.getElementById(FIELD_ID[Object.keys(fieldErrors)[0]])?.focus();
        return;
      }
      setErrors({ form: formErrorText(err, t), reference: err?.data?.reference || null });
    }
  };
  const Err = ({ k }) => (errors[k] ? <p className="mt-1 text-[11px] font-semibold text-rose-600">{errors[k]}</p> : null);

  if (done) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-slate-200/80 bg-white p-8 text-center shadow-[0_4px_20px_-4px_rgba(15,23,42,0.06)]">
        <CheckCircle2 className="mx-auto h-14 w-14 text-teal-500" />
        {done.approved ? (
          // Admin → Settings → Auto approval is on for marketers.
          <>
            <h1 className="mt-3 text-xl font-extrabold text-slate-900">{t("Your partner account is ready!", "আপনার পার্টনার অ্যাকাউন্ট প্রস্তুত!")}</h1>
            <p className="mt-2 text-sm text-slate-600">
              {t("Sign in now with", "এখনই লগইন করুন")} <b>{done.email}</b> {t("and your password.", "ও আপনার পাসওয়ার্ড দিয়ে।")}
            </p>
          </>
        ) : (
          <>
            <h1 className="mt-3 text-xl font-extrabold text-slate-900">{t("Application received!", "আবেদন জমা হয়েছে!")}</h1>
            <p className="mt-2 text-sm text-slate-600">
              {t("Our team will review it and email you at", "আমাদের টিম যাচাই করে আপনাকে ইমেইল করবে")} <b>{done.email}</b>.
              {" "}{t("After approval, sign in with your email and password.", "অনুমোদনের পর ইমেইল ও পাসওয়ার্ড দিয়ে লগইন করুন।")}
            </p>
          </>
        )}
        {done.level && (
          <p className="mt-3 inline-block rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-bold text-teal-700">
            {t("Expected level:", "সম্ভাব্য লেভেল:")} {t(LEVEL_LABEL[done.level][0], LEVEL_LABEL[done.level][1])}
          </p>
        )}
        <div className="mt-6"><Link to="/login" className="rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-teal-700">{t("Go to sign in", "লগইন পেজে যান")}</Link></div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="mx-auto max-w-2xl space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.06)] sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-lg font-extrabold text-slate-900">{t("Partner Registration", "পার্টনার রেজিস্ট্রেশন")}</h1>
          <p className="text-xs text-slate-500">{t("Complete your profile & campaign experience", "আপনার প্রোফাইল ও ক্যাম্পেইন অভিজ্ঞতা দিন")}</p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${level === "pro" ? "bg-gradient-to-r from-teal-500 to-emerald-500 text-white" : "border border-amber-200 bg-amber-50 text-amber-800"}`} aria-live="polite">
          {level === "pro" ? "🏆 " : "⭐ "}{t(LEVEL_LABEL[level][0], LEVEL_LABEL[level][1])}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <ImagePick id="pr-avatar" title={t("Marketer Photo", "মার্কেটারের ছবি")} file={files.avatar} onFile={setFile("avatar")} error={errors.avatar} round />
        <ImagePick id="pr-logo" title={t("Agency Company Logo", "এজেন্সির লোগো")} file={files.agency_logo} onFile={setFile("agency_logo")} error={errors.agency_logo} />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="pr-name" className={label}>{t("Full Name *", "পূর্ণ নাম *")}</label>
          <input id="pr-name" value={form.name} onChange={set("name")} required maxLength={191} placeholder="Tanvir Ahmed" autoComplete="name" className={input} /><Err k="name" />
        </div>
        <div>
          <label htmlFor="pr-agency" className={label}>{t("Agency / Business name", "এজেন্সি / ব্যবসার নাম")}</label>
          <input id="pr-agency" value={form.business_name} onChange={set("business_name")} maxLength={191} placeholder="ScaleUp Growth Lab" autoComplete="organization" className={input} /><Err k="business_name" />
        </div>
        <div>
          <label htmlFor="pr-email" className={label}>{t("Email Address *", "ইমেইল *")}</label>
          <input id="pr-email" type="email" value={form.email} onChange={set("email")} required autoComplete="email" placeholder="marketer@example.com" className={input} /><Err k="email" />
        </div>
        <div>
          <label htmlFor="pr-pw" className={label}>{t("Password *", "পাসওয়ার্ড *")}</label>
          <div className="relative">
            <input id="pr-pw" type={showPw ? "text" : "password"} value={form.password} onChange={set("password")} required minLength={6} autoComplete="new-password" placeholder={t("At least 6 characters", "কমপক্ষে ৬ অক্ষর")} className={`${input} pr-10`} />
            <button type="button" onClick={() => setShowPw((v) => !v)} aria-label={showPw ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">{showPw ? <EyeOff size={16} /> : <Eye size={16} />}</button>
          </div><Err k="password" />
        </div>
        <div>
          <label htmlFor="pr-wa" className={label}>{t("WhatsApp Number *", "হোয়াটসঅ্যাপ নম্বর *")}</label>
          <input id="pr-wa" type="tel" inputMode="tel" value={form.whatsapp} onChange={set("whatsapp")} required placeholder="017XXXXXXXX" autoComplete="tel" className={input} /><Err k="whatsapp" />
        </div>
        <div>
          <label htmlFor="pr-fb" className={label}>{t("Facebook Page Link *", "ফেসবুক পেজ লিংক *")}</label>
          <input id="pr-fb" type="text" inputMode="url" autoCapitalize="none" value={form.facebook_page} onChange={set("facebook_page")} required placeholder="facebook.com/yourpage" className={input} /><Err k="facebook_page" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="pr-port" className={label}>{t("Portfolio Website", "পোর্টফোলিও ওয়েবসাইট")}</label>
          <input id="pr-port" type="text" inputMode="url" autoCapitalize="none" value={form.portfolio_url} onChange={set("portfolio_url")} placeholder={t("yourwebsite.com (optional)", "yourwebsite.com (ঐচ্ছিক)")} className={input} /><Err k="portfolio_url" />
        </div>
      </div>

      <div className="rounded-xl border border-teal-100 bg-teal-50/50 p-3.5">
        <p className="mb-2 text-xs font-extrabold text-teal-800">📈 {t("Campaign experience", "ক্যাম্পেইন অভিজ্ঞতা")}</p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="pr-spend" className={label}>{t("Total Ad Spend ($) *", "মোট অ্যাড খরচ ($) *")}</label>
            <input id="pr-spend" type="number" min="0" step="100" inputMode="decimal" value={form.ad_spend_usd} onChange={set("ad_spend_usd")} required placeholder="15000" className={input} /><Err k="ad_spend_usd" />
          </div>
          <div>
            <label htmlFor="pr-camps" className={label}>{t("Total Campaigns Run *", "মোট ক্যাম্পেইন *")}</label>
            <input id="pr-camps" type="number" min="0" step="1" inputMode="numeric" value={form.campaigns_run} onChange={set("campaigns_run")} required placeholder="120" className={input} /><Err k="campaigns_run" />
          </div>
          <div>
            <label htmlFor="pr-niche" className={label}>{t("Primary Niche *", "প্রধান নিশ *")}</label>
            <select id="pr-niche" value={form.niche} onChange={set("niche")} className={input}>{NICHES.map(([v, en, bn]) => <option key={v} value={v}>{t(en, bn)}</option>)}</select>
            <Err k="niche" />
          </div>
          <div>
            <label htmlFor="pr-type" className={label}>{t("Campaign Type *", "ক্যাম্পেইনের ধরন *")}</label>
            <select id="pr-type" value={form.campaign_type} onChange={set("campaign_type")} className={input}>{CAMPAIGN_TYPES.map(([v, en, bn]) => <option key={v} value={v}>{t(en, bn)}</option>)}</select>
            <Err k="campaign_type" />
          </div>
        </div>
        <p className="mt-2 text-[11px] text-slate-600">
          {t("Upper Level (Pro): $10,000+ ad spend or 100+ campaigns — 20% of admin profit. Mid Level: 15%.",
            "আপার লেভেল (প্রো): $১০,০০০+ অ্যাড খরচ বা ১০০+ ক্যাম্পেইন — অ্যাডমিন প্রফিটের ২০%। মিড লেভেল: ১৫%।")}
        </p>
      </div>

      <ImagePick id="pr-shot" title={t("Running Campaign Screenshot", "চলমান ক্যাম্পেইনের স্ক্রিনশট")} file={files.campaign_screenshot} onFile={setFile("campaign_screenshot")} error={errors.campaign_screenshot} />

      <fieldset className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
        <legend className="px-1 text-xs font-extrabold text-slate-800">🔒 {t("National ID card (NID)", "জাতীয় পরিচয়পত্র (NID)")}</legend>
        <p className="mb-2 text-[11px] text-slate-600">{t("Needed for approval. Only the ResellerBrain team can see it, never a dropshipper.", "অনুমোদনের জন্য দরকার। শুধু ResellerBrain টিম দেখতে পারে, ড্রপশিপার কখনো দেখবে না।")}</p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <NidPick id="pr-nid-front" title={t("Front side", "সামনের দিক")} file={files.nid_front} onFile={setFile("nid_front")} error={errors.nid_front} />
          <NidPick id="pr-nid-back" title={t("Back side", "পেছনের দিক")} file={files.nid_back} onFile={setFile("nid_back")} error={errors.nid_back} />
        </div>
      </fieldset>

      {/* Every problem, next to the button, so nothing is missed further up the form. */}
      {Object.keys(errors).some((k) => FIELD_ID[k] && errors[k]) && (
        <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
          <p className="font-bold">{t("Please fix these and send again:", "এগুলো ঠিক করে আবার পাঠান:")}</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-5 text-xs">
            {Object.entries(errors).filter(([k, v]) => FIELD_ID[k] && v).map(([k, v]) => (
              <li key={k}>
                <button type="button" className="text-left underline-offset-2 hover:underline" onClick={() => document.getElementById(FIELD_ID[k])?.focus()}>
                  <span className="font-semibold">{t(...FIELD_LABEL[k])}:</span> {v}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      {errors.form && (
        <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700">
          <p>{errors.form}</p>
          {errors.reference && !errors.form.includes(errors.reference) && (
            <p className="mt-1 text-xs font-normal">{t("Reference code", "রেফারেন্স কোড")}: <span className="select-all font-mono font-bold">{errors.reference}</span></p>
          )}
        </div>
      )}
      <button type="submit" disabled={isLoading} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 py-3 text-sm font-bold text-white shadow-md shadow-teal-600/20 hover:bg-teal-700 disabled:opacity-60">
        {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}{t("Create Partner Account →", "পার্টনার অ্যাকাউন্ট খুলুন →")}
      </button>
      <p className="text-center text-xs text-slate-600">
        {t("Already a partner?", "আগে থেকেই পার্টনার?")} <Link to="/login" className="font-bold text-teal-700 hover:underline">{t("Sign in", "লগইন করুন")}</Link>
        <button type="button" onClick={toggleLang} className="ml-3 rounded-lg border border-slate-200 px-2 py-0.5 font-bold text-slate-600 hover:bg-slate-50">🌐 {lang === "bn" ? "English" : "বাংলা"}</button>
      </p>
    </form>
  );
}

export default function PartnerRegister() {
  return (
    <PartnerPrefsProvider>
      <div className="font-partner min-h-dvh bg-slate-50 px-4 py-8 text-slate-900">
        <Link to="/" className="mx-auto mb-6 flex w-fit items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white p-1"><img src={RB_LOGO} alt="Reseller Brain" className="h-full w-full object-contain" /></span>
          <span className="text-lg font-extrabold tracking-tight">Reseller <span className="text-teal-600">Brain</span> <span className="text-xs font-semibold text-slate-500">· Partner Portal</span></span>
        </Link>
        <RegisterForm />
      </div>
    </PartnerPrefsProvider>
  );
}
