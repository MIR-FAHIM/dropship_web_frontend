import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { ExternalLink, Forward, Loader2, Lock, Phone, Send } from "lucide-react";
import { toast } from "sonner";
import ImageViewer from "./ImageViewer";
import { slabRange, taka } from "./adExpert";
import { EstimateBox, HireDetails, JobProduct } from "./hireForm";
import { jobTitle } from "./hireSteps";
import { Avatar, StatusPill, Verified, fmtDateTime, imageUrl, makeT, money, skillLabel } from "./freelanceData";

/**
 * One hire request or job: brief, people, the message thread and a reply box.
 * mode "admin": the request went to ResellerBrain. The dropshipper sees the service, never the expert; the expert who
 *   got the job sees the work, never the dropshipper. Both write to ResellerBrain only, so the admin has two threads.
 * mode "connect" (older direct jobs): contacts show after the expert accepted.
 * Used in the dropshipper panel, the partner panel and the admin panel; `actions` holds role buttons.
 */
const ROLE_TAG = {
  freelancer: ["Freelancer", "ফ্রিল্যান্সার", "bg-teal-100 text-teal-800"],
  dropshipper: ["Dropshipper", "ড্রপশিপার", "bg-indigo-100 text-indigo-800"],
  admin: ["ResellerBrain", "ResellerBrain", "bg-amber-100 text-amber-800"],
};

const UPDATE_FORM = ["Spent so far: $\nOrders or messages: \nWhat I do next: ", "এ পর্যন্ত খরচ: $\nঅর্ডার বা মেসেজ: \nএরপর যা করব: "];

export default function HireThread({ hire, viewer, lang = "en", onPost, posting = false, canPost = false, actions = null, writeTo = null }) {
  const t = makeT(lang);
  const [body, setBody] = useState("");
  const [link, setLink] = useState("");
  const [zoom, setZoom] = useState(null);
  const viaAdmin = hire.mode === "admin";
  const twoThreads = viewer === "admin" && viaAdmin;
  const [thread, setThread] = useState("dropshipper");
  const messages = useRef(null);
  const write = useRef(null);
  // A button elsewhere on the page: open this thread and start writing. writeTo: { thread, form, at }; form = the ready update form.
  useEffect(() => {
    if (!writeTo) return;
    if (writeTo.thread) setThread(writeTo.thread);
    if (writeTo.form) setBody((b) => b || UPDATE_FORM[lang === "bn" ? 1 : 0]);
    messages.current?.scrollIntoView({ block: "center" });
    window.setTimeout(() => write.current?.focus({ preventScroll: true }), 50);
  }, [writeTo, lang]);
  const updates = (hire.updates || []).filter((u) => !twoThreads || (u.thread || "dropshipper") === thread);
  const count = (key) => (hire.updates || []).filter((u) => (u.thread || "dropshipper") === key).length;
  const expertHasJob = ["offered", "accepted"].includes(hire.assign_status);
  const mayPost = canPost && (!twoThreads || thread === "dropshipper" || expertHasJob);
  const service = hire.service;
  const other = viewer === "dropshipper" ? hire.freelancer : hire.dropshipper;
  const people = viewer === "admin" ? [hire.dropshipper, hire.freelancer] : [other];

  // Too short, or the ready form without answers
  const nothing = body.trim().length < 2 || UPDATE_FORM.some((f) => f.trim() === body.trim());
  const submit = async (e) => {
    e.preventDefault();
    if (nothing) return;
    try {
      await onPost({ body: body.trim(), link: link.trim() || undefined, ...(twoThreads ? { to: thread } : {}) });
      setBody("");
      setLink("");
    } catch (err) {
      toast.error(err?.data?.message || t("Could not post the update.", "আপডেট পাঠানো যায়নি।"));
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-gray-200 bg-white p-4">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-base font-bold text-gray-900">{jobTitle(hire, viewer)}</h3>
          <StatusPill status={hire.status} lang={lang} />
          {hire.is_quiet && <span className="rounded bg-red-600 px-2 py-0.5 text-[11px] font-bold text-white">{t("No update for 3+ days", "৩+ দিন কোনো আপডেট নেই")}</span>}
        </div>
        <p className="mt-1 text-xs text-gray-600">{skillLabel(hire.skill, lang)} · {t("Sent", "পাঠানো")} {fmtDateTime(hire.created_at)}{hire.budget_note && ` · 💵 ${hire.budget_note}`}{hire.preferred_time && ` · 🕒 ${hire.preferred_time}`}</p>
        <p className="mt-2 whitespace-pre-line rounded-lg bg-gray-50 px-3 py-2 text-[13px] text-gray-800">{hire.brief}</p>
        <HireDetails ended={["completed", "cancelled", "declined"].includes(hire.status)} details={hire.details} lang={lang} viewer={viewer} />
        <JobProduct product={hire.product} lang={lang} />
        {hire.quote && (
          <p className="mt-2 rounded-lg border border-gray-100 px-3 py-2 text-xs text-gray-700">
            {viewer === "freelancer" ? t("Your prices", "আপনার দাম") : hire.details?.dollar_rate ? t("Price of this job", "এই কাজের দাম") : t("Prices on the day of the request", "রিকোয়েস্টের দিনের দাম")}: $1 = <b>{taka(hire.quote.dollar_rate, lang)}</b> · {t("service charge", "সার্ভিস চার্জ")}{" "}
            <b>{hire.quote.fee_model === "flat" ? taka(hire.quote.fee, lang) : hire.quote.slabs.map((s, i) => `${slabRange(hire.quote.slabs, i, lang)}: ${taka(s.fee, lang)}`).join(", ")}</b>
            {viewer === "admin" && hire.quote.list_dollar_rate && ` · normal rate ${money(hire.quote.list_dollar_rate)}`}
            {viewer === "admin" && ` · expert gets ${money(hire.quote.base_dollar_rate)} per $1 and ${hire.quote.fee_model === "flat" ? money(hire.quote.base_fee) : hire.quote.slabs.map((s) => money(s.base_fee)).join(" / ")}`}
          </p>
        )}
        {hire.estimate && (
          <div className={`mt-2 grid grid-cols-1 gap-2 ${hire.expert_estimate ? "sm:grid-cols-2" : ""}`}>
            <EstimateBox estimate={hire.estimate} lang={lang} title={viewer === "admin" ? "Dropshipper pays (estimate)" : viewer === "freelancer" ? t("You get (estimate)", "আপনি পাবেন (আনুমানিক)") : undefined} />
            {hire.expert_estimate && <EstimateBox estimate={hire.expert_estimate} lang={lang} title="Expert gets (estimate)" />}
          </div>
        )}
        {hire.decline_reason && <p className="mt-2 text-xs text-rose-700">{t("Declined", "প্রত্যাখ্যাত")}: {hire.decline_reason}</p>}
        {hire.cancel_reason && <p className="mt-2 text-xs text-gray-700">{t("Cancelled by", "বাতিল করেছে")} {hire.cancelled_by}: {hire.cancel_reason}</p>}
        {hire.rating && <p className="mt-2 text-xs text-gray-700">⭐ {hire.rating}/5{hire.review && ` — “${hire.review}”`}</p>}

        {service && (
          <div className="mt-3 flex flex-wrap items-center gap-3 rounded-lg border border-gray-100 p-2.5">
            {[service.cover_image, service.proof_image].filter(Boolean).map((src) => (
              <button key={src} type="button" onClick={() => setZoom(imageUrl(src))} aria-label={t("Open image", "ছবি বড় করে দেখুন")} className="aspect-video h-14 shrink-0 cursor-zoom-in overflow-hidden rounded bg-gray-100">
                <img src={imageUrl(src)} alt="" loading="lazy" className="h-full w-full object-cover" />
              </button>
            ))}
            <div className="min-w-0 flex-1 text-xs text-gray-600">
              <p className="font-semibold text-gray-900">{service.title}</p>
              {service.short_description && <p>{service.short_description}</p>}
              {service.price_from != null && <p>{t("Expert's price from", "এক্সপার্টের দাম শুরু")} <b className="text-gray-900">{taka(service.price_from, lang)}</b>{service.delivery_days ? ` · ${service.delivery_days} ${t("days", "দিন")}` : ""}</p>}
            </div>
          </div>
        )}
        {zoom && <ImageViewer src={zoom} onClose={() => setZoom(null)} />}

        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {people.filter(Boolean).map((p) => { const whatsapp = p.whatsapp || (viewer === "admin" ? p.phone : null); return (
            <div key={p.id} className="flex items-center gap-3 rounded-lg border border-gray-100 p-2.5">
              <Avatar src={p.avatar} name={p.business_name || p.name} size="h-9 w-9" />
              <div className="min-w-0 text-xs">
                {viewer === "admin" && <p className="text-[10px] font-bold uppercase tracking-wide text-gray-500">{p === hire.freelancer ? "Expert" : "Dropshipper"}</p>}
                <p className="flex items-center gap-1.5 font-semibold text-gray-900">{p.business_name || p.name}{p.verified && <Verified label={t("Verified", "ভেরিফায়েড")} />}</p>
                {hire.contact_unlocked ? (
                  <p className="text-gray-600">
                    {p.phone && <a href={`tel:${p.phone}`} className="inline-flex items-center gap-1 hover:underline"><Phone className="h-3 w-3" />{p.phone}</a>}
                    {whatsapp && <a href={`https://wa.me/88${String(whatsapp).replace(/\D/g, "").replace(/^88/, "")}`} target="_blank" rel="noreferrer" className="ml-2 text-emerald-700 hover:underline">WhatsApp</a>}
                    {p.email && <span className="block truncate">{p.email}</span>}
                  </p>
                ) : (
                  <p className="inline-flex items-center gap-1 text-gray-500"><Lock className="h-3 w-3" />{t("Contact shows after the request is accepted", "রিকোয়েস্ট গ্রহণ করলে যোগাযোগের তথ্য দেখাবে")}</p>
                )}
              </div>
            </div>
          ); })}
        </div>
        {actions && <div className="mt-3 flex flex-wrap gap-2 border-t border-gray-100 pt-3">{actions}</div>}
      </div>

      <div ref={messages} className="rounded-xl border border-gray-200 bg-white">
        {twoThreads ? (
          <div role="tablist" className="flex border-b border-gray-100">
            {[["dropshipper", "With the dropshipper"], ["expert", "With the expert"]].map(([k, l]) => (
              <button key={k} type="button" role="tab" aria-selected={thread === k} onClick={() => setThread(k)}
                className={`px-4 py-2.5 text-sm font-bold ${thread === k ? "border-b-2 border-teal-600 text-teal-700" : "text-gray-600 hover:text-gray-900"}`}>{l} ({count(k)})</button>
            ))}
          </div>
        ) : (
          <h4 className="border-b border-gray-100 px-4 py-2.5 text-sm font-bold text-gray-900">{viaAdmin ? t("Messages with ResellerBrain", "ResellerBrain-এর সাথে মেসেজ") : t("Progress updates", "কাজের আপডেট")} ({updates.length})</h4>
        )}
        <ol className="max-h-[420px] space-y-3 overflow-y-auto px-4 py-3">
          {updates.length === 0 && <li className="py-4 text-center text-xs text-gray-500">{viaAdmin ? t("No messages yet.", "এখনো কোনো মেসেজ নেই।") : t("No updates yet.", "এখনো কোনো আপডেট নেই।")}</li>}
          {updates.map((u) => {
            const [en, bn, cls] = ROLE_TAG[u.author_role] || ROLE_TAG.admin;
            return (
              <li key={u.id} className="rounded-lg border border-gray-100 p-3">
                <p className="flex flex-wrap items-center gap-2 text-[11px] text-gray-500">
                  <span className={`rounded px-1.5 py-0.5 font-bold ${cls}`}>{lang === "bn" ? bn : en}</span>
                  <span className="font-semibold text-gray-700">{u.author}</span>{fmtDateTime(u.created_at)}
                </p>
                <p className="mt-1 whitespace-pre-line text-[13px] text-gray-800">{u.body}</p>
                {u.link && <a href={u.link} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:underline"><ExternalLink className="h-3 w-3" />{u.link}</a>}
                {twoThreads && canPost && u.author_role !== "admin" && (thread === "expert" || expertHasJob) && (
                  <button type="button" onClick={() => { setThread(thread === "expert" ? "dropshipper" : "expert"); setBody(u.body); setLink(u.link || ""); }}
                    className="mt-1.5 flex items-center gap-1 text-[11px] font-bold text-teal-700 hover:underline"><Forward className="h-3 w-3" />{thread === "expert" ? "Pass on to the dropshipper" : "Pass on to the expert"}</button>
                )}
              </li>
            );
          })}
        </ol>
        {canPost && !mayPost && <p className="border-t border-gray-100 px-4 py-3 text-xs text-gray-500">Give the job to an expert first. Then you can write to them here.</p>}
        {mayPost && (
          <form onSubmit={submit} className="space-y-2 border-t border-gray-100 px-4 py-3">
            {viewer === "freelancer" && viaAdmin && hire.status === "active" && !body && (
              <button type="button" onClick={() => { setBody(UPDATE_FORM[lang === "bn" ? 1 : 0]); write.current?.focus(); }} className="text-[11px] font-bold text-teal-700 underline">{t("Start with a ready update form", "আপডেটের তৈরি ফর্ম ব্যবহার করুন")}</button>
            )}
            <textarea ref={write} value={body} onChange={(e) => setBody(e.target.value)} rows={body.includes("\n") ? 5 : 2} maxLength={3000} required
              placeholder={viewer === "freelancer" ? t("What did you do today? Results, next steps…", "আজ কী করলেন? ফলাফল, পরের কাজ…") : twoThreads ? (thread === "expert" ? "Write to the expert… (do not share the dropshipper's contact)" : "Write to the dropshipper… (do not share the expert's name or contact)") : t("Write a message…", "বার্তা লিখুন…")}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" />
            <div className="flex flex-col gap-2 sm:flex-row">
              <input type="url" value={link} onChange={(e) => setLink(e.target.value)} placeholder={t("Link (report, drive folder) — optional", "লিংক (রিপোর্ট, ড্রাইভ) — ঐচ্ছিক")}
                className="min-w-0 flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm" />
              <button type="submit" disabled={posting || nothing}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-sm font-bold text-white hover:bg-teal-700 disabled:opacity-50">
                {posting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} {viewer === "admin" && !viaAdmin ? t("Post note", "নোট দিন") : t("Send", "পাঠান")}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
HireThread.propTypes = {
  hire: PropTypes.object.isRequired,
  viewer: PropTypes.oneOf(["dropshipper", "freelancer", "admin"]).isRequired,
  lang: PropTypes.string,
  onPost: PropTypes.func,
  posting: PropTypes.bool,
  canPost: PropTypes.bool,
  actions: PropTypes.node,
  writeTo: PropTypes.shape({ thread: PropTypes.string, form: PropTypes.bool, at: PropTypes.number }),
};
