/* eslint-disable react/prop-types */
import { useEffect, useMemo, useState } from "react";
import { Eye, ImagePlus, Loader2, Pause, Pencil, Play, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import {
  useDeleteMyServiceMutation, useGetMyServicesQuery, useSaveMyServiceMutation, useSetMyServiceStatusMutation,
} from "../../../redux/features/freelance";
import { useAsk } from "../../../components/freelance/AskDialog";
import { ServiceCard, ServiceDetails } from "../../../components/freelance/ServiceCard";
import { SKILLS, imageUrl, skillLabel } from "../../../components/freelance/freelanceData";
import { StateMessage } from "../partnerWorkspace";
import { field, panel, primary, secondary } from "../partnerWorkspaceData";
import { usePartnerPrefs } from "../partnerPrefs";

/**
 * Partner panel → Freelance → My services.
 * Each service: 16:9 mockup, title, short + long description, ad-account screenshot (proof),
 * YouTube collaboration video, starting price. Dropshippers see the mockup, title, descriptions and screenshot;
 * the API hides names, links and contact details in the text. Price, days and video are for ResellerBrain only.
 */
const asDropshippersSee = (s) => ({ ...s, price_from: null, delivery_days: null, youtube_id: null, status: "active" });
const label = "block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1";

/** Same rules as the API (youtube.com/watch, youtu.be, /shorts/, /embed/, /live/). */
const youtubeId = (url) => {
  try {
    const u = new URL(String(url || "").trim());
    const host = u.hostname.replace(/^(www\.|m\.)/, "");
    let id = null;
    if (host === "youtu.be") id = u.pathname.split("/")[1];
    else if (host === "youtube.com" || host === "music.youtube.com") {
      if (u.pathname === "/watch") id = u.searchParams.get("v");
      else id = (u.pathname.match(/^\/(shorts|embed|live)\/([^/?]+)/) || [])[2];
    }
    return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
  } catch {
    return null;
  }
};

const empty = { skill: "", title: "", short_description: "", description: "", youtube_url: "", price_from: "", delivery_days: "" };

/* ---------- image picker (16:9 preview) ---------- */
function ImagePick({ id, title, hint, current, file, onFile, onRemove, error }) {
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);
  const src = preview || (current ? imageUrl(current) : null);

  return (
    <div>
      <span className={label}>{title}</span>
      <label htmlFor={id} className={`relative block aspect-video cursor-pointer overflow-hidden rounded-xl border-2 border-dashed ${error ? "border-rose-300" : "border-slate-200 dark:border-slate-700"} bg-slate-50 hover:border-teal-400 dark:bg-slate-800`}>
        {src ? <img src={src} alt="" className="h-full w-full object-cover" />
          : <span className="absolute inset-0 grid place-items-center text-center text-xs text-slate-500"><span><ImagePlus className="mx-auto mb-1 h-6 w-6 text-slate-400" />{hint}</span></span>}
        <input id={id} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only"
          onChange={(e) => { const f = e.target.files?.[0]; if (f) onFile(f); e.target.value = ""; }} />
      </label>
      {src && onRemove && (
        <button type="button" onClick={onRemove} className="mt-1 text-[11px] font-bold text-rose-600 hover:underline">✕</button>
      )}
      {error && <p className="mt-1 text-[11px] font-semibold text-rose-600">{error}</p>}
    </div>
  );
}

/* ---------- add / edit form ---------- */
function ServiceForm({ service, allSkills, onDone }) {
  const { t, lang, expertId } = usePartnerPrefs();
  const [form, setForm] = useState(() => (service ? {
    skill: service.skill || "", title: service.title, short_description: service.short_description, description: service.description,
    youtube_url: service.youtube_url || "", price_from: service.price_from ?? "", delivery_days: service.delivery_days ?? "",
  } : empty));
  const [cover, setCover] = useState(null);
  const [proof, setProof] = useState(null);
  const [removeProof, setRemoveProof] = useState(false);
  const [errors, setErrors] = useState({});
  const [save, { isLoading }] = useSaveMyServiceMutation();
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const ytId = youtubeId(form.youtube_url);
  const ytBad = form.youtube_url.trim() !== "" && !ytId;
  const coverPreview = useMemo(() => (cover ? URL.createObjectURL(cover) : null), [cover]);
  useEffect(() => () => coverPreview && URL.revokeObjectURL(coverPreview), [coverPreview]);

  const submit = async (e) => {
    e.preventDefault();
    if (!service && !cover) { setErrors({ cover_image: [t("Add a 16:9 mockup image.", "একটি 16:9 মকাপ ইমেজ দিন।")] }); return; }
    if (ytBad) { setErrors({ youtube_url: [t("Paste a YouTube video link.", "একটি YouTube ভিডিও লিংক দিন।")] }); return; }
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, String(v ?? "").trim()));
    if (cover) fd.append("cover_image", cover);
    if (proof) fd.append("proof_image", proof);
    else if (removeProof) fd.append("remove_proof_image", "1");
    try {
      await save({ expertId, id: service?.id, form: fd }).unwrap();
      toast.success(service ? t("Service updated.", "সার্ভিস আপডেট হয়েছে।") : t("Service added. ResellerBrain will check the pictures.", "সার্ভিস যোগ হয়েছে। ResellerBrain ছবিগুলো যাচাই করবে।"));
      onDone();
    } catch (err) {
      setErrors(err?.data?.errors || {});
      toast.error(err?.data?.message || t("Could not save.", "সেভ করা যায়নি।"));
    }
  };
  const Err = ({ k }) => (errors[k] ? <p className="mt-1 text-[11px] font-semibold text-rose-600">{errors[k][0]}</p> : null);

  const previewService = {
    ...asDropshippersSee(form), cover_image: coverPreview || service?.cover_image,
    proof_image: proof || (!removeProof && service?.proof_image), stats: service?.stats,
  };

  return (
    <form onSubmit={submit} noValidate className={`${panel} p-5`}>
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 className="text-base font-extrabold text-slate-900 dark:text-slate-100">{service ? t("Edit service", "সার্ভিস এডিট") : t("New service", "নতুন সার্ভিস")}</h2>
        <button type="button" onClick={onDone} aria-label={t("Close", "বন্ধ")} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"><X className="h-4 w-4" /></button>
      </div>

      <p className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs text-gray-900">
        {t("Do not put your name, business name, logo, phone number or links in the pictures or the text. Dropshippers hire you through ResellerBrain; names and contact details in the text are hidden automatically.",
          "ছবি বা লেখায় আপনার নাম, ব্যবসার নাম, লোগো, ফোন নম্বর বা লিংক দেবেন না। ড্রপশিপাররা ResellerBrain-এর মাধ্যমে আপনাকে হায়ার করবে; লেখার মধ্যে নাম ও যোগাযোগের তথ্য থাকলে তা নিজে থেকে লুকানো হয়।")}
      </p>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-3.5 lg:col-span-7">
          <ImagePick id="sv-cover" title={t("Mockup image (16:9) *", "মকাপ ইমেজ (16:9) *")} hint={t("1280×720 works best · JPG / PNG / WebP, max 4 MB", "1280×720 সবচেয়ে ভালো · JPG / PNG / WebP, সর্বোচ্চ 4 MB")}
            current={service?.cover_image} file={cover} onFile={setCover} error={errors.cover_image?.[0]} />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="sv-title" className={label}>{t("Title *", "টাইটেল *")}</label>
              <input id="sv-title" value={form.title} maxLength={120} onChange={set("title")} className={field}
                placeholder={t("Facebook purchase campaign setup", "ফেসবুক পারচেজ ক্যাম্পেইন সেটআপ")} />
              <Err k="title" />
            </div>
            <div>
              <label htmlFor="sv-skill" className={label}>{t("Category", "ক্যাটাগরি")}</label>
              <select id="sv-skill" value={form.skill} onChange={set("skill")} className={field}>
                <option value="">{t("Choose…", "বাছাই করুন…")}</option>
                {(allSkills?.length ? allSkills : Object.keys(SKILLS)).map((k) => <option key={k} value={k}>{skillLabel(k, lang)}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="sv-price" className={label}>{t("From ৳", "শুরু ৳")}</label>
                <input id="sv-price" type="number" min="0" value={form.price_from} onChange={set("price_from")} className={field} />
                <Err k="price_from" />
              </div>
              <div>
                <label htmlFor="sv-days" className={label}>{t("Days", "দিন")}</label>
                <input id="sv-days" type="number" min="1" value={form.delivery_days} onChange={set("delivery_days")} className={field} />
                <Err k="delivery_days" />
              </div>
              <p className="col-span-2 -mt-1 text-[11px] text-slate-500">{t("Only ResellerBrain sees price and days.", "দাম ও দিন শুধু ResellerBrain দেখবে।")}</p>
            </div>
          </div>

          <div>
            <label htmlFor="sv-short" className={label}>{t("Mini description * (shown on the card)", "মিনি ডেসক্রিপশন * (কার্ডে দেখাবে)")}</label>
            <input id="sv-short" value={form.short_description} maxLength={200} onChange={set("short_description")} className={field}
              placeholder={t("Pixel + purchase campaign, ready in 3 days", "পিক্সেল + পারচেজ ক্যাম্পেইন, ৩ দিনে রেডি")} />
            <div className="mt-0.5 text-right text-[10px] text-slate-400">{form.short_description.length}/200</div>
            <Err k="short_description" />
          </div>
          <div>
            <label htmlFor="sv-desc" className={label}>{t("Long description * (details page)", "লং ডেসক্রিপশন * (ডিটেইলস পেজে)")}</label>
            <textarea id="sv-desc" rows={6} value={form.description} maxLength={5000} onChange={set("description")} className={field}
              placeholder={t("What you do, what the dropshipper gets, your results…", "আপনি কী করবেন, ড্রপশিপার কী পাবে, আপনার রেজাল্ট…")} />
            <Err k="description" />
          </div>

          <ImagePick id="sv-proof" title={t("Ad account screenshot (16:9) — proof", "এড একাউন্ট স্ক্রিনশট (16:9) — প্রুফ")}
            hint={t("Ads Manager results screenshot", "Ads Manager রেজাল্টের স্ক্রিনশট")}
            current={removeProof ? null : service?.proof_image} file={proof} onFile={(f) => { setProof(f); setRemoveProof(false); }}
            onRemove={() => { setProof(null); setRemoveProof(true); }} error={errors.proof_image?.[0]} />

          <div>
            <label htmlFor="sv-yt" className={label}>{t("YouTube collaboration video link", "YouTube কোলাবোরেশন ভিডিও লিংক")}</label>
            <input id="sv-yt" value={form.youtube_url} onChange={set("youtube_url")} className={field} inputMode="url"
              placeholder="https://youtu.be/…" />
            {ytBad ? <p className="mt-1 text-[11px] font-semibold text-rose-600">{t("This is not a YouTube video link.", "এটি YouTube ভিডিও লিংক নয়।")}</p>
              : ytId ? <p className="mt-1 text-[11px] font-semibold text-emerald-700">✓ {t("Video found", "ভিডিও পাওয়া গেছে")}</p>
                : <p className="mt-1 text-[11px] text-slate-500">{t("A video you made with ResellerBrain or a client. Only ResellerBrain sees it.", "ResellerBrain বা ক্লায়েন্টের সাথে করা ভিডিও। শুধু ResellerBrain দেখবে।")}</p>}
            <Err k="youtube_url" />
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <button type="submit" disabled={isLoading} className={primary}>{isLoading && <Loader2 className="h-4 w-4 animate-spin" />}{service ? t("Save changes", "সেভ করুন") : t("Publish service", "সার্ভিস লাইভ করুন")}</button>
            <button type="button" onClick={onDone} className={secondary}>{t("Cancel", "বাতিল")}</button>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-4">
            <span className={label}>{t("Card preview (what dropshippers see)", "কার্ড প্রিভিউ (ড্রপশিপাররা যা দেখবে)")}</span>
            <ServiceCard service={previewService} lang={lang} />
          </div>
        </div>
      </div>
    </form>
  );
}

/* ---------- details preview modal ---------- */
function DetailsModal({ service, onClose }) {
  const { t, lang } = usePartnerPrefs();
  useEffect(() => {
    const k = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/60 p-3 sm:p-6" onClick={onClose} role="presentation">
      <div role="dialog" aria-modal="true" aria-label={service.title} onClick={(e) => e.stopPropagation()}
        className="relative my-4 w-full max-w-2xl rounded-2xl bg-white p-4 shadow-xl dark:bg-slate-900 sm:p-6">
        <div className="mb-3 flex items-center justify-between">
          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">{t("Preview — details page", "প্রিভিউ — ডিটেইলস পেজ")}</span>
          <button type="button" onClick={onClose} aria-label={t("Close", "বন্ধ")} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"><X className="h-5 w-5" /></button>
        </div>
        <ServiceDetails service={asDropshippersSee(service)} lang={lang} />
      </div>
    </div>
  );
}

/* ---------- tab ---------- */
export default function MarketerServices() {
  const { t, lang, expertId } = usePartnerPrefs();
  const { data, isLoading, isError, refetch } = useGetMyServicesQuery(expertId);
  const [setStatus, { isLoading: statusBusy }] = useSetMyServiceStatusMutation();
  const [remove, { isLoading: removing }] = useDeleteMyServiceMutation();
  const [editing, setEditing] = useState(null); // null | "new" | service
  const [viewing, setViewing] = useState(null);
  const [ask, question] = useAsk(lang);
  const services = data?.data?.services || [];
  const max = data?.data?.max ?? 10;

  const toggle = async (s) => {
    try {
      await setStatus({ expertId, id: s.id, status: s.status === "active" ? "paused" : "active" }).unwrap();
      toast.success(s.status === "active" ? t("Service paused.", "সার্ভিস বন্ধ করা হয়েছে।") : t("Service is live.", "সার্ভিস লাইভ।"));
    } catch (err) {
      toast.error(err?.data?.message || t("Something went wrong.", "সমস্যা হয়েছে।"));
    }
  };
  const del = async (s) => {
    if (!(await ask({ title: t(`Delete "${s.title}"?`, `"${s.title}" মুছে ফেলবেন?`), text: t("Dropshippers no longer see it. To hide it only for some time, pause it.", "ড্রপশিপাররা এটি আর দেখবে না। কিছুদিনের জন্য লুকাতে চাইলে বন্ধ (pause) করুন।"), yes: t("Delete", "মুছুন"), danger: true }))) return;
    try {
      await remove({ expertId, id: s.id }).unwrap();
      toast.success(t("Service deleted.", "সার্ভিস মুছে ফেলা হয়েছে।"));
    } catch (err) {
      toast.error(err?.data?.message || t("Could not delete.", "মুছে ফেলা যায়নি।"));
    }
  };

  if (isLoading) return <div className={panel}><StateMessage loading title={t("Loading…", "লোড হচ্ছে…")} /></div>;
  if (isError) return <div className={panel}><StateMessage title={t("Could not load your services", "সার্ভিস লোড করা যায়নি")} retry={refetch} /></div>;
  if (editing) {
    return <ServiceForm key={editing === "new" ? "new" : editing.id} service={editing === "new" ? null : editing} allSkills={data?.data?.all_skills} onDone={() => setEditing(null)} />;
  }

  const iconBtn = "inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-bold transition disabled:opacity-50";
  return (
    <div className="space-y-4">
      {question}
      <div className={`${panel} flex flex-wrap items-center justify-between gap-3 p-4`}>
        <div>
          <h2 className="text-sm font-extrabold text-slate-900 dark:text-slate-100">{t("My services", "আমার সার্ভিস")} <span className="font-semibold text-slate-400">· {services.length}/{max}</span></h2>
          <p className="text-xs text-slate-500">{t("Dropshippers see these services without your name or contact, and ask ResellerBrain to hire you.", "ড্রপশিপাররা আপনার নাম ও যোগাযোগের তথ্য ছাড়া এই সার্ভিসগুলো দেখে, আর হায়ার করতে ResellerBrain-কে রিকোয়েস্ট পাঠায়।")}</p>
        </div>
        {services.length < max && (
          <button type="button" onClick={() => setEditing("new")} className={primary}><Plus className="h-4 w-4" />{t("Add service", "সার্ভিস যোগ করুন")}</button>
        )}
      </div>

      {services.length === 0 ? (
        <div className={panel}>
          <StateMessage title={t("No services yet", "এখনো কোনো সার্ভিস নেই")}
            detail={t("Add your first service with a 16:9 mockup, proof screenshot and a YouTube video.", "16:9 মকাপ, প্রুফ স্ক্রিনশট আর YouTube ভিডিও দিয়ে প্রথম সার্ভিস যোগ করুন।")} />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {services.map((s) => (
            <ServiceCard key={s.id} service={s} lang={lang} onOpen={() => setViewing(s)} footer={(<>
              {s.images_status !== "approved" && (
                <p className={`px-3.5 pb-2 text-[11px] font-semibold ${s.images_status === "rejected" ? "text-rose-700" : "text-slate-700 dark:text-slate-300"}`}>
                  {s.images_status === "rejected" ? `${t("Pictures not accepted", "ছবি গ্রহণ হয়নি")}: ${s.images_reject_reason}`
                    : t("ResellerBrain is checking the pictures. Dropshippers see the service after that.", "ResellerBrain ছবি যাচাই করছে। এরপর ড্রপশিপাররা সার্ভিসটি দেখবে।")}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-1 border-t border-slate-100 px-2.5 py-2 dark:border-slate-800">
                <button type="button" onClick={() => setViewing(s)} className={`${iconBtn} text-slate-600 hover:bg-slate-100`}><Eye className="h-3.5 w-3.5" />{t("Preview", "প্রিভিউ")}</button>
                <button type="button" onClick={() => setEditing(s)} className={`${iconBtn} text-teal-700 hover:bg-teal-50`}><Pencil className="h-3.5 w-3.5" />{t("Edit", "এডিট")}</button>
                <button type="button" disabled={statusBusy} onClick={() => toggle(s)}
                  className={`${iconBtn} ${s.status === "active" ? "text-amber-700 hover:bg-amber-50" : "text-emerald-700 hover:bg-emerald-50"}`}>
                  {s.status === "active" ? <><Pause className="h-3.5 w-3.5" />{t("Pause", "বন্ধ করুন")}</> : <><Play className="h-3.5 w-3.5" />{t("Go live", "লাইভ করুন")}</>}
                </button>
                <button type="button" disabled={removing} onClick={() => del(s)} aria-label={t("Delete", "মুছুন")}
                  className={`${iconBtn} ml-auto text-slate-400 hover:bg-rose-50 hover:text-rose-600`}><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
            </>)} />
          ))}
        </div>
      )}

      {viewing && <DetailsModal service={viewing} onClose={() => setViewing(null)} />}
    </div>
  );
}
