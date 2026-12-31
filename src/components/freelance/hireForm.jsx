/* eslint-disable react/prop-types, react-refresh/only-export-components */
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ExternalLink, Loader2, PlayCircle, RefreshCw, Search, X } from "lucide-react";
import ImageViewer from "./ImageViewer";
import { PLATFORMS, pick, usd, taka } from "./adExpert";
import { imageUrl, makeT } from "./freelanceData";
import { NICHES, labelOf } from "../../pages/marketer_panel/partnerOptions";

/**
 * The full hire form for ad experts: the fields (dropshipper sends it, admin edits it or fills it in for an older request) and the read-only view.
 * Same fields and rules as App\Service\HireForm on the API.
 */
export const CAMPAIGNS = { purchase: ["Purchase", "পারচেজ (ওয়েবসাইটে অর্ডার)"], message: ["Message", "মেসেজ (ইনবক্সে অর্ডার)"] };
export const VIDEOS = { product: ["Use the product's video", "প্রোডাক্টের ভিডিও ব্যবহার হবে"], link: ["Own video (link)", "আমার ভিডিও আছে (লিংক)"], needed: ["A video must be made", "ভিডিও বানাতে হবে"] };
export const EXPERIENCE = { none: ["Never ran ads", "আগে অ্যাড চালাইনি"], little: ["A few times / boosted posts", "কয়েকবার চালিয়েছি / বুস্ট করেছি"], regular: ["Runs ads regularly", "নিয়মিত চালাই"] };

/** The dropshipper fills the form in three small parts; "brief" and the time to talk are on the last one. */
export const FORM_PARTS = [
  { title: "আপনার পেজ", fields: ["campaign", "platform", "page_link", "website_url"] },
  { title: "প্রোডাক্ট", fields: ["category", "product_id", "sourcing_id", "video", "video_link"] },
  { title: "বাজেট", fields: ["daily_budget_usd", "days", "experience", "experience_note", "brief", "budget_note", "preferred_time"] },
];

/** What is still missing in one part, before the API checks the whole form. */
export function checkPart(part, v, expert) {
  const min = Math.max(1, Number(expert?.min_daily_budget_usd) || 1);
  const all = [
    { page_link: !v.page_link?.trim() && "আপনার পেজের লিংক দিন।", website_url: v.campaign === "purchase" && !v.website_url?.trim() && "পারচেজ ক্যাম্পেইনের জন্য ওয়েবসাইটের লিংক দিন, অথবা মেসেজ ক্যাম্পেইন বাছাই করুন।" },
    {
      category: !v.category && "প্রোডাক্টের ধরন বাছাই করুন।", product_id: !v.product_id && !v.sourcing_id && "একটি প্রোডাক্ট বাছাই করুন।",
      video: !v.video && "ভিডিও কোথা থেকে আসবে, বাছাই করুন।", video_link: v.video === "link" && !v.video_link?.trim() && "ভিডিওর লিংক দিন।",
    },
    { daily_budget_usd: !(Number(v.daily_budget_usd) >= min) && `দৈনিক বাজেট কমপক্ষে ${usd(min, "bn")} দিন।`, days: !(Number(v.days) >= 1 && Number(v.days) <= 90) && "১ থেকে ৯০ দিনের মধ্যে দিন।" },
  ][part];
  return Object.fromEntries(Object.entries(all).filter(([, text]) => text));
}

export const emptyDetails = (expert) => ({
  platform: expert?.platforms?.[0] || "facebook", campaign: "message", page_link: "", website_url: "", category: "", product_id: null, sourcing_id: "",
  video: "", video_link: "", daily_budget_usd: expert?.min_daily_budget_usd || "", days: 7, experience: "none", experience_note: "",
});

/** For an admin who fills the form of a request that has none: nothing the dropshipper did not say. */
export const blankDetails = { platform: "facebook", campaign: "message", page_link: "", website_url: "", category: "", product_id: null, sourcing_id: "", video: "", video_link: "", daily_budget_usd: "", days: "", experience: "", experience_note: "", dollar_rate: "", service_charge: "", service_charge_percent: "" };

/** What an expert will ask for, when an admin saved the form without it. */
export const missingDetails = (d) => (!d ? [] : [!d.page_link && "page link", !d.product_name && "product", !d.video && "video"].filter(Boolean));

/** Ad cost + service charge, the same sum as the API. fee null: not known before an expert is chosen. */
export function estimateFor(price, daily, days) {
  const total = Math.round(Number(daily) * Number(days) * 100) / 100;
  if (!price || !(total > 0)) return null;
  let fee = price.fee;
  for (const s of price.slabs || []) {
    fee = s.fee;
    if (s.up_to_usd == null || total <= s.up_to_usd) break;
  }
  const ads = Math.ceil(Math.round(total * price.dollar_rate * 100) / 100);
  return { usd: total, rate: price.dollar_rate, ad_cost: ads, fee, total: ads + (fee || 0) };
}

export function EstimateBox({ estimate, lang = "bn", title }) {
  const t = makeT(lang);
  if (!estimate) return null;
  return (
    <div className="rounded-xl border border-teal-200 bg-white p-3 text-xs text-gray-700">
      <p className="mb-1 font-bold text-gray-900">{title || t("Estimated total", "আনুমানিক মোট খরচ")}</p>
      <p className="flex justify-between"><span>{t("Ad cost", "অ্যাড খরচ")} ({usd(estimate.usd, lang)}{estimate.rate ? ` × ${taka(estimate.rate, lang)}` : ""})</span><span>{taka(estimate.ad_cost, lang)}</span></p>
      <p className="flex justify-between"><span>{t("Service charge", "সার্ভিস চার্জ")}</span><span>{estimate.fee == null ? "set by the expert" : taka(estimate.fee, lang)}</span></p>
      <p className="mt-1 flex justify-between border-t border-gray-100 pt-1 text-sm font-extrabold text-gray-900"><span>{t("Total", "মোট")}</span><span>{taka(estimate.total, lang)}</span></p>
    </div>
  );
}

const field = "mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900";
const label = "block text-xs font-semibold text-gray-700";
const Hint = ({ children }) => <span className="mt-1 block text-[11px] font-normal text-gray-600">{children}</span>;
const Err = ({ text }) => (text ? <span className="mt-1 block text-[11px] font-semibold text-rose-600">{text}</span> : null);

/** Search and choose one product. useProducts: the search query hook of the panel. */
function ProductPicker({ chosen, onChoose, useProducts, lang }) {
  const t = makeT(lang);
  const [text, setText] = useState("");
  const [query, setQuery] = useState("");
  useEffect(() => {
    const id = window.setTimeout(() => setQuery(text.trim()), 400);
    return () => window.clearTimeout(id);
  }, [text]);
  const { data, isFetching } = useProducts(query, { skip: !!chosen });
  const rows = data?.data?.products || [];
  if (chosen) {
    return (
      <div className="mt-1 flex items-center gap-2.5 rounded-lg border border-teal-300 bg-white p-2">
        {chosen.image && <img src={imageUrl(chosen.image)} alt="" className="h-10 w-10 rounded object-cover" />}
        <span className="min-w-0 flex-1 text-xs font-semibold text-gray-900">{chosen.name}</span>
        <button type="button" onClick={() => onChoose(null)} aria-label={t("Change product", "প্রোডাক্ট বদলান")} className="p-1.5 text-gray-500 hover:text-rose-600"><X className="h-4 w-4" /></button>
      </div>
    );
  }
  return (
    <div className="mt-1 rounded-lg border border-gray-300 bg-white">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <input type="search" value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} placeholder={t("Product name or code", "প্রোডাক্টের নাম বা কোড")}
          aria-label={t("Search products", "প্রোডাক্ট খুঁজুন")} className="w-full rounded-lg py-2 pl-9 pr-8 text-sm text-gray-900 outline-none" />
        {isFetching && <Loader2 className="absolute right-2.5 top-1/2 -mt-2 h-4 w-4 animate-spin text-gray-400" />}
      </div>
      <ul className="max-h-48 overflow-y-auto border-t border-gray-100">
        {rows.length === 0 && !isFetching && <li className="px-3 py-3 text-center text-xs text-gray-500">{t("No product found.", "কোনো প্রোডাক্ট পাওয়া যায়নি।")}</li>}
        {rows.map((p) => (
          <li key={p.id}>
            <button type="button" onClick={() => onChoose(p)} className="flex w-full items-center gap-2.5 px-2.5 py-1.5 text-left hover:bg-teal-50">
              {p.image ? <img src={imageUrl(p.image)} alt="" loading="lazy" className="h-9 w-9 shrink-0 rounded object-cover" /> : <span className="h-9 w-9 shrink-0 rounded bg-gray-100" />}
              <span className="min-w-0 flex-1 text-xs text-gray-800">{p.name}</span>
              {p.has_video && <PlayCircle className="h-4 w-4 shrink-0 text-teal-600" aria-label={t("Has a video", "ভিডিও আছে")} />}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * All fields. value: the details object, onChange: its state setter. product: the chosen product row (name, image, has_video).
 * sourcing: open sourcing requests, or null where they can not be changed (admin).
 * part: show only this part (index in FORM_PARTS); without it everything shows. tips: short help under the fields.
 * admin: { normal, base } dollar rates of the expert (or {}), price and own: their normal price and their own part of it.
 *   Only the budget is a must, and the rate and service charge of this job can be set.
 */
export function HireFields({ value: v, onChange, product, onProduct, errors, expert, useProducts, sourcing, onRefreshSourcing, lang = "bn", part, tips = false, admin = null }) {
  const t = makeT(lang);
  const [other, setOther] = useState(!!v.sourcing_id);
  const put = (patch) => onChange((s) => ({ ...s, ...patch }));
  const set = (k) => (e) => put({ [k]: e.target.value });
  const choose = (p) => {
    onProduct(p);
    put({ product_id: p?.id || null, sourcing_id: "", video: p?.has_video ? "product" : v.video === "product" ? "" : v.video });
  };
  const radios = (name, map, keys = Object.keys(map)) => (
    <div className="mt-1 flex flex-wrap gap-1.5" role="radiogroup">
      {keys.map((k) => (
        <button key={k} type="button" role="radio" aria-checked={v[name] === k} onClick={() => put({ [name]: k })}
          className={`rounded-lg px-3 py-2 text-xs font-bold ${v[name] === k ? "bg-teal-600 text-white" : "border border-gray-300 bg-white text-gray-700 hover:bg-gray-50"}`}>{pick(map, k, lang)}</button>
      ))}
    </div>
  );
  const platforms = expert?.platforms?.length ? expert.platforms : [v.platform];
  const shows = (p) => part === undefined || part === p;
  const must = admin ? "" : " *";
  const rate = Number(v.dollar_rate) || 0;
  const filled = (x) => x !== "" && x != null; // 0 is a charge too
  const [byPercent, setByPercent] = useState(filled(v.service_charge_percent));
  const chargeKey = byPercent ? "service_charge_percent" : "service_charge";
  const jobAds = estimateFor({ slabs: [], fee: 0, dollar_rate: rate || expert?.price?.dollar_rate || 0 }, v.daily_budget_usd, v.days)?.ad_cost;
  let charge = null;
  if (filled(v[chargeKey])) charge = byPercent ? Math.ceil(Math.round((jobAds || 0) * Number(v[chargeKey])) / 100) : Number(v[chargeKey]);
  let price = admin && rate > 0 ? { fee: null, slabs: [], ...expert?.price, dollar_rate: rate } : expert?.price;
  if (admin && price && charge != null) price = { ...price, fee: charge, slabs: [] };
  const normalFee = admin ? estimateFor(expert?.price, v.daily_budget_usd, v.days)?.fee : null;
  const ownFee = admin ? estimateFor(admin.own, v.daily_budget_usd, v.days)?.fee : null;

  return (
    <div className="space-y-3">
      {shows(0) && <>
      <div className={label}>{t("Campaign", "কী ধরনের ক্যাম্পেইন?")} *{radios("campaign", CAMPAIGNS)}
        {tips && <Hint>{v.campaign === "purchase" ? "কাস্টমার আপনার ওয়েবসাইটে নিজেই অর্ডার করে। ওয়েবসাইট না থাকলে মেসেজ বাছাই করুন।" : "কাস্টমার আপনার ইনবক্সে মেসেজ দেয়। দ্রুত উত্তর দিলে বেশি অর্ডার পাবেন।"}</Hint>}<Err text={errors.campaign} /></div>
      {platforms.length > 1 && <div className={label}>{t("Platform", "কোথায় অ্যাড চলবে?")} *{radios("platform", PLATFORMS, platforms)}<Err text={errors.platform} /></div>}
      <label className={label}>{t("Page link", "আপনার পেজের লিংক")}{must}
        <input type="text" inputMode="url" value={v.page_link || ""} onChange={set("page_link")} maxLength={300} placeholder="facebook.com/yourpage" aria-invalid={!!errors.page_link} className={field} />
        {tips && <Hint>ফোনে আপনার পেজ খুলে ⋯ চাপুন, তারপর Copy link। পেজের পাসওয়ার্ড কখনো দেবেন না।</Hint>}<Err text={errors.page_link} />
      </label>
      <label className={label}>{t("Website link", "ওয়েবসাইটের লিংক")} {v.campaign === "purchase" && !admin ? "*" : t("(optional)", "(ঐচ্ছিক)")}
        <input type="text" inputMode="url" value={v.website_url || ""} onChange={set("website_url")} maxLength={300} placeholder="yourshop.com" aria-invalid={!!errors.website_url} className={field} />
        {v.campaign === "purchase" && !errors.website_url && <span className="mt-0.5 block font-normal text-gray-500">{t("Needed for a Purchase campaign.", "পারচেজ ক্যাম্পেইনের জন্য ওয়েবসাইট লাগবে।")}</span>}
        <Err text={errors.website_url} />
      </label>
      </>}
      {shows(1) && <>
      <label className={label}>{t("Category", "প্রোডাক্টের ধরন")}{must}
        <select value={v.category || ""} onChange={set("category")} className={field}>
          <option value="">{t("Choose…", "বাছাই করুন…")}</option>
          {NICHES.map(([k]) => <option key={k} value={k}>{labelOf(NICHES, k, lang)}</option>)}
        </select><Err text={errors.category} />
      </label>

      <div className={label}>{t("Product", "কোন প্রোডাক্টের অ্যাড?")}{must}
        {tips && !product && !other && <Hint>একটি প্রোডাক্ট দিয়ে শুরু করুন। স্টক আছে এবং লাভ ভালো, এমনটি বাছুন।</Hint>}
        {other && sourcing ? (
          <>
            <select value={v.sourcing_id || ""} onChange={set("sourcing_id")} aria-label={t("Sourcing request", "সোর্সিং রিকোয়েস্ট")} className={field}>
              <option value="">{sourcing.length ? t("Choose your sourcing request…", "আপনার সোর্সিং রিকোয়েস্ট বাছাই করুন…") : t("No sourcing request yet", "এখনো কোনো সোর্সিং রিকোয়েস্ট নেই")}</option>
              {sourcing.map((s) => <option key={s.id} value={s.id}>{s.product_name}</option>)}
            </select>
            <span className="mt-1 flex flex-wrap items-center gap-3 font-normal">
              <Link to="/app/sourcing-request" target="_blank" rel="noopener" className="inline-flex items-center gap-1 font-bold text-teal-700 underline"><ExternalLink className="h-3 w-3" />{t("Send a sourcing request", "নতুন সোর্সিং রিকোয়েস্ট পাঠান")}</Link>
              <button type="button" onClick={onRefreshSourcing} className="inline-flex items-center gap-1 font-bold text-gray-700 underline"><RefreshCw className="h-3 w-3" />{t("Refresh", "তালিকা আপডেট")}</button>
            </span>
          </>
        ) : v.sourcing_id && !sourcing ? <span className="mt-1 block rounded-lg bg-gray-50 px-3 py-2 text-sm font-normal text-gray-800">{v.product_name} ({t("sourcing request", "সোর্সিং রিকোয়েস্ট")})</span>
          : <ProductPicker chosen={product} onChoose={choose} useProducts={useProducts} lang={lang} />}
        {sourcing && (
          <button type="button" onClick={() => { setOther(!other); if (!other) onProduct(null); put({ product_id: null, sourcing_id: "", video: v.video === "product" ? "" : v.video }); }} className="mt-1 text-[11px] font-bold text-teal-700 underline">
            {other ? t("Choose from our products", "আমাদের প্রোডাক্ট থেকে বাছাই করুন") : t("My product is not in the list", "আমার প্রোডাক্ট তালিকায় নেই")}
          </button>
        )}
        <Err text={errors.product_id || errors.sourcing_id} />
      </div>

      <div className={label}>{t("Video for the ad", "অ্যাডের ভিডিও")}{must}
        {product && !product.has_video && <span className="block font-normal text-gray-500">{t("This product has no video.", "এই প্রোডাক্টের কোনো ভিডিও নেই।")}</span>}
        {radios("video", VIDEOS, product?.has_video ? ["product", "link", "needed"] : ["link", "needed"])}
        {v.video === "link" && <input type="text" inputMode="url" value={v.video_link || ""} onChange={set("video_link")} maxLength={500} placeholder="YouTube / Google Drive / Facebook" aria-label={t("Video link", "ভিডিও লিংক")} className={field} />}
        {tips && v.video === "needed" && <Hint>ভিডিও কীভাবে হবে, ResellerBrain আপনার সাথে কথা বলে ঠিক করবে।</Hint>}
        {tips && v.video === "link" && <Hint>ড্রাইভের লিংক হলে “Anyone with the link” চালু রাখুন।</Hint>}
        <Err text={errors.video || errors.video_link} />
      </div>
      </>}
      {shows(2) && <>

      <div className="grid grid-cols-2 gap-3">
        <label className={label}>{t("Daily budget ($)", "দৈনিক বাজেট ($)")} *
          <input type="number" inputMode="decimal" min={admin ? "0.01" : expert?.min_daily_budget_usd || 1} max="1000" step={admin ? "0.01" : "0.5"} value={v.daily_budget_usd ?? ""} onChange={set("daily_budget_usd")} aria-invalid={!!errors.daily_budget_usd} className={field} />
          {expert?.min_daily_budget_usd > 0 && <span className="mt-0.5 block font-normal text-gray-500">{t("At least", "কমপক্ষে")} {usd(expert.min_daily_budget_usd, lang)}</span>}
          <Err text={errors.daily_budget_usd} />
        </label>
        <label className={label}>{t("How many days", "কত দিন চলবে")} *
          <input type="number" inputMode="numeric" min="1" max="90" value={v.days ?? ""} onChange={set("days")} className={field} /><Err text={errors.days} />
        </label>
      </div>
      {tips && <Hint>নতুন প্রোডাক্ট হলে অল্প বাজেটে ৫–৭ দিন চালিয়ে দেখুন। রেজাল্ট ভালো হলে পরে বাড়াতে পারবেন।</Hint>}
      {admin && (
        <label className={label}>Rate for this job: ৳ per dollar
          <input type="number" inputMode="decimal" min="1" max="1000" step="0.01" value={v.dollar_rate ?? ""} onChange={set("dollar_rate")} placeholder={admin.normal ? `Normal rate: ${admin.normal}` : "The expert's normal rate"} aria-invalid={!!errors.dollar_rate} className={field} />
          <Hint>This is the final rate the dropshipper gives. Empty: the normal rate{admin.normal ? ` (${taka(admin.normal, "en")})` : ""}. The marketer does not see it.</Hint>
          {admin.base > 0 && rate > 0 && (rate < admin.base
            ? <span className="mt-1 block text-[11px] font-semibold text-rose-600">The expert gets {taka(admin.base, "en")} per dollar, so this rate is too low for them.</span>
            : <Hint>The expert gets {taka(admin.base, "en")}, ResellerBrain keeps {taka(Math.round((rate - admin.base) * 100) / 100, "en")} per dollar.</Hint>)}
          <Err text={errors.dollar_rate} />
        </label>
      )}
      {admin && (
        <div className={label}>Service charge for this job
          <div className="flex items-start gap-1.5">
            <input type="number" inputMode="decimal" min="0" max={byPercent ? 100 : 1000000} step={byPercent ? "0.01" : "1"} value={v[chargeKey] ?? ""} onChange={set(chargeKey)} aria-label={byPercent ? "Service charge in percent of the ad cost" : "Service charge in taka"}
              placeholder={normalFee != null ? `Normal charge: ৳${normalFee}` : "The expert's normal charge"} aria-invalid={!!errors[chargeKey]} className={field} />
            <div className="mt-1 flex shrink-0 gap-1" role="radiogroup" aria-label="Taka or percent">
              {[["৳", false], ["%", true]].map(([l, p]) => (
                <button key={l} type="button" role="radio" aria-checked={byPercent === p} aria-label={p ? "Percent of the ad cost" : "Taka"} onClick={() => { if (p !== byPercent) { setByPercent(p); put({ service_charge: "", service_charge_percent: "" }); } }}
                  className={`w-11 rounded-lg px-3 py-2 text-sm font-bold ${byPercent === p ? "bg-teal-600 text-white" : "border border-gray-300 bg-white text-gray-700 hover:bg-gray-50"}`}>{l}</button>
              ))}
            </div>
          </div>
          {byPercent && <Hint>{charge != null && jobAds ? `${v[chargeKey]}% of the ad cost ${taka(jobAds, "en")} = ${taka(charge, "en")}. It changes with the budget, days and rate.` : "Percent of the ad cost (dollars × rate). It changes with the budget, days and rate."}</Hint>}
          <Hint>Write 0 for no service charge. Empty: the normal charge{normalFee != null ? ` (${taka(normalFee, "en")})` : ""}.</Hint>
          {charge != null && ownFee != null && <Hint>{charge < ownFee ? `The expert normally gets ${taka(ownFee, "en")}. In this job they get ${taka(charge, "en")}, so tell them.` : `The expert gets ${taka(ownFee, "en")}, ResellerBrain keeps ${taka(Math.round((charge - ownFee) * 100) / 100, "en")}.`}</Hint>}
          <Err text={errors[chargeKey]} />
        </div>
      )}
      <EstimateBox estimate={estimateFor(price, v.daily_budget_usd, v.days)} lang={lang} title={admin ? "The dropshipper gives" : undefined} />
      {tips && <Hint>এখন কিছু কাটা হবে না। এক্সপার্ট রাজি হলে আপনি মোট খরচ দেখে সম্মতি দেবেন, তখন এই টাকা ওয়ালেটে থাকতে হবে।</Hint>}

      <div className={label}>{t("Experience with ads", "আগে অ্যাড চালিয়েছেন?")}{must}{radios("experience", EXPERIENCE)}
        {v.experience && v.experience !== "none" && <input value={v.experience_note || ""} onChange={set("experience_note")} maxLength={500} placeholder={t("What was the result? (optional)", "কেমন রেজাল্ট পেয়েছিলেন? (ঐচ্ছিক)")} aria-label={t("Result", "রেজাল্ট")} className={field} />}
      </div>
      </>}
    </div>
  );
}

const Out = ({ href }) => <a href={href} target="_blank" rel="noopener noreferrer" className="break-all font-semibold text-teal-700 underline">{href}</a>;

/** The form as text. Fields the API left out (links, for an expert who has not accepted yet) show a short note. */
export function HireDetails({ details: d, lang = "bn", viewer, ended }) {
  const t = makeT(lang);
  if (!d) return null;
  const locked = viewer === "freelancer" && !("page_link" in d);
  const rows = [
    [t("Campaign", "ক্যাম্পেইন"), `${pick(CAMPAIGNS, d.campaign, lang)} · ${pick(PLATFORMS, d.platform, lang)}`],
    d.category && [t("Category", "ক্যাটাগরি"), labelOf(NICHES, d.category, lang)],
    [t("Budget", "বাজেট"), `${usd(d.daily_budget_usd, lang)} × ${d.days.toLocaleString(lang === "bn" ? "bn-BD" : "en-US")} ${t("days", "দিন")} = ${usd(d.daily_budget_usd * d.days, lang)}`],
    d.video && [t("Video", "ভিডিও"), d.video_link ? <Out href={d.video_link} /> : pick(VIDEOS, d.video, lang)],
    !locked && d.page_link && [t("Page", "পেজ"), <Out key="p" href={d.page_link} />],
    !locked && d.website_url && [t("Website", "ওয়েবসাইট"), <Out key="w" href={d.website_url} />],
    d.experience && [t("Experience", "অভিজ্ঞতা"), `${pick(EXPERIENCE, d.experience, lang)}${d.experience_note ? ` — ${d.experience_note}` : ""}`],
  ].filter(Boolean);
  return (
    <div className="mt-3 rounded-lg border border-gray-100 p-3">
      <dl className="grid grid-cols-1 gap-x-4 gap-y-2 text-xs sm:grid-cols-2">
        {rows.map(([k, val]) => <div key={k}><dt className="text-gray-500">{k}</dt><dd className="font-semibold text-gray-900">{val}</dd></div>)}
      </dl>
      {locked && <p className="mt-2 text-[11px] text-gray-500">🔒 {ended ? t("The job has ended, so the page and video links are hidden.", "কাজ শেষ, তাই পেজ ও ভিডিওর লিংক আর দেখা যাবে না।") : t("The page and video links show after you accept.", "কাজ গ্রহণ করলে পেজ ও ভিডিওর লিংক দেখা যাবে।")}</p>}
    </div>
  );
}

/** Product to advertise. With description, pictures and videos when the API sends them. */
export function JobProduct({ product: p, lang = "bn" }) {
  const t = makeT(lang);
  const [zoom, setZoom] = useState(null);
  const [more, setMore] = useState(false);
  if (!p) return null;
  const text = p.description ? new DOMParser().parseFromString(p.description.replace(/<(br|\/p|\/li|\/div)[^>]*>/gi, "\n"), "text/html").body.textContent.trim() : "";
  return (
    <div className="mt-3 rounded-lg border border-gray-100 p-3 text-xs">
      <div className="flex items-center gap-3">
        {p.image && <button type="button" onClick={() => setZoom(imageUrl(p.image))} aria-label={t("Open image", "ছবি বড় করে দেখুন")} className="shrink-0 cursor-zoom-in"><img src={imageUrl(p.image)} alt="" className="h-14 w-14 rounded object-cover" /></button>}
        <div><p className="text-gray-500">{t("Product", "প্রোডাক্ট")}</p><p className="font-semibold text-gray-900">{p.name}</p>{p.sourcing && <p className="text-gray-600">{t("From a sourcing request", "সোর্সিং রিকোয়েস্ট থেকে")}</p>}</div>
      </div>
      {text && (
        <>
          <p className={`mt-2 whitespace-pre-line text-gray-700 ${more ? "" : "line-clamp-4"}`}>{text}</p>
          {text.length > 220 && <button type="button" onClick={() => setMore(!more)} className="font-bold text-teal-700 underline">{more ? t("Less", "কম দেখুন") : t("Read all", "সব পড়ুন")}</button>}
        </>
      )}
      {p.images?.length > 1 && <div className="mt-2 flex flex-wrap gap-1.5">{p.images.map((src) => <button key={src} type="button" onClick={() => setZoom(imageUrl(src))} aria-label={t("Open image", "ছবি বড় করে দেখুন")} className="cursor-zoom-in"><img src={imageUrl(src)} alt="" loading="lazy" className="h-12 w-12 rounded object-cover" /></button>)}</div>}
      {p.videos?.length > 0 && <div className="mt-2 flex flex-wrap gap-2">{p.videos.map((x, i) => <a key={x.url} href={x.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded-lg bg-teal-50 px-2.5 py-1.5 font-bold text-teal-800 hover:bg-teal-100"><PlayCircle className="h-4 w-4" />{t("Video", "ভিডিও")} {i + 1}</a>)}</div>}
      {zoom && <ImageViewer src={zoom} onClose={() => setZoom(null)} />}
    </div>
  );
}
