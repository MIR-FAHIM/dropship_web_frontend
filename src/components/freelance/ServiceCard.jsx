/* eslint-disable react/prop-types */
import { CheckCircle2, Clock, PlayCircle, ShieldCheck, Users } from "lucide-react";
import { Stars, imageUrl, makeT, money, skillLabel } from "./freelanceData";

/**
 * A partner's service as dropshippers see it.
 *  - ServiceCard: 16:9 mockup, title, short description, rating + completed orders.
 *  - ServiceDetails: mockup, title, long description, ad-account proof, YouTube video, stats.
 * Used as a live preview in the partner panel now; the dropshipper marketplace uses the same pieces later.
 */

const bn = (n) => Number(n || 0).toLocaleString("bn-BD");

export function ServiceCard({ service, lang = "bn", onOpen, footer }) {
  const t = makeT(lang);
  const s = service.stats || {};
  const num = lang === "bn" ? bn : (n) => Number(n || 0).toLocaleString("en-US");
  const Wrap = onOpen ? "button" : "div";

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
      <Wrap type={onOpen ? "button" : undefined} onClick={onOpen} className="block w-full text-left">
        <div className="relative aspect-video w-full bg-slate-100 dark:bg-slate-800">
          {service.cover_image
            ? <img src={imageUrl(service.cover_image)} alt={service.title} loading="lazy" className="h-full w-full object-cover" />
            : <div className="grid h-full place-items-center text-xs text-slate-400">16:9</div>}
          {service.youtube_id && (
            <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-black/70 px-2 py-0.5 text-[10px] font-bold text-white">
              <PlayCircle className="h-3 w-3" /> {t("Video", "ভিডিও")}
            </span>
          )}
          {service.status === "paused" && (
            <span className="absolute left-2 top-2 rounded-full bg-slate-900/80 px-2 py-0.5 text-[10px] font-bold text-white">{t("Paused", "বন্ধ")}</span>
          )}
        </div>
        <div className="space-y-1.5 p-3.5">
          {service.skill && <span className="text-[10px] font-bold uppercase tracking-wide text-teal-700 dark:text-teal-400">{skillLabel(service.skill, lang)}</span>}
          <h3 className="line-clamp-2 text-sm font-extrabold text-slate-900 dark:text-slate-100">{service.title}</h3>
          <p className="line-clamp-2 text-xs text-slate-500 dark:text-slate-400">{service.short_description}</p>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-[11px] text-slate-600 dark:text-slate-300">
            <Stars value={s.avg_rating ?? null} count={s.reviews} size={12} />
            <span className="inline-flex items-center gap-1"><CheckCircle2 className="h-3 w-3 text-emerald-600" />{num(s.completed)} {t("orders done", "অর্ডার কমপ্লিট")}</span>
            {service.price_from != null && <span className="ml-auto font-bold text-slate-900 dark:text-slate-100">{t("From", "শুরু")} {money(service.price_from)}</span>}
          </div>
        </div>
      </Wrap>
      {footer}
    </div>
  );
}

export function ServiceDetails({ service, lang = "bn" }) {
  const t = makeT(lang);
  const s = service.stats || {};
  const num = lang === "bn" ? bn : (n) => Number(n || 0).toLocaleString("en-US");
  const stat = (Icon, value, label) => (
    <div className="rounded-xl bg-slate-50 p-3 text-center dark:bg-slate-800">
      <Icon className="mx-auto h-4 w-4 text-teal-600" />
      <div className="mt-1 text-lg font-extrabold text-slate-900 dark:text-slate-100">{value}</div>
      <div className="text-[11px] text-slate-500 dark:text-slate-400">{label}</div>
    </div>
  );

  return (
    <article className="space-y-4">
      <div className="aspect-video w-full overflow-hidden rounded-2xl bg-slate-100 dark:bg-slate-800">
        {service.cover_image && <img src={imageUrl(service.cover_image)} alt={service.title} className="h-full w-full object-cover" />}
      </div>
      <div>
        {service.skill && <span className="text-[11px] font-bold uppercase tracking-wide text-teal-700 dark:text-teal-400">{skillLabel(service.skill, lang)}</span>}
        <h2 className="text-lg font-extrabold text-slate-900 dark:text-slate-100">{service.title}</h2>
        <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-300">
          {service.price_from != null && <span>{t("Starts at", "শুরু")} <b>{money(service.price_from)}</b></span>}
          {service.delivery_days && <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" />{num(service.delivery_days)} {t("days", "দিনে ডেলিভারি")}</span>}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {stat(Users, num(s.clients_served), t("Dropshippers served", "জনকে সার্ভিস দিয়েছে"))}
        {stat(CheckCircle2, num(s.completed), t("Orders completed", "অর্ডার কমপ্লিট"))}
        <div className="rounded-xl bg-slate-50 p-3 text-center dark:bg-slate-800">
          <div className="flex justify-center pt-0.5"><Stars value={s.avg_rating ?? null} count={s.reviews} size={16} /></div>
          <div className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">{t("Dropshipper rating", "ড্রপশিপার রেটিং")}</div>
        </div>
      </div>

      <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700 dark:text-slate-300">{service.description}</p>

      {service.proof_image && (
        <section>
          <h3 className="mb-1.5 inline-flex items-center gap-1 text-sm font-bold text-slate-900 dark:text-slate-100">
            <ShieldCheck className="h-4 w-4 text-emerald-600" /> {t("Ad account proof", "এড একাউন্ট প্রুফ")}
          </h3>
          <a href={imageUrl(service.proof_image)} target="_blank" rel="noreferrer" className="block aspect-video overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
            <img src={imageUrl(service.proof_image)} alt={t("Ad account screenshot", "এড একাউন্ট স্ক্রিনশট")} loading="lazy" className="h-full w-full object-cover" />
          </a>
        </section>
      )}

      {service.youtube_id && (
        <section>
          <h3 className="mb-1.5 inline-flex items-center gap-1 text-sm font-bold text-slate-900 dark:text-slate-100">
            <PlayCircle className="h-4 w-4 text-rose-600" /> {t("Collaboration video", "কোলাবোরেশন ভিডিও")}
          </h3>
          <div className="aspect-video overflow-hidden rounded-xl bg-black">
            <iframe className="h-full w-full" src={`https://www.youtube-nocookie.com/embed/${service.youtube_id}`} title={service.title} loading="lazy"
              allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
          </div>
        </section>
      )}
    </article>
  );
}
