import { useState } from "react";
import PropTypes from "prop-types";
import { CalendarDays, Check, ImagePlus, Loader2, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { useAddHireReportMutation, useDeleteHireReportMutation, useReviewHireReportMutation } from "../../redux/features/marketerSafety";
import { readyToUpload } from "../../utils/privateFile.utils";
import ImageViewer from "./ImageViewer";
import { useAsk } from "./AskDialog";
import { usd } from "./adExpert";
import { imageUrl, makeT } from "./freelanceData";

/**
 * Daily ad results of a running job: screenshots of Ads Manager and the numbers of that day.
 * The marketer (or an admin for them) sends them, an admin looks at the picture, then the dropshipper sees them.
 */
const label = "block text-xs font-semibold text-gray-700";
const input = "mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-normal text-gray-900";
const solid = "inline-flex items-center justify-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-sm font-bold text-white hover:bg-teal-700 disabled:opacity-50";
const ghost = "inline-flex items-center justify-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50";
const STATUS = {
  pending: ["To check", "যাচাই হচ্ছে", "bg-amber-100 text-amber-900"],
  approved: ["Dropshipper sees it", "ড্রপশিপার দেখছে", "bg-emerald-100 text-emerald-800"],
  rejected: ["Not accepted", "গ্রহণ হয়নি", "bg-rose-100 text-rose-800"],
};
const today = () => new Date(Date.now() + 6 * 3600e3).toISOString().slice(0, 10); // Dhaka
const day = (d, lang) => new Date(`${d}T00:00:00`).toLocaleDateString(lang === "bn" ? "bn-BD" : "en-GB", { weekday: "short", day: "numeric", month: "long" });
const count = (n, lang) => Number(n).toLocaleString(lang === "bn" ? "bn-BD" : "en-US");
/** What a result is depends on the campaign. */
const resultName = (campaign, t) => (campaign === "message" ? t("Messages", "মেসেজ") : campaign === "purchase" ? t("Orders", "অর্ডার") : t("Results", "রেজাল্ট"));

function Numbers({ r, campaign, lang }) {
  const t = makeT(lang);
  const one = resultName(campaign, t);
  const all = [
    [t("Spent", "খরচ"), r.spend_usd != null && usd(r.spend_usd, lang)], [t("Reach", "রিচ"), r.reach != null && count(r.reach, lang)], [t("Clicks", "ক্লিক"), r.clicks != null && count(r.clicks, lang)],
    [one, r.results != null && count(r.results, lang)], [t("Cost per result", "প্রতি রেজাল্টে খরচ"), r.cost_per_result != null && usd(r.cost_per_result, lang)], ["ROAS", r.roas != null && count(r.roas, lang)],
  ].filter(([, v]) => v);
  if (!all.length) return null;
  return <dl className="flex flex-wrap gap-1.5">{all.map(([k, v]) => <div key={k} className="rounded-lg border border-gray-100 bg-gray-50 px-2.5 py-1"><dt className="text-[11px] text-gray-600">{k}</dt><dd className="text-sm font-extrabold tabular-nums text-gray-900">{v}</dd></div>)}</dl>;
}
Numbers.propTypes = { r: PropTypes.object.isRequired, campaign: PropTypes.string, lang: PropTypes.string };

export function ReportRow({ r, viewer, campaign, lang = "en", head, onDelete }) {
  const t = makeT(lang);
  const [zoom, setZoom] = useState(null);
  const [review, { isLoading }] = useReviewHireReportMutation();
  const [ask, question] = useAsk("en");
  const status = viewer !== "dropshipper" && STATUS[r.status];
  const answer = async (approve) => {
    const reason = approve ? {} : await ask({
      title: `Do not accept the results of ${r.report_date}?`, reason: { label: "Why? The marketer will see this", required: true, quick: ["A phone number or name is visible", "The screenshot can not be read", "The numbers do not match the screenshot", "Wrong date"] }, yes: "Do not accept", danger: true,
    });
    if (!reason) return;
    try { await review({ reportId: r.id, approve, reason: reason.reason }).unwrap(); toast.success(approve ? "The dropshipper sees it now." : "Saved. The marketer was told."); } catch (err) { toast.error(err?.data?.message || "Could not save."); }
  };
  return (
    <li className="space-y-2 py-3 text-xs text-gray-700">
      {question}
      {head}
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-sm font-bold text-gray-900">{day(r.report_date, lang)}</p>
        {status && <span className={`rounded px-2 py-0.5 text-[11px] font-bold ${status[2]}`}>{t(status[0], status[1])}</span>}
        {onDelete && r.status !== "approved" && <button type="button" onClick={() => onDelete(r)} aria-label={t("Delete", "মুছুন")} className="ml-auto p-1.5 text-gray-400 hover:text-rose-600"><Trash2 className="h-4 w-4" /></button>}
      </div>
      <Numbers r={r} campaign={campaign} lang={lang} />
      {r.note && <p className="whitespace-pre-line break-words text-sm">{r.note}</p>}
      {r.reject_reason && <p className="break-words font-semibold text-rose-700">{r.reject_reason}</p>}
      <div className="flex flex-wrap gap-2">{(r.images || []).map((src, i) => (
        <button key={src} type="button" onClick={() => setZoom(imageUrl(src))} aria-label={`${t("Open screenshot", "স্ক্রিনশট দেখুন")} ${count(i + 1, lang)}`} className="h-20 w-28 cursor-zoom-in overflow-hidden rounded-lg border border-gray-200 bg-gray-100"><img src={imageUrl(src)} alt="" loading="lazy" className="h-full w-full object-cover" /></button>
      ))}</div>
      {viewer === "admin" && (
        <div className="flex flex-wrap gap-2">
          {r.status !== "approved" && <button type="button" disabled={isLoading} onClick={() => answer(true)} className={ghost}><Check className="h-3.5 w-3.5 text-emerald-600" />Show to the dropshipper</button>}
          {r.status !== "rejected" && <button type="button" disabled={isLoading} onClick={() => answer(false)} className={ghost}><X className="h-3.5 w-3.5 text-rose-600" />Reject</button>}
        </div>
      )}
      {zoom && <ImageViewer src={zoom} onClose={() => setZoom(null)} />}
    </li>
  );
}
ReportRow.propTypes = { r: PropTypes.object.isRequired, viewer: PropTypes.string.isRequired, campaign: PropTypes.string, lang: PropTypes.string, head: PropTypes.node, onDelete: PropTypes.func };

const EMPTY = { note: "", spend_usd: "", reach: "", clicks: "", results: "", cost_per_result: "", roas: "" };

function ReportForm({ hire, lang, expertId, onDone }) {
  const t = makeT(lang);
  const [form, setForm] = useState({ report_date: today(), ...EMPTY });
  const [files, setFiles] = useState([]);
  const [masked, setMasked] = useState(false);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [add] = useAddHireReportMutation();
  const most = hire.reports.max_images;
  const put = (k) => (e) => { const v = e.target.value; setForm((f) => ({ ...f, [k]: v })); };
  const pick = (e) => {
    const picked = [...(e.target.files || [])];
    e.target.value = "";
    if (files.length + picked.length > most) toast.error(t(`Up to ${most} screenshots.`, `সর্বোচ্চ ${count(most, "bn")}টি স্ক্রিনশট।`));
    setFiles((f) => [...f, ...picked].slice(0, most));
  };
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const images = await Promise.all(files.map((f) => readyToUpload(f)));
      if (images.includes(null)) { toast.error(t("A screenshot is too large.", "একটি স্ক্রিনশট অনেক বড়।")); return; }
      const res = await add({ expertId, id: hire.id, ...form, images, masked: 1 }).unwrap();
      toast.success(expertId ? "Added. The dropshipper sees it now." : t(res.message, "পাঠানো হয়েছে। ResellerBrain যাচাই করার পর ড্রপশিপার দেখবে।"));
      onDone();
    } catch (err) {
      setErrors(err?.data?.errors || {});
      toast.error(err?.data?.message || t("Could not send.", "পাঠানো যায়নি।"));
    } finally {
      setBusy(false);
    }
  };
  const Err = (k) => errors[k] && <span className="mt-1 block text-[11px] font-semibold text-rose-600">{errors[k][0]}</span>;
  const number = (k, name, step = "1") => <label className={label}>{name}<input type="number" inputMode="decimal" min="0" step={step} value={form[k]} onChange={put(k)} className={input} />{Err(k)}</label>;

  return (
    <form onSubmit={submit} className="space-y-3 rounded-lg bg-gray-50 p-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className={label}>{t("Date of the results", "কোন দিনের রেজাল্ট")}<input type="date" required min={hire.reports.first_day} max={today()} value={form.report_date} onChange={put("report_date")} className={input} />{Err("report_date")}</label>
        <div className={label}>{t(`Screenshots (up to ${most})`, `স্ক্রিনশট (সর্বোচ্চ ${count(most, "bn")}টি)`)}
          <label className={`${ghost} mt-1 w-full cursor-pointer py-2.5 focus-within:ring-2 focus-within:ring-teal-500 ${files.length >= most ? "pointer-events-none opacity-50" : ""}`}><ImagePlus className="h-4 w-4" />{t("Choose pictures", "ছবি বাছাই করুন")}
            <input type="file" multiple accept="image/png,image/jpeg,image/webp" onChange={pick} className="sr-only" />
          </label>
        </div>
      </div>
      {files.length > 0 && <ul className="space-y-1">{files.map((f, i) => (
        <li key={`${f.name}-${i}`} className="flex items-center justify-between gap-2 rounded border border-gray-200 bg-white px-2 py-1 text-xs text-gray-700"><span className="min-w-0 truncate">{f.name}</span><button type="button" onClick={() => setFiles((x) => x.filter((_, j) => j !== i))} aria-label={`${t("Remove", "বাদ দিন")} ${f.name}`} className="p-1 text-gray-400 hover:text-rose-600"><X className="h-4 w-4" /></button></li>
      ))}</ul>}
      <fieldset>
        <legend className="text-xs text-gray-600">{t("Numbers of that day, only the ones you have", "ঐ দিনের হিসাব, যেগুলো আছে সেগুলো দিন")}</legend>
        <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {number("spend_usd", t("Spent ($)", "খরচ ($)"), "0.01")}{number("reach", t("Reach", "রিচ"))}{number("clicks", t("Clicks", "ক্লিক"))}
          {number("results", resultName(hire.details?.campaign, t))}{number("cost_per_result", t("Cost per result ($)", "প্রতি রেজাল্টে খরচ ($)"), "0.01")}{number("roas", "ROAS", "0.01")}
        </div>
      </fieldset>
      <label className={label}>{t("Short note", "ছোট নোট")}<textarea rows={2} maxLength={500} value={form.note} onChange={put("note")} placeholder={t("What went well, what you changed", "কী ভালো হয়েছে, কী বদলেছেন")} className={input} />{Err("note")}</label>
      <label className="flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-gray-900">
        <input type="checkbox" checked={masked} onChange={(e) => setMasked(e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-teal-600" />
        <span>{t("I hid every phone number, email, account name and account ID in the screenshots.", "স্ক্রিনশটে ফোন নম্বর, ইমেইল, অ্যাকাউন্টের নাম ও ID ঢেকে দিয়েছি।")}</span>
      </label>
      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={busy || !files.length || !masked} className={solid}>{busy && <Loader2 className="h-4 w-4 animate-spin" />}{t("Send results", "রেজাল্ট পাঠান")}</button>
        <button type="button" onClick={onDone} className={ghost}>{t("Close", "বন্ধ করুন")}</button>
      </div>
    </form>
  );
}
ReportForm.propTypes = { hire: PropTypes.object.isRequired, lang: PropTypes.string, expertId: PropTypes.number, onDone: PropTypes.func.isRequired };

/** viewer: dropshipper | freelancer | admin */
export default function DailyReports({ hire, viewer, lang = "en" }) {
  const t = makeT(lang);
  const [open, setOpen] = useState(false);
  const [all, setAll] = useState(false);
  const [remove] = useDeleteHireReportMutation();
  const [ask, question] = useAsk(lang);
  const block = hire.reports;
  if (!block || (!block.can_add && !block.rows.length && !(viewer === "dropshipper" && hire.status === "active"))) return null;
  const s = block.state;
  const del = async (r) => {
    if (!(await ask({ title: t("Delete these results?", "এই রেজাল্ট মুছবেন?"), yes: t("Delete", "মুছুন"), danger: true }))) return;
    try { await remove({ id: hire.id, reportId: r.id }).unwrap(); } catch (err) { toast.error(err?.data?.message || t("Could not delete.", "মোছা যায়নি।")); }
  };
  const rows = all ? block.rows : block.rows.slice(0, 5);

  return (
    <section id="hire-reports" className="scroll-mt-4 space-y-3 rounded-xl border border-gray-200 bg-white p-4">
      {question}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-1.5 text-sm font-bold text-gray-900"><CalendarDays className="h-4 w-4 text-teal-600" />{t("Daily ad results", "প্রতিদিনের অ্যাডের রেজাল্ট")}</h3>
        {block.can_add && !open && <button type="button" onClick={() => setOpen(true)} className={s.today_done || viewer === "admin" ? ghost : solid}><ImagePlus className="h-4 w-4" />{viewer === "admin" ? "Add for the expert" : t("Add results", "রেজাল্ট দিন")}</button>}
      </div>
      {s?.missing_days > 0 && <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-gray-900">{t(`No results for ${s.missing_days} day${s.missing_days > 1 ? "s" : ""}.`, `${count(s.missing_days, "bn")} দিনের রেজাল্ট দেওয়া হয়নি।`)} {(s.missing || []).map((d) => day(d, lang)).join(", ")}</p>}
      {open && <ReportForm hire={hire} lang={lang} expertId={viewer === "admin" ? hire.freelancer?.id : undefined} onDone={() => setOpen(false)} />}
      {rows.length ? <ul className="divide-y divide-gray-100">{rows.map((r) => <ReportRow key={r.id} r={r} viewer={viewer} lang={lang} campaign={hire.details?.campaign} onDelete={viewer === "freelancer" ? del : undefined} />)}</ul>
        : !open && <p className="text-xs text-gray-600">{viewer === "dropshipper" ? "এখনো কোনো রেজাল্ট আসেনি। এলে এখানে দেখবেন।" : t("Send a screenshot of Ads Manager every day while the ads run.", "অ্যাড চলার সময় প্রতিদিন Ads Manager-এর স্ক্রিনশট দিন।")}</p>}
      {block.rows.length > 5 && <button type="button" onClick={() => setAll((v) => !v)} className={`${ghost} w-full`}>{all ? t("Show less", "কম দেখুন") : t(`Show all ${block.rows.length}`, `সব ${count(block.rows.length, "bn")}টি দেখুন`)}</button>}
    </section>
  );
}
DailyReports.propTypes = { hire: PropTypes.object.isRequired, viewer: PropTypes.string.isRequired, lang: PropTypes.string };
