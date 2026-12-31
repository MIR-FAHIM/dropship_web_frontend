/* eslint-disable react/prop-types */
import { useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Loader2, Pencil, X, XCircle } from "lucide-react";
import { toast } from "sonner";
import {
  useGetAdminExpertQuery, useGetExpertPricingQuery, useReviewProofMutation, useReviewServiceImagesMutation, useSaveAdminExpertMutation, useSaveExpertPricingMutation,
} from "../../../redux/features/freelance";
import { useSetPartnerLevelMutation } from "../../../redux/features/partnerProfile";
import { CAPABILITIES, ExpertCard, PLATFORMS, ProofTile, TRACKING, pick, slabRange } from "../../../components/freelance/adExpert";
import { useAsk } from "../../../components/freelance/AskDialog";
import ImageViewer from "../../../components/freelance/ImageViewer";
import { imageUrl, money } from "../../../components/freelance/freelanceData";

/** Admin → Freelance marketplace → Experts: general markup, and one expert's screenshots, level, checked ad spend and price. */
const input = "w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm";
const button = "rounded-lg bg-teal-600 px-3 py-2 text-xs font-bold text-white hover:bg-teal-700 disabled:opacity-50";
const box = "rounded-xl border border-gray-200 bg-white p-4";
const orNull = (v) => (v === "" || v == null ? null : Number(v));
const fail = (x) => toast.error(x?.data?.message || "Could not save.");

export function PricingBar() {
  const { data } = useGetExpertPricingQuery();
  const p = data?.data;
  return p ? <PricingForm key={`${p.dollar_markup}-${p.fee_markup_percent}`} start={p} /> : null;
}

function PricingForm({ start }) {
  const [dollar, setDollar] = useState(start.dollar_markup);
  const [fee, setFee] = useState(start.fee_markup_percent);
  const [save, { isLoading }] = useSaveExpertPricingMutation();
  const submit = async (e) => {
    e.preventDefault();
    try {
      await save({ dollar_markup: orNull(dollar), fee_markup_percent: orNull(fee) }).unwrap();
      toast.success("Markup saved. Dropshippers see the new prices now.");
    } catch (x) { fail(x); }
  };
  const same = Number(dollar) === start.dollar_markup && Number(fee) === start.fee_markup_percent;
  return (
    <form onSubmit={submit} className={`${box} flex flex-wrap items-end gap-3`}>
      <div className="min-w-[200px] flex-1"><h2 className="text-sm font-bold text-gray-900">ResellerBrain markup for ad experts</h2><p className="text-xs text-gray-600">Added to every expert&apos;s own price, unless the expert has a separate markup.</p></div>
      <label className="w-32 text-xs font-semibold text-gray-700">On each dollar (৳)<input type="number" min="0" max="100" step="0.01" value={dollar} onChange={(e) => setDollar(e.target.value)} className={`${input} mt-1`} /></label>
      <label className="w-32 text-xs font-semibold text-gray-700">Service charge (%)<input type="number" min="0" max="100" step="0.01" value={fee} onChange={(e) => setFee(e.target.value)} className={`${input} mt-1`} /></label>
      <button type="submit" disabled={isLoading || same} className={button}>Save</button>
    </form>
  );
}

function Verdict({ status, onSave, busy }) {
  const [ask, question] = useAsk("en");
  const reject = async () => {
    const reason = (await ask({ title: "Do not accept this picture?", reason: { label: "Why? The expert will see this", required: true, quick: ["Your name or page is visible", "The picture can not be read", "The numbers do not match"] }, yes: "Do not accept", danger: true }))?.reason;
    if (reason) onSave({ status: "rejected", reason });
  };
  const style = { pending: "bg-amber-100 text-gray-900", approved: "bg-emerald-100 text-emerald-800", rejected: "bg-rose-100 text-rose-800" };
  return (
    <div className="flex flex-wrap items-center gap-1.5 pt-1">
      {question}
      <span className={`rounded px-1.5 py-0.5 text-[11px] font-bold ${style[status]}`}>{{ pending: "To check", approved: "Approved", rejected: "Rejected" }[status]}</span>
      {status !== "approved" && <button type="button" disabled={busy} onClick={() => onSave({ status: "approved" })} className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2 py-1 text-[11px] font-bold text-white disabled:opacity-50"><CheckCircle2 className="h-3 w-3" />Approve</button>}
      {status !== "rejected" && <button type="button" disabled={busy} onClick={reject} className="inline-flex items-center gap-1 rounded border border-rose-200 px-2 py-1 text-[11px] font-bold text-rose-700 disabled:opacity-50"><XCircle className="h-3 w-3" />Reject</button>}
    </div>
  );
}

function PriceTable({ price }) {
  const rows = [["$1", price.base_dollar_rate, `+৳${price.dollar_markup}`, price.dollar_rate],
    ...(price.fee_model === "flat" ? [["Service charge", price.base_fee, `+${price.fee_markup_percent}%`, price.fee]]
      : price.slabs.map((s, i) => [`Charge: ${slabRange(price.slabs, i, "en")}`, s.base_fee, `+${price.fee_markup_percent}%`, s.fee]))];
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs">
        <thead className="text-gray-500"><tr><th className="py-1 pr-2">Price</th><th className="py-1 pr-2">Expert gets</th><th className="py-1 pr-2">Markup</th><th className="py-1">Dropshipper pays</th></tr></thead>
        <tbody className="divide-y divide-gray-100 text-gray-800">{rows.map(([a, b, c, d]) => <tr key={a}><td className="py-1.5 pr-2">{a}</td><td className="py-1.5 pr-2">{money(b)}</td><td className="py-1.5 pr-2">{c}</td><td className="py-1.5 font-bold">{money(d)}</td></tr>)}</tbody>
      </table>
    </div>
  );
}

function Settings({ expert }) {
  const p = expert.profile;
  const [form, setForm] = useState({ dollar_markup: p.dollar_markup ?? "", fee_markup_percent: p.fee_markup_percent ?? "", verified_spend_usd: p.verified_spend_usd ?? "" });
  const [save, { isLoading }] = useSaveAdminExpertMutation();
  const [setLevel, { isLoading: levelBusy }] = useSetPartnerLevelMutation();
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const submit = async (e) => {
    e.preventDefault();
    try {
      await save({ id: expert.id, dollar_markup: orNull(form.dollar_markup), fee_markup_percent: orNull(form.fee_markup_percent), verified_spend_usd: orNull(form.verified_spend_usd) }).unwrap();
      toast.success("Saved.");
    } catch (x) { fail(x); }
  };
  const mask = async (e) => {
    try { await save({ id: expert.id, mask_identity: e.target.checked }).unwrap(); toast.success("Saved."); } catch (x) { fail(x); }
  };
  const level = async (e) => {
    try { await setLevel({ id: expert.id, level: e.target.value }).unwrap(); toast.success("Level saved."); } catch (x) { fail(x); }
  };
  return (
    <form onSubmit={submit} className={`${box} space-y-3`}>
      <h3 className="text-sm font-bold text-gray-900">Level, ad spend and markup</h3>
      <label className="flex cursor-pointer items-start gap-2 rounded-lg border border-gray-200 p-3 text-xs text-gray-700">
        <input type="checkbox" checked={p.mask_identity !== false} disabled={isLoading} onChange={mask} className="mt-0.5 h-4 w-4 shrink-0 accent-teal-600" />
        <span><b className="block text-gray-900">Hide who the expert is</b>Dropshippers see only the first name. Without the tick they also see the full or business name. Phone, email and page stay hidden.</span>
      </label>
      <label className="block text-xs font-semibold text-gray-700">Level badge
        <select value={p.level_source === "admin" ? p.level || "auto" : "auto"} onChange={level} disabled={levelBusy} className={`${input} mt-1`}>
          <option value="auto">Not checked (no badge)</option><option value="mid">Mid Level</option><option value="pro">Upper Level</option>
        </select>
        <span className="mt-0.5 block font-normal text-gray-500">The level also sets the commission on orders: Upper 20%, Mid 15%, unless the expert has a custom rate.</span>
      </label>
      <label className="block text-xs font-semibold text-gray-700">Ad spend you checked ($)<input type="number" min="0" value={form.verified_spend_usd} onChange={set("verified_spend_usd")} placeholder="Empty = no badge" className={`${input} mt-1`} />
        <span className="mt-0.5 block font-normal text-gray-500">The expert wrote ${Number(p.ad_spend_usd || 0).toLocaleString("en-US")}. Dropshippers see a badge such as $100K+.</span>
      </label>
      <div className="grid grid-cols-2 gap-2">
        <label className="text-xs font-semibold text-gray-700">Own dollar markup (৳)<input type="number" min="0" max="100" step="0.01" value={form.dollar_markup} onChange={set("dollar_markup")} placeholder={`General: ${expert.general.dollar_markup}`} className={`${input} mt-1`} /></label>
        <label className="text-xs font-semibold text-gray-700">Own charge markup (%)<input type="number" min="0" max="100" step="0.01" value={form.fee_markup_percent} onChange={set("fee_markup_percent")} placeholder={`General: ${expert.general.fee_markup_percent}`} className={`${input} mt-1`} /></label>
      </div>
      <button type="submit" disabled={isLoading} className={button}>Save</button>
      {expert.price ? <PriceTable price={expert.price} /> : <p className="text-xs text-gray-500">No price yet. Press &quot;Edit price and profile&quot; to set it for the expert.</p>}
    </form>
  );
}

/** One expert: price, level, screenshots and service pictures. In the drawer and on the marketer's page. */
export function ExpertSheet({ id, onEdit }) {
  const { data, isLoading, isError, error } = useGetAdminExpertQuery(id);
  const [reviewProof, { isLoading: a }] = useReviewProofMutation();
  const [reviewService, { isLoading: b }] = useReviewServiceImagesMutation();
  const [zoom, setZoom] = useState(null);
  const e = data?.data;
  const run = (fn, rowId) => async (body) => {
    try { await fn({ id: rowId, ...body }).unwrap(); toast.success("Saved."); } catch (x) { fail(x); }
  };
  const missing = { details: "profile not filled in", price: "no price", listed: "not listed by the expert", verified: "not verified by you" };
  const list = (map, keys) => (keys || []).map((k) => pick(map, k, "en")).join(", ") || "—";

  return (
    <>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-bold text-gray-900">{e ? e.business_name || e.name : "Expert"}</h2>
          {e && <button type="button" onClick={() => onEdit(e)} className={`${button} ml-auto inline-flex items-center gap-1.5`}><Pencil className="h-3.5 w-3.5" />Edit price and profile</button>}
        </div>
        {isLoading ? <p className="py-16 text-center"><Loader2 className="mx-auto h-6 w-6 animate-spin text-gray-400" /></p>
          : isError || !e ? <p className="py-16 text-center text-sm text-red-600">{error?.data?.message || "Could not load the expert."}</p> : (
            <div className="space-y-4">
              {(e.missing.length > 0 || e.banned === 1) && <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-gray-900">Dropshippers do not see this ad expert: {[...e.missing.map((k) => missing[k]), ...(e.banned ? ["account is inactive"] : [])].join(", ")}.</p>}
              <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
                <Settings key={e.id} expert={e} />
                <div className="space-y-3">
                  <ExpertCard lang="en" expert={{ ...e.profile, level: e.profile.level_source === "admin" ? e.profile.level : null, price: e.price, proof_count: e.proofs.filter((p) => p.status === "approved").length }} />
                  <dl className={`${box} space-y-1 text-xs text-gray-700`}>
                    <div><dt className="inline font-semibold">Offers: </dt><dd className="inline">{list(CAPABILITIES, e.profile.capabilities)}</dd></div>
                    <div><dt className="inline font-semibold">Platforms: </dt><dd className="inline">{list(PLATFORMS, e.profile.platforms)}</dd></div>
                    <div><dt className="inline font-semibold">Tracking: </dt><dd className="inline">{list(TRACKING, e.profile.tracking)}</dd></div>
                    <div><dt className="inline font-semibold">Budget note: </dt><dd className="inline">{e.profile.scaling_note || "—"}</dd></div>
                  </dl>
                </div>
              </div>
              <section className={box}>
                <h3 className="text-sm font-bold text-gray-900">Proof screenshots ({e.proofs.length})</h3>
                <p className="mb-2 text-xs text-gray-600">Open each picture. Reject it when a name, page, phone, account ID or card number is visible.</p>
                {e.proofs.length === 0 ? <p className="text-xs text-gray-500">None yet.</p> : (
                  <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 lg:grid-cols-3">{e.proofs.map((p) => (
                    <ProofTile key={p.id} proof={p} lang="en" onZoom={setZoom} footer={<><Verdict status={p.status} busy={a} onSave={run(reviewProof, p.id)} />{p.reject_reason && <span className="block text-rose-700">{p.reject_reason}</span>}</>} />
                  ))}</div>
                )}
              </section>
              <section className={box}>
                <h3 className="mb-2 text-sm font-bold text-gray-900">Service pictures ({e.services.length})</h3>
                {e.services.length === 0 ? <p className="text-xs text-gray-500">None yet.</p> : <ul className="space-y-3">{e.services.map((s) => (
                  <li key={s.id} className="flex flex-wrap items-start gap-3 border-t border-gray-100 pt-3 first:border-0 first:pt-0">
                    {[s.cover_image, s.proof_image].filter(Boolean).map((src) => (
                      <button key={src} type="button" onClick={() => setZoom({ src: imageUrl(src), alt: s.title })} aria-label="Open image" className="aspect-video h-16 cursor-zoom-in overflow-hidden rounded bg-gray-100"><img src={imageUrl(src)} alt="" loading="lazy" className="h-full w-full object-cover" /></button>
                    ))}
                    <div className="min-w-[180px] flex-1 text-xs text-gray-700"><p className="font-semibold text-gray-900">{s.title}{s.status === "paused" && " (paused)"}</p><Verdict status={s.images_status} busy={b} onSave={run(reviewService, s.id)} />{s.images_reject_reason && <p className="text-rose-700">{s.images_reject_reason}</p>}</div>
                  </li>
                ))}</ul>}
              </section>
            </div>
          )}
        {zoom && <ImageViewer {...zoom} onClose={() => setZoom(null)} />}
    </>
  );
}

export default function ExpertReview({ id, onClose, onEdit }) {
  return (
    <div className="fixed inset-0 z-[800] !mt-0 flex justify-end bg-black/40" role="dialog" aria-modal="true" aria-label="Expert" onClick={onClose}>
      <div className="h-full w-full max-w-3xl overflow-y-auto bg-gray-50 p-4 shadow-xl sm:p-5" onClick={(x) => x.stopPropagation()}>
        <div className="mb-2 flex items-center justify-between">
          <Link to={`/admin-panel/marketers/${id}`} className="text-xs font-bold text-teal-700 hover:underline">Open the marketer&apos;s page</Link>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-200"><X className="h-5 w-5" /></button>
        </div>
        <ExpertSheet id={id} onEdit={onEdit} />
      </div>
    </div>
  );
}
