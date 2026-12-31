import { useState } from "react";
import PropTypes from "prop-types";
import { CheckCircle2, Loader2, ShieldCheck, Trash2, Upload, XCircle } from "lucide-react";
import { toast } from "sonner";
import {
  useDeleteMyDocumentMutation, useGetMarketerDocumentsQuery, useReviewMarketerDocumentMutation, useSaveMarketerDocumentMutation,
} from "../../redux/features/marketerSafety";
import { FILE_TYPES, readyToUpload } from "../../utils/privateFile.utils";
import { useAsk } from "../freelance/AskDialog";
import { makeT } from "../freelance/freelanceData";
import PrivateFile from "./PrivateFile";

/** NID and proof of being an ad expert. Without marketerId: the marketer's own papers. With it: an admin checks them. */
const NAMES_BN = {
  nid_front: "NID কার্ডের সামনের দিক", nid_back: "NID কার্ডের পেছনের দিক", meta_certificate: "Meta Blueprint / Ads সার্টিফিকেট", business_manager: "Business Manager ID বা ভেরিফিকেশনের স্ক্রিনশট",
  trade_license: "ট্রেড লাইসেন্স বা এজেন্সি রেজিস্ট্রেশন", etin: "e-TIN সার্টিফিকেট", portfolio: "পোর্টফোলিও বা LinkedIn লিংক", account_proof: "নিজের অ্যাড অ্যাকাউন্টের প্রমাণ",
};
const STATUS = {
  pending: ["To check", "যাচাই হচ্ছে", "bg-amber-100 text-amber-900"],
  approved: ["Verified", "যাচাই হয়েছে", "bg-emerald-100 text-emerald-800"],
  rejected: ["Not accepted", "গ্রহণ হয়নি", "bg-rose-100 text-rose-800"],
};
const ghost = "inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50";

function Paper({ row, marketerId, lang, ask }) {
  const t = makeT(lang);
  const [save, { isLoading: saving }] = useSaveMarketerDocumentMutation();
  const [remove, { isLoading: removing }] = useDeleteMyDocumentMutation();
  const [review, { isLoading: checking }] = useReviewMarketerDocumentMutation();
  const [text, setText] = useState(row.document?.value || "");
  const [shrinking, setShrinking] = useState(false);
  const d = row.document;
  const name = t(row.name, NAMES_BN[row.type]);
  const busy = saving || removing || checking || shrinking;
  const run = async (promise, done) => {
    try { await promise.unwrap(); toast.success(done); } catch (err) { toast.error(err?.data?.message || t("Could not save.", "সেভ হয়নি।")); }
  };
  const pick = async (e) => {
    const el = e.target;
    const picked = el.files?.[0];
    if (!picked) return;
    setShrinking(true);
    const file = await readyToUpload(picked);
    setShrinking(false);
    el.value = "";
    if (!file) { toast.error(t("This file is larger than 2 MB. Choose a smaller one.", "ফাইলটি ২ MB-এর বেশি। ছোট ফাইল দিন।")); return; }
    run(save({ marketerId, type: row.type, file }), t("Saved.", "সেভ হয়েছে।"));
  };
  const reject = async () => {
    const answer = await ask({ title: `Do not accept: ${row.name}?`, reason: { label: "Why? The marketer will see this", required: true, quick: ["The photo is not clear", "The name does not match", "The document is not complete", "Wrong document"] }, yes: "Do not accept", danger: true });
    if (answer) run(review({ id: d.id, status: "rejected", reason: answer.reason }), "Saved.");
  };
  const del = async () => {
    if (await ask({ title: t(`Delete: ${name}?`, `মুছবেন: ${name}?`), yes: t("Delete", "মুছুন"), danger: true })) run(remove(d.id), t("Deleted.", "মোছা হয়েছে।"));
  };
  const status = d && STATUS[d.status];

  return (
    <li className="space-y-2 py-3">
      <div className="flex flex-wrap items-center gap-2">
        <p className="min-w-0 flex-1 basis-52 text-sm font-semibold text-gray-900">{name}{row.required && <span className="text-rose-600"> *</span>}</p>
        {status ? <span className={`rounded px-2 py-0.5 text-[11px] font-bold ${status[2]}`}>{t(status[0], status[1])}</span> : <span className="text-[11px] text-gray-500">{t("Not given", "দেওয়া হয়নি")}</span>}
      </div>
      {d?.value && <p className="break-all text-xs text-gray-700">{/^https?:\/\//i.test(d.value) ? <a href={d.value} target="_blank" rel="noreferrer nofollow" className="font-semibold text-teal-700 underline">{d.value}</a> : d.value}</p>}
      {d?.reason && <p className="break-words text-xs text-rose-700">{d.reason}</p>}
      <div className="flex flex-wrap items-center gap-2">
        {d?.has_file && <PrivateFile path={marketerId ? `/admin/marketers/documents/${d.id}/file` : `/marketer/documents/${d.id}/file`} label={t("Open", "দেখুন")} />}
        {marketerId && d && d.status !== "approved" && <button type="button" disabled={busy} onClick={() => run(review({ id: d.id, status: "approved" }), "Verified.")} className={`${ghost} !border-emerald-600 !text-emerald-700`}><CheckCircle2 className="h-3.5 w-3.5" />Verify</button>}
        {marketerId && d && d.status !== "rejected" && <button type="button" disabled={busy} onClick={reject} className={ghost}><XCircle className="h-3.5 w-3.5 text-rose-600" />Reject</button>}
        {row.can_file && (
          <label className={`${ghost} cursor-pointer focus-within:ring-2 focus-within:ring-teal-500 ${busy ? "pointer-events-none opacity-50" : ""}`}>
            {saving || shrinking ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
            {d ? t("Replace", "বদলান") : t("Upload photo or PDF", "ছবি বা PDF দিন")}
            <input type="file" accept={FILE_TYPES} onChange={pick} className="sr-only" aria-label={`${t("Upload", "আপলোড")}: ${name}`} />
          </label>
        )}
        {!marketerId && d && !row.required && <button type="button" disabled={busy} onClick={del} aria-label={`${t("Delete", "মুছুন")}: ${name}`} className="p-1.5 text-gray-400 hover:text-rose-600"><Trash2 className="h-4 w-4" /></button>}
      </div>
      {row.can_text && (
        <form onSubmit={(e) => { e.preventDefault(); run(save({ marketerId, type: row.type, value: text.trim() }), t("Saved.", "সেভ হয়েছে।")); }} className="flex gap-2">
          <input value={text} onChange={(e) => setText(e.target.value)} maxLength={500} aria-label={name} placeholder={row.can_file ? t("or write the ID or link", "অথবা ID বা লিংক লিখুন") : "https://"}
            className="min-w-0 flex-1 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs text-gray-900" />
          <button type="submit" disabled={busy || !text.trim() || text.trim() === d?.value} className={ghost}>{t("Save", "সেভ করুন")}</button>
        </form>
      )}
    </li>
  );
}
Paper.propTypes = { row: PropTypes.object.isRequired, marketerId: PropTypes.number, lang: PropTypes.string, ask: PropTypes.func.isRequired };

export default function Documents({ marketerId, lang = "en" }) {
  const t = makeT(lang);
  const { data, isLoading, isError, refetch } = useGetMarketerDocumentsQuery(marketerId);
  const [ask, question] = useAsk(lang);
  const sheet = data?.data;
  if (isLoading) return <p className="py-10 text-center"><Loader2 className="mx-auto h-6 w-6 animate-spin text-gray-400" /></p>;
  if (isError || !sheet) return <p className="py-6 text-center text-sm text-gray-700">{t("Could not load the documents.", "ডকুমেন্ট লোড করা যায়নি।")} <button type="button" onClick={refetch} className="font-bold text-teal-700 underline">{t("Try again", "আবার চেষ্টা করুন")}</button></p>;
  const group = (required) => sheet.documents.filter((r) => r.required === required).map((r) => <Paper key={`${r.type}-${r.document?.updated_at || ""}`} row={r} marketerId={marketerId} lang={lang} ask={ask} />);

  return (
    <section id="documents" className="scroll-mt-4 space-y-3 rounded-xl border border-gray-200 bg-white p-4 text-gray-900">
      {question}
      <div>
        <h2 className="flex items-center gap-1.5 text-base font-bold"><ShieldCheck className="h-5 w-5 text-teal-600" />{t("Security documents", "নিরাপত্তার কাগজপত্র")}</h2>
        <p className="mt-0.5 text-xs text-gray-600">{marketerId ? "Only accounts admins can open these. Every opening is written in the history." : t("Only the ResellerBrain team can see these. Dropshippers never see them.", "শুধু ResellerBrain টিম এগুলো দেখতে পারে। ড্রপশিপার কখনো দেখবে না।")}</p>
      </div>
      {!sheet.nid_checked && (
        <p className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-gray-900">
          {marketerId ? (sheet.nid_given ? "Check both sides of the NID and press Verify." : "The NID is not complete. If it came by WhatsApp, upload it here.")
            : sheet.nid_given ? t("Your NID is being checked.", "আপনার NID যাচাই করা হচ্ছে।") : t("Please give both sides of your NID.", "আপনার NID-এর দুই দিকের ছবি দিন।")}
        </p>
      )}
      <ul className="divide-y divide-gray-100">{group(true)}</ul>
      <div className="border-t border-gray-200 pt-3">
        <h3 className="text-sm font-bold">{t("Ad expert papers (optional)", "অ্যাড এক্সপার্টের কাগজ (ঐচ্ছিক)")}</h3>
        <p className="text-xs text-gray-600">{t("Verified papers add a trust badge that dropshippers see.", "যাচাই হলে ড্রপশিপার আপনার প্রোফাইলে একটি বিশ্বস্ত ব্যাজ দেখবে।")}</p>
        <ul className="divide-y divide-gray-100">{group(false)}</ul>
      </div>
    </section>
  );
}
Documents.propTypes = { marketerId: PropTypes.number, lang: PropTypes.string };
