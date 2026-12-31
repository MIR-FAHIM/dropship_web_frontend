/* eslint-disable react/prop-types, react-refresh/only-export-components */
import { useMemo, useState } from "react";
import { BadgeCheck, CheckCircle2, Clock, Crown, DollarSign, Images, ShieldCheck, Wallet, ZoomIn } from "lucide-react";
import ImageViewer from "./ImageViewer";
import { Stars, imageUrl, makeT, money } from "./freelanceData";
import { CAMPAIGN_TYPES, NICHES, labelOf } from "../../pages/marketer_panel/partnerOptions";

/**
 * Ad experts on Hire Experts: labels, price box, screenshot gallery, card and details.
 * Used by the dropshipper panel, the expert's own panel (preview) and the admin panel.
 * The API sends a dropshipper only the first name, checked screenshots and the final price.
 */

export const PLATFORMS = { facebook: ["Facebook", "ফেসবুক"], google: ["Google", "গুগল"], tiktok: ["TikTok", "টিকটক"], youtube: ["YouTube", "ইউটিউব"] };
export const TRACKING = { pixel: ["Pixel", "পিক্সেল"], capi: ["Conversions API (CAPI)", "Conversions API (CAPI)"], server_side: ["Server-side tracking", "সার্ভার-সাইড ট্র্যাকিং"] };
export const CAPABILITIES = {
  product_angle: ["Product angle", "প্রোডাক্ট অ্যাঙ্গেল"], creative_strategy: ["Creative strategy", "ক্রিয়েটিভ স্ট্র্যাটেজি"], funnel: ["Funnel", "ফানেল"],
  tracking: ["Tracking setup", "ট্র্যাকিং সেটআপ"], retargeting: ["Retargeting", "রিটার্গেটিং"], full_plan: ["A to Z plan", "A to Z প্ল্যান"],
};
export const PROOF_KINDS = {
  spend: ["Ad spend & billing", "অ্যাড খরচ ও বিলিং"], result: ["Campaign results", "ক্যাম্পেইনের রেজাল্ট"], running: ["Running campaigns", "চলমান ক্যাম্পেইন"],
};
export const PROOF_CAMPAIGNS = { purchase: ["Purchase", "পারচেজ"], message: ["Message", "মেসেজ"] };
export const LEVELS = { pro: ["Upper Level", "আপার লেভেল"], mid: ["Mid Level", "মিড লেভেল"] };
export const METRICS = { spend_usd: ["Spend $", "খরচ $"], roas: ["ROAS", "ROAS"], cpa: ["Cost per result ৳", "প্রতি রেজাল্টে খরচ ৳"], ctr: ["CTR %", "CTR %"], results: ["Results", "রেজাল্ট"] };

export const pick = (map, key, lang) => map[key]?.[lang === "bn" ? 1 : 0] || key;
const number = (n, lang) => Number(n || 0).toLocaleString(lang === "bn" ? "bn-BD" : "en-US", { maximumFractionDigits: 2 });
export const usd = (n, lang) => `$${number(n, lang)}`;
export const taka = (n, lang) => (lang === "bn" ? `৳${number(n, lang)}` : money(n));

export function launchText(e, lang) {
  if (!e.launch_hours_max) return null;
  const range = e.launch_hours_min === e.launch_hours_max ? number(e.launch_hours_max, lang) : `${number(e.launch_hours_min, lang)}–${number(e.launch_hours_max, lang)}`;
  return lang === "bn" ? `${range} ঘণ্টায় শুরু` : `Starts in ${range} hours`;
}

export function LevelBadge({ level, lang }) {
  if (!level) return null;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${level === "pro" ? "bg-amber-100 text-gray-900" : "bg-sky-100 text-sky-800"}`}>
      {level === "pro" ? <Crown className="h-3 w-3" aria-hidden="true" /> : <BadgeCheck className="h-3 w-3" aria-hidden="true" />} {pick(LEVELS, level, lang)}
    </span>
  );
}

const Chip = ({ children }) => <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">{children}</span>;

/** "৳2,111" or "from ৳1,050" for steps. */
const feeShort = (price, lang) => {
  if (price.fee_model === "flat") return taka(price.fee, lang);
  const low = Math.min(...price.slabs.map((s) => s.fee));
  return lang === "bn" ? `${taka(low, lang)} থেকে` : `from ${taka(low, lang)}`;
};

/** Steps as text: "Up to $100", "$100 – $500", "Over $500". */
export const slabRange = (slabs, i, lang) => {
  const from = i > 0 ? slabs[i - 1].up_to_usd : null;
  const to = slabs[i].up_to_usd;
  if (to == null) return from == null ? (lang === "bn" ? "যেকোনো খরচ" : "Any ad spend") : (lang === "bn" ? `${usd(from, lang)}-এর বেশি` : `Over ${usd(from, lang)}`);
  if (from == null) return lang === "bn" ? `${usd(to, lang)} পর্যন্ত` : `Up to ${usd(to, lang)}`;
  return `${usd(from, lang)} – ${usd(to, lang)}`;
};

export function PriceBox({ price, lang = "bn" }) {
  const t = makeT(lang);
  if (!price) return null;
  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
        <p className="flex items-center gap-1 text-[11px] font-semibold text-slate-500"><DollarSign className="h-3.5 w-3.5 text-teal-600" />{t("Dollar rate", "ডলার রেট")}</p>
        <p className="text-lg font-extrabold text-slate-900 dark:text-slate-100">{taka(price.dollar_rate, lang)} <span className="text-xs font-semibold text-slate-500">/ $1</span></p>
      </div>
      <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
        <p className="flex items-center gap-1 text-[11px] font-semibold text-slate-500"><Wallet className="h-3.5 w-3.5 text-teal-600" />{t("Service charge", "সার্ভিস চার্জ")}</p>
        {price.fee_model === "flat" ? <p className="text-lg font-extrabold text-slate-900 dark:text-slate-100">{taka(price.fee, lang)}</p> : (
          <ul className="mt-1 space-y-0.5 text-xs text-slate-700 dark:text-slate-300">
            {price.slabs.map((s, i) => <li key={i} className="flex justify-between gap-2"><span>{slabRange(price.slabs, i, lang)}</span><b>{taka(s.fee, lang)}</b></li>)}
          </ul>
        )}
      </div>
    </div>
  );
}

export function MetricChips({ metrics, lang }) {
  return Object.entries(metrics || {}).map(([k, v]) => <Chip key={k}>{pick(METRICS, k, lang)}: {number(v, lang)}</Chip>);
}

/** One screenshot; opens large. `footer` holds the owner's or admin's buttons. */
export function ProofTile({ proof, lang, onZoom, footer }) {
  const title = proof.kind === "spend" ? (lang === "bn" ? `অ্যাড অ্যাকাউন্ট ${number(proof.account_no, lang)}` : `Ad account ${proof.account_no}`) : pick(PROOF_KINDS, proof.kind, lang);
  return (
    <figure className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
      <button type="button" onClick={() => onZoom({ src: imageUrl(proof.image), alt: title })} aria-label={title} className="group relative block aspect-video w-full cursor-zoom-in bg-slate-100 dark:bg-slate-800">
        <img src={imageUrl(proof.image)} alt={title} loading="lazy" className="h-full w-full object-cover" />
        <span className="absolute bottom-1.5 right-1.5 rounded-full bg-black/60 p-1 text-white group-hover:bg-black/80"><ZoomIn className="h-3.5 w-3.5" aria-hidden="true" /></span>
      </button>
      <figcaption className="space-y-1 p-2 text-[11px] text-slate-700 dark:text-slate-300">
        <span className="block font-bold">{title}</span>
        {proof.caption && <span className="block">{proof.caption}</span>}
        <span className="flex flex-wrap gap-1">
          {proof.campaign_type && <Chip>{pick(PROOF_CAMPAIGNS, proof.campaign_type, lang)}</Chip>}
          {proof.niche && <Chip>{labelOf(NICHES, proof.niche, lang)}</Chip>}
          <MetricChips metrics={proof.metrics} lang={lang} />
        </span>
        {footer}
      </figcaption>
    </figure>
  );
}

/** Screenshots in three groups. Results can be filtered by category when there is more than one. */
export function ProofGallery({ proofs, lang = "bn" }) {
  const t = makeT(lang);
  const [zoom, setZoom] = useState(null);
  const [niche, setNiche] = useState("");
  const niches = useMemo(() => [...new Set(proofs.filter((p) => p.kind === "result" && p.niche).map((p) => p.niche))], [proofs]);
  if (!proofs.length) return <p className="rounded-xl bg-slate-50 px-3 py-4 text-center text-xs text-slate-500 dark:bg-slate-800">{t("No screenshots yet.", "এখনো কোনো স্ক্রিনশট নেই।")}</p>;

  return (
    <div className="space-y-4">
      {Object.keys(PROOF_KINDS).map((kind) => {
        const all = proofs.filter((p) => p.kind === kind);
        const rows = kind === "result" && niche ? all.filter((p) => p.niche === niche) : all;
        if (!all.length) return null;
        return (
          <section key={kind}>
            <h3 className="mb-1.5 flex items-center gap-1 text-sm font-bold text-slate-900 dark:text-slate-100"><ShieldCheck className="h-4 w-4 text-emerald-600" />{pick(PROOF_KINDS, kind, lang)}</h3>
            {kind === "result" && niches.length > 1 && (
              <div className="mb-2 flex flex-wrap gap-1">
                {["", ...niches].map((n) => (
                  <button key={n} type="button" onClick={() => setNiche(n)} aria-pressed={niche === n}
                    className={`rounded-lg px-2 py-1 text-[11px] font-bold ${niche === n ? "bg-teal-600 text-white" : "bg-slate-100 text-slate-700"}`}>{n ? labelOf(NICHES, n, lang) : t("All", "সব")}</button>
                ))}
              </div>
            )}
            <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-2">{rows.map((p) => <ProofTile key={p.id} proof={p} lang={lang} onZoom={setZoom} />)}</div>
          </section>
        );
      })}
      {zoom && <ImageViewer {...zoom} onClose={() => setZoom(null)} />}
    </div>
  );
}

/** Papers an admin checked. The papers themselves are never shown. */
const TRUST = { nid: ["ID checked", "পরিচয় যাচাই করা"], meta: ["Meta certificate", "Meta সার্টিফিকেট"], business: ["Business papers", "ব্যবসার কাগজ আছে"] };
export function TrustBadges({ badges, lang = "bn" }) {
  if (!badges?.length) return null;
  return <span className="flex flex-wrap gap-1">{badges.map((b) => <span key={b} className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2 py-0.5 text-[11px] font-bold text-teal-800 ring-1 ring-teal-200"><CheckCircle2 className="h-3 w-3" aria-hidden="true" />{pick(TRUST, b, lang)}</span>)}</span>;
}

function ExpertHead({ expert: e, lang, big = false }) {
  const t = makeT(lang);
  const name = e.display_name || t("Your name", "আপনার নাম");
  return (
    <div className="flex items-start gap-3">
      <span className={`${big ? "h-14 w-14 text-xl" : "h-11 w-11 text-base"} grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-teal-500 to-emerald-600 font-extrabold text-white`} aria-hidden="true">{[...name][0]}</span>
      <div className="min-w-0 flex-1">
        <h2 className={`${big ? "text-lg" : "text-sm"} flex flex-wrap items-center gap-1.5 font-extrabold text-slate-900 dark:text-slate-100`}>{name}<LevelBadge level={e.level} lang={lang} /></h2>
        {e.full_name && <p className="break-words text-xs font-semibold text-slate-700 dark:text-slate-300">{e.full_name}</p>}
        <p className="text-xs text-slate-600 dark:text-slate-400">
          {t("Ad expert", "অ্যাড এক্সপার্ট")}{e.experience_years > 0 && ` · ${number(e.experience_years, lang)} ${t("years of experience", "বছরের অভিজ্ঞতা")}`}
        </p>
        <div className="mt-1 flex flex-wrap gap-1">{(e.platforms || []).map((p) => <Chip key={p}>{pick(PLATFORMS, p, lang)}</Chip>)}</div>
        {e.badges?.length > 0 && <div className="mt-1"><TrustBadges badges={e.badges} lang={lang} /></div>}
      </div>
      {e.spend_badge && (
        <span className="shrink-0 rounded-xl bg-emerald-50 px-2 py-1 text-center text-emerald-800 ring-1 ring-emerald-200">
          <b className="block text-sm leading-tight">{e.spend_badge}</b><span className="block text-[10px]">{t("ad spend", "অ্যাড খরচ")}</span>
        </span>
      )}
    </div>
  );
}

/** Card in the list. */
export function ExpertCard({ expert: e, lang = "bn", onOpen, footer, own }) {
  const t = makeT(lang);
  const Wrap = onOpen ? "button" : "div";
  return (
    <article className="flex flex-col rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
      <Wrap type={onOpen ? "button" : undefined} onClick={onOpen} className="block w-full flex-1 space-y-3 p-4 text-left">
        <ExpertHead expert={e} lang={lang} />
        <p className="text-xs font-semibold text-teal-700 dark:text-teal-400">{labelOf(CAMPAIGN_TYPES, e.campaign_type, lang)} · {labelOf(NICHES, e.niche, lang)}</p>
        <div className={`grid gap-2 text-xs ${own ? "" : "grid-cols-2"}`}>
          <div className="rounded-lg bg-slate-50 p-2 dark:bg-slate-800"><span className="block text-[10px] text-slate-500">{t("Dollar rate", "ডলার রেট")}</span><b className="text-slate-900 dark:text-slate-100">{e.price ? taka(e.price.dollar_rate, lang) : "—"}</b></div>
          {!own && <div className="rounded-lg bg-slate-50 p-2 dark:bg-slate-800"><span className="block text-[10px] text-slate-500">{t("Service charge", "সার্ভিস চার্জ")}</span><b className="text-slate-900 dark:text-slate-100">{e.price ? feeShort(e.price, lang) : "—"}</b></div>}
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-600 dark:text-slate-300">
          <Stars value={e.stats?.avg_rating ?? null} count={e.stats?.reviews} size={12} />
          {launchText(e, lang) && <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" />{launchText(e, lang)}</span>}
          {e.proof_count > 0 && <span className="inline-flex items-center gap-1"><Images className="h-3 w-3" />{number(e.proof_count, lang)} {t("proofs", "টি প্রুফ")}</span>}
        </div>
      </Wrap>
      {footer}
    </article>
  );
}

const TickList = ({ title, all, has, lang }) => (
  <section>
    <h3 className="mb-1.5 text-sm font-bold text-slate-900 dark:text-slate-100">{title}</h3>
    <ul className="grid grid-cols-1 gap-1 text-xs text-slate-700 dark:text-slate-300 min-[420px]:grid-cols-2">
      {Object.keys(all).filter((k) => has.includes(k)).map((k) => <li key={k} className="flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />{pick(all, k, lang)}</li>)}
    </ul>
  </section>
);

export function ExpertDetails({ expert: e, lang = "bn" }) {
  const t = makeT(lang);
  const facts = [
    [t("Best at", "যে ক্যাম্পেইনে দক্ষ"), labelOf(CAMPAIGN_TYPES, e.campaign_type, lang)],
    [t("Category", "ক্যাটাগরি"), labelOf(NICHES, e.niche, lang)],
    [t("Launch time", "শুরু হতে সময়"), launchText(e, lang) || "—"],
    [t("Smallest budget", "সর্বনিম্ন বাজেট"), e.min_daily_budget_usd ? `${usd(e.min_daily_budget_usd, lang)} / ${t("day", "দিন")}` : "—"],
  ];
  return (
    <article className="space-y-5">
      <ExpertHead expert={e} lang={lang} big />
      <PriceBox price={e.price} lang={lang} />
      <dl className="grid grid-cols-2 gap-2">
        {facts.map(([k, v]) => <div key={k} className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800"><dt className="text-[11px] text-slate-500">{k}</dt><dd className="text-xs font-bold text-slate-900 dark:text-slate-100">{v}</dd></div>)}
      </dl>
      <p className="flex flex-wrap items-center gap-3 text-xs text-slate-700 dark:text-slate-300"><Stars value={e.stats?.avg_rating ?? null} count={e.stats?.reviews} /><span>{number(e.stats?.completed, lang)} {t("jobs completed", "টি কাজ সম্পন্ন")}</span></p>
      {e.capabilities?.length > 0 && <TickList title={t("What you get", "যা যা পাবেন")} all={CAPABILITIES} has={e.capabilities} lang={lang} />}
      {e.tracking?.length > 0 && <TickList title={t("Tracking the expert can set up", "যে ট্র্যাকিং সেটআপ করতে পারে")} all={TRACKING} has={e.tracking} lang={lang} />}
      {e.scaling_note && <section><h3 className="mb-1 text-sm font-bold text-slate-900 dark:text-slate-100">{t("How the budget grows", "বাজেট যেভাবে বাড়বে")}</h3><p className="whitespace-pre-line text-xs text-slate-700 dark:text-slate-300">{e.scaling_note}</p></section>}
      <ProofGallery proofs={e.proofs || []} lang={lang} />
      <p className="rounded-xl border border-teal-200 bg-teal-50 px-3 py-2.5 text-xs text-gray-900">{t(
        "All talks and payments go through ResellerBrain. Do not pay anyone directly.",
        "কথা ও পেমেন্ট সবই ResellerBrain-এর মাধ্যমে হবে। সরাসরি কাউকে টাকা দেবেন না।")}</p>
    </article>
  );
}
