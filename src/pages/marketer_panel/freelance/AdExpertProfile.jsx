/* eslint-disable react/prop-types */
import { useState } from "react";
import { CheckCircle2, CircleAlert, ImagePlus, Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useAddMyProofMutation, useDeleteMyProofMutation, useGetMyAdProfileQuery, useSaveMyAdProfileMutation } from "../../../redux/features/freelance";
import { CAPABILITIES, ExpertCard, METRICS, PLATFORMS, PROOF_CAMPAIGNS, PROOF_KINDS, ProofTile, TRACKING, pick } from "../../../components/freelance/adExpert";
import { useAsk } from "../../../components/freelance/AskDialog";
import ImageViewer from "../../../components/freelance/ImageViewer";
import { StateMessage } from "../partnerWorkspace";
import { field, panel, primary } from "../partnerWorkspaceData";
import { CAMPAIGN_TYPES, NICHES, labelOf } from "../partnerOptions";
import { usePartnerPrefs } from "../partnerPrefs";

/**
 * Partner panel → Freelance → Ad expert: what dropshippers see of an ad marketer (first name, experience, platforms, price)
 * and the proof screenshots. ResellerBrain checks each screenshot and adds its own markup to the prices.
 */
const label = "mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300";
const err = (errors, key) => {
  const hit = Object.keys(errors).find((k) => k === key || k.startsWith(`${key}.`));
  return hit ? <p className="mt-1 text-[11px] font-semibold text-rose-600">{errors[hit][0]}</p> : null;
};
const orNull = (v) => (v === "" || v == null ? null : Number(v));

function Toggles({ title, map, value, onChange, lang, error }) {
  return (
    <fieldset>
      <legend className={label}>{title}</legend>
      <div className="flex flex-wrap gap-1.5">
        {Object.keys(map).map((k) => {
          const on = value.includes(k);
          return <button key={k} type="button" aria-pressed={on} onClick={() => onChange(on ? value.filter((x) => x !== k) : [...value, k])}
            className={`rounded-lg px-2.5 py-1.5 text-xs font-bold ${on ? "bg-teal-600 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"}`}>{pick(map, k, lang)}</button>;
        })}
      </div>
      {error}
    </fieldset>
  );
}

function ProfileForm({ data }) {
  const { t, lang, expertId } = usePartnerPrefs();
  const p = data.profile;
  const [form, setForm] = useState(() => ({
    display_name: p.display_name || "", experience_years: p.experience_years ?? "", platforms: p.platforms || [], tracking: p.tracking || [], capabilities: p.capabilities || [],
    niche: p.niche || "", campaign_type: p.campaign_type || "", fee_model: p.fee_model || "flat", fee_flat: p.fee_flat ?? "",
    fee_slabs: p.fee_slabs?.length ? p.fee_slabs.map((s) => ({ up_to_usd: s.up_to_usd ?? "", fee: s.fee })) : [{ up_to_usd: 100, fee: "" }, { up_to_usd: "", fee: "" }],
    base_dollar_rate: p.base_dollar_rate ?? "", min_daily_budget_usd: p.min_daily_budget_usd ?? "", launch_hours_min: p.launch_hours_min ?? 24, launch_hours_max: p.launch_hours_max ?? 72,
    scaling_note: p.scaling_note || "",
  }));
  const [errors, setErrors] = useState({});
  const [save, { isLoading }] = useSaveMyAdProfileMutation();
  const put = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const set = (k) => (e) => put(k, e.target.value);
  const setSlab = (i, k, v) => put("fee_slabs", form.fee_slabs.map((s, j) => (j === i ? { ...s, [k]: v } : s)));

  const submit = async (e) => {
    e.preventDefault();
    const body = {
      ...form, display_name: form.display_name.trim(), fee_flat: form.fee_model === "flat" ? orNull(form.fee_flat) : null,
      fee_slabs: form.fee_model === "slab" ? form.fee_slabs.filter((s) => s.fee !== "" || s.up_to_usd !== "").map((s) => ({ up_to_usd: orNull(s.up_to_usd), fee: orNull(s.fee) })) : null,
    };
    ["experience_years", "base_dollar_rate", "min_daily_budget_usd", "launch_hours_min", "launch_hours_max"].forEach((k) => { body[k] = orNull(form[k]); });
    try {
      await save({ ...body, expertId }).unwrap();
      setErrors({});
      toast.success(t("Saved.", "সেভ হয়েছে।"));
    } catch (x) {
      setErrors(x?.data?.errors || {});
      toast.error(x?.data?.message || t("Could not save.", "সেভ করা যায়নি।"));
    }
  };

  const slabs = form.fee_slabs.filter((s) => s.fee !== "").map((s) => ({ up_to_usd: orNull(s.up_to_usd), fee: Number(s.fee) }));
  const hasFee = form.fee_model === "flat" ? form.fee_flat !== "" : slabs.length > 0;
  const preview = {
    ...form, level: data.level_checked ? data.level : null, spend_badge: data.spend_badge, proof_count: data.proofs.filter((x) => x.status === "approved").length,
    price: form.base_dollar_rate !== "" && hasFee ? { dollar_rate: Number(form.base_dollar_rate), fee_model: form.fee_model, fee: Number(form.fee_flat), slabs } : null,
  };
  const input = (k, text, props = {}) => (
    <div>
      <label htmlFor={`ae-${k}`} className={label}>{text}</label>
      <input id={`ae-${k}`} value={form[k]} onChange={set(k)} className={field} {...props} />
      {err(errors, k)}
    </div>
  );
  const select = (k, text, list) => (
    <div>
      <label htmlFor={`ae-${k}`} className={label}>{text}</label>
      <select id={`ae-${k}`} value={form[k]} onChange={set(k)} className={field}>
        <option value="">{t("Choose…", "বাছাই করুন…")}</option>
        {list.map(([v]) => <option key={v} value={v}>{labelOf(list, v, lang)}</option>)}
      </select>
      {err(errors, k)}
    </div>
  );

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
      <form onSubmit={submit} noValidate className={`${panel} space-y-4 p-5 lg:col-span-8`}>
        <h2 className="text-base font-extrabold text-slate-900 dark:text-slate-100">{t("What dropshippers see", "ড্রপশিপাররা যা দেখবে")}</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {input("display_name", t("First name only *", "শুধু ডাকনাম *"), { maxLength: 20, placeholder: t("Shihab", "শিহাব") })}
          {input("experience_years", t("Years of experience *", "কত বছরের অভিজ্ঞতা *"), { type: "number", min: 0, max: 40 })}
          {select("campaign_type", t("Main campaign type *", "প্রধান ক্যাম্পেইন ধরন *"), CAMPAIGN_TYPES)}
          {select("niche", t("Main category *", "প্রধান ক্যাটাগরি *"), NICHES)}
        </div>
        <Toggles title={t("Platforms *", "প্ল্যাটফর্ম *")} map={PLATFORMS} value={form.platforms} onChange={(v) => put("platforms", v)} lang={lang} error={err(errors, "platforms")} />
        <Toggles title={t("What the dropshipper gets", "ড্রপশিপার যা যা পাবে")} map={CAPABILITIES} value={form.capabilities} onChange={(v) => put("capabilities", v)} lang={lang} />
        <Toggles title={t("Tracking you can set up", "যে ট্র্যাকিং সেটআপ করতে পারেন")} map={TRACKING} value={form.tracking} onChange={(v) => put("tracking", v)} lang={lang} />

        <div className="space-y-3 rounded-xl border border-slate-200 p-3.5 dark:border-slate-700">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-slate-100">{t("Your prices", "আপনার দাম")}</h3>
          <p className="text-xs text-slate-500">{t("Write what you want to get. ResellerBrain adds its own charge on top, and dropshippers see that total.", "আপনি যত পেতে চান তা লিখুন। ResellerBrain এর উপর নিজের চার্জ যোগ করে, ড্রপশিপাররা সেই মোট দাম দেখে।")}</p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {input("base_dollar_rate", t("Dollar rate (৳ for $1) *", "ডলার রেট ($1 = কত ৳) *"), { type: "number", min: 80, max: 300, step: "0.01", placeholder: "140" })}
            <div>
              <label htmlFor="ae-fee_model" className={label}>{t("Service charge type *", "সার্ভিস চার্জের ধরন *")}</label>
              <select id="ae-fee_model" value={form.fee_model} onChange={set("fee_model")} className={field}>
                <option value="flat">{t("One fixed charge", "একটি নির্দিষ্ট চার্জ")}</option>
                <option value="slab">{t("By ad spend (steps)", "অ্যাড খরচ অনুযায়ী (ধাপে ধাপে)")}</option>
              </select>
            </div>
          </div>
          {form.fee_model === "flat" ? input("fee_flat", t("Service charge ৳ *", "সার্ভিস চার্জ ৳ *"), { type: "number", min: 0, placeholder: "2000" }) : (
            <div className="space-y-2">
              {form.fee_slabs.map((s, i) => (
                <div key={i} className="flex items-center gap-2">
                  <input type="number" min="1" value={s.up_to_usd} onChange={(e) => setSlab(i, "up_to_usd", e.target.value)} aria-label={t("Ad spend up to $", "অ্যাড খরচ সর্বোচ্চ $")} placeholder={t("Up to $ (empty = above)", "সর্বোচ্চ $ (ফাঁকা = এর বেশি)")} className={field} />
                  <input type="number" min="0" value={s.fee} onChange={(e) => setSlab(i, "fee", e.target.value)} aria-label={t("Charge ৳", "চার্জ ৳")} placeholder={t("Charge ৳", "চার্জ ৳")} className={field} />
                  <button type="button" disabled={form.fee_slabs.length === 1} onClick={() => put("fee_slabs", form.fee_slabs.filter((_, j) => j !== i))} aria-label={t("Remove", "মুছুন")} className="p-2 text-slate-400 hover:text-rose-600 disabled:opacity-30"><Trash2 className="h-4 w-4" /></button>
                </div>
              ))}
              {err(errors, "fee_slabs")}
              {form.fee_slabs.length < 8 && <button type="button" onClick={() => put("fee_slabs", [...form.fee_slabs, { up_to_usd: "", fee: "" }])} className="inline-flex items-center gap-1 text-xs font-bold text-teal-700 hover:underline"><Plus className="h-3.5 w-3.5" />{t("Add step", "ধাপ যোগ করুন")}</button>}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {input("min_daily_budget_usd", t("Smallest daily budget $ *", "সর্বনিম্ন দৈনিক বাজেট $ *"), { type: "number", min: 1, step: "0.5", placeholder: "2" })}
          {input("launch_hours_min", t("Starts in: from (hours) *", "শুরু হতে: কমপক্ষে (ঘণ্টা) *"), { type: "number", min: 1 })}
          {input("launch_hours_max", t("Starts in: at most (hours) *", "শুরু হতে: সর্বোচ্চ (ঘণ্টা) *"), { type: "number", min: 1 })}
        </div>
        <div>
          <label htmlFor="ae-note" className={label}>{t("How you grow the budget (optional)", "বাজেট কীভাবে বাড়ান (ঐচ্ছিক)")}</label>
          <textarea id="ae-note" rows={3} maxLength={500} value={form.scaling_note} onChange={set("scaling_note")} className={field} />
          {err(errors, "scaling_note")}
        </div>
        <button type="submit" disabled={isLoading} className={`${primary} w-full sm:w-auto`}>{isLoading && <Loader2 className="h-4 w-4 animate-spin" />}{t("Save", "সেভ করুন")}</button>
      </form>
      <div className="lg:sticky lg:top-4 lg:col-span-4">
        <span className={label}>{t("Preview (your price, before ResellerBrain's charge)", "প্রিভিউ (আপনার দাম, ResellerBrain-এর চার্জ ছাড়া)")}</span>
        <ExpertCard expert={preview} lang={lang} />
      </div>
    </div>
  );
}

const emptyProof = { kind: "spend", account_no: 1, campaign_type: "purchase", niche: "", caption: "", metrics: {} };
const PROOF_STATUS = { pending: ["Being checked", "যাচাই চলছে", "bg-amber-100 text-gray-900"], approved: ["Live", "লাইভ", "bg-emerald-100 text-emerald-800"], rejected: ["Not accepted", "গ্রহণ হয়নি", "bg-rose-100 text-rose-800"] };

function Proofs({ proofs, max }) {
  const { t, lang, expertId } = usePartnerPrefs();
  const [form, setForm] = useState(emptyProof);
  const [files, setFiles] = useState([]);
  const [zoom, setZoom] = useState(null);
  const [busy, setBusy] = useState(false);
  const [add] = useAddMyProofMutation();
  const [remove, { isLoading: removing }] = useDeleteMyProofMutation();
  const [ask, question] = useAsk(lang);
  const put = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const metrics = form.kind === "spend" ? ["spend_usd"] : Object.keys(METRICS);

  const submit = async (e) => {
    e.preventDefault();
    if (!files.length) { toast.error(t("Choose a screenshot.", "একটি স্ক্রিনশট বাছাই করুন।")); return; }
    setBusy(true);
    const left = [...files];
    try {
      while (left.length) {
        const fd = new FormData();
        fd.append("kind", form.kind);
        if (form.kind === "spend") fd.append("account_no", form.account_no);
        else fd.append("campaign_type", form.campaign_type);
        if (form.niche && form.kind !== "spend") fd.append("niche", form.niche);
        if (form.caption.trim()) fd.append("caption", form.caption.trim());
        metrics.forEach((k) => form.metrics[k] && fd.append(`metrics[${k}]`, form.metrics[k]));
        fd.append("image", left[0]);
        await add({ expertId, form: fd }).unwrap();
        left.shift();
      }
      setForm((f) => ({ ...emptyProof, kind: f.kind, account_no: f.account_no }));
      toast.success(t("Added. Dropshippers see it after ResellerBrain checks it.", "যোগ হয়েছে। ResellerBrain যাচাই করার পর ড্রপশিপাররা দেখবে।"));
    } catch (x) {
      toast.error(x?.data?.message || t("Could not upload.", "আপলোড করা যায়নি।"));
    } finally {
      setFiles(left); // only the ones that did not go through
      setBusy(false);
    }
  };
  const del = async (p) => {
    if (!(await ask({ title: t("Delete this screenshot?", "এই স্ক্রিনশটটি মুছে ফেলবেন?"), yes: t("Delete", "মুছুন"), danger: true }))) return;
    try { await remove({ expertId, id: p.id }).unwrap(); } catch (x) { toast.error(x?.data?.message || t("Could not delete.", "মুছে ফেলা যায়নি।")); }
  };

  return (
    <section className={`${panel} space-y-4 p-5`}>
      {question}
      <div>
        <h2 className="text-base font-extrabold text-slate-900 dark:text-slate-100">{t("Proof screenshots", "প্রুফ স্ক্রিনশট")} <span className="font-semibold text-slate-400">· {proofs.length}/{max}</span></h2>
        <p className="mt-1 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-gray-900">{t("Cover your name, page name, account ID, card number and photo before you upload. Screenshots that show them are not accepted.", "আপলোডের আগে আপনার নাম, পেজের নাম, অ্যাকাউন্ট আইডি, কার্ড নম্বর ও ছবি ঢেকে দিন। এগুলো দেখা গেলে স্ক্রিনশট গ্রহণ করা হবে না।")}</p>
      </div>
      <form onSubmit={submit} noValidate className="space-y-3 rounded-xl bg-slate-50 p-3.5 dark:bg-slate-800/60">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <label className={label}>{t("What is it?", "এটি কী?")}
            <select value={form.kind} onChange={(e) => put("kind", e.target.value)} className={`${field} mt-1`}>{Object.keys(PROOF_KINDS).map((k) => <option key={k} value={k}>{pick(PROOF_KINDS, k, lang)}</option>)}</select>
          </label>
          {form.kind === "spend" ? (
            <label className={label}>{t("Which ad account?", "কোন অ্যাড অ্যাকাউন্ট?")}
              <select value={form.account_no} onChange={(e) => put("account_no", e.target.value)} className={`${field} mt-1`}>{Array.from({ length: 10 }, (_, i) => <option key={i} value={i + 1}>{t("Ad account", "অ্যাড অ্যাকাউন্ট")} {i + 1}</option>)}</select>
            </label>
          ) : (
            <>
              <label className={label}>{t("Campaign", "ক্যাম্পেইন")}
                <select value={form.campaign_type} onChange={(e) => put("campaign_type", e.target.value)} className={`${field} mt-1`}>{Object.keys(PROOF_CAMPAIGNS).map((k) => <option key={k} value={k}>{pick(PROOF_CAMPAIGNS, k, lang)}</option>)}</select>
              </label>
              <label className={label}>{t("Category", "ক্যাটাগরি")}
                <select value={form.niche} onChange={(e) => put("niche", e.target.value)} className={`${field} mt-1`}><option value="">—</option>{NICHES.map(([v]) => <option key={v} value={v}>{labelOf(NICHES, v, lang)}</option>)}</select>
              </label>
            </>
          )}
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {metrics.map((k) => <label key={k} className={label}>{pick(METRICS, k, lang)}<input type="number" min="0" step="any" value={form.metrics[k] ?? ""} onChange={(e) => put("metrics", { ...form.metrics, [k]: e.target.value })} className={`${field} mt-1`} /></label>)}
        </div>
        <label className={label}>{t("Short note (optional)", "ছোট নোট (ঐচ্ছিক)")}<input value={form.caption} maxLength={120} onChange={(e) => put("caption", e.target.value)} className={`${field} mt-1`} /></label>
        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-white px-4 text-xs font-bold text-slate-700 hover:border-teal-400 dark:bg-slate-900 dark:text-slate-300">
            <ImagePlus className="h-4 w-4" />{files.length ? `${files.length} ${t("chosen", "টি বাছাই হয়েছে")}` : t("Choose screenshots", "স্ক্রিনশট বাছাই করুন")}
            <input type="file" multiple accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => { setFiles([...e.target.files]); e.target.value = ""; }} />
          </label>
          <button type="submit" disabled={busy || !files.length} className={primary}>{busy && <Loader2 className="h-4 w-4 animate-spin" />}{t("Upload", "আপলোড করুন")}</button>
          <span className="text-[11px] text-slate-500">JPG / PNG / WebP, {t("max 4 MB each", "প্রতিটি সর্বোচ্চ 4 MB")}</span>
        </div>
      </form>
      {proofs.length > 0 && (
        <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 lg:grid-cols-3">
          {proofs.map((p) => {
            const [en, bn, cls] = PROOF_STATUS[p.status];
            return <ProofTile key={p.id} proof={p} lang={lang} onZoom={setZoom} footer={(
              <>
                <span className="flex items-center justify-between pt-1">
                  <span className={`rounded px-1.5 py-0.5 font-bold ${cls}`}>{t(en, bn)}</span>
                  <button type="button" disabled={removing} onClick={() => del(p)} aria-label={t("Delete", "মুছুন")} className="p-1 text-slate-400 hover:text-rose-600"><Trash2 className="h-4 w-4" /></button>
                </span>
                {p.reject_reason && <span className="block font-semibold text-rose-700">{p.reject_reason}</span>}
              </>
            )} />;
          })}
        </div>
      )}
      {zoom && <ImageViewer {...zoom} onClose={() => setZoom(null)} />}
    </section>
  );
}

export default function AdExpertProfile() {
  const { t, expertId } = usePartnerPrefs();
  const { data, isLoading, isError, refetch } = useGetMyAdProfileQuery(expertId);
  const d = data?.data;
  if (isLoading) return <div className={panel}><StateMessage loading title={t("Loading…", "লোড হচ্ছে…")} /></div>;
  if (isError || !d) return <div className={panel}><StateMessage title={t("Could not load your profile", "প্রোফাইল লোড করা যায়নি")} retry={refetch} /></div>;
  const steps = {
    details: t("Fill in the form below", "নিচের ফর্মটি পূরণ করুন"), price: t("Set your dollar rate and service charge", "ডলার রেট ও সার্ভিস চার্জ দিন"),
    listed: t("Turn on \"Show me in the marketplace\" under My profile", "\"প্রোফাইল\" ট্যাবে \"মার্কেটপ্লেসে আমাকে দেখান\" চালু করুন"),
    verified: t("Wait for ResellerBrain to verify you", "ResellerBrain আপনাকে ভেরিফাই করবে, অপেক্ষা করুন"),
  };
  return (
    <div className="space-y-6">
      {d.missing.length === 0 ? (
        <p className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-bold text-emerald-900"><CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />{t("Dropshippers can see you now.", "ড্রপশিপাররা এখন আপনাকে দেখতে পাচ্ছে।")}</p>
      ) : (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-gray-900">
          <p className="flex items-center gap-2 font-bold"><CircleAlert className="h-5 w-5 shrink-0 text-amber-600" />{t("Dropshippers can not see you yet. Still to do:", "ড্রপশিপাররা এখনো আপনাকে দেখছে না। যা বাকি:")}</p>
          <ul className="mt-1.5 list-disc space-y-0.5 pl-10 text-xs">{d.missing.map((k) => <li key={k}>{steps[k]}</li>)}</ul>
        </div>
      )}
      <ProfileForm data={d} />
      <Proofs proofs={d.proofs} max={d.max_proofs} />
    </div>
  );
}
