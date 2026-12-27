import { useState } from "react";
import PropTypes from "prop-types";
import { Link, useSearchParams } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useDropshipperHireActionMutation, useGetMyHireQuery, useGetMyHiresQuery } from "../../../redux/features/freelance";
import HireThread from "../../../components/freelance/HireThread";
import { DropshipperMoney } from "../../../components/freelance/HireMoney";
import { EstimateBox } from "../../../components/freelance/hireForm";
import { PriceBox } from "../../../components/freelance/adExpert";
import { StatusPill, fmtDateTime, skillLabel } from "../../../components/freelance/freelanceData";
import { track } from "../../../utils/activityTracker";

/** Dropshipper panel → My Hires (/app/my-hires): requests sent to ResellerBrain and the jobs from them: messages, complete + review. */

function ReviewBox({ id }) {
  const [rating, setRating] = useState(5);
  const [review, setReview] = useState("");
  const [act, { isLoading }] = useDropshipperHireActionMutation();
  const send = async () => {
    try {
      await act({ id, action: "review", rating, review: review.trim() || undefined }).unwrap();
      track("hires.rate", { subjectId: id, value: rating });
      toast.success("রিভিউ দেওয়ার জন্য ধন্যবাদ!");
    } catch (err) {
      toast.error(err?.data?.message || "রিভিউ দেওয়া যায়নি।");
    }
  };
  return (
    <div className="w-full space-y-2 rounded-lg bg-amber-50 p-3">
      <p className="text-sm font-bold text-gray-900">এক্সপার্টের কাজের রেটিং দিন</p>
      <div className="flex gap-1" role="radiogroup" aria-label="Rating">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" role="radio" aria-checked={rating === n} onClick={() => setRating(n)}
            className={`text-2xl leading-none ${n <= rating ? "text-amber-400" : "text-gray-300"}`}>★</button>
        ))}
      </div>
      <textarea value={review} onChange={(e) => setReview(e.target.value)} rows={2} maxLength={1500} placeholder="কেমন কাজ করেছে? (ঐচ্ছিক)" className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" />
      <button type="button" onClick={send} disabled={isLoading} className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2 text-sm font-bold text-white hover:bg-amber-600 disabled:opacity-50">
        {isLoading && <Loader2 className="h-4 w-4 animate-spin" />} রিভিউ দিন
      </button>
    </div>
  );
}
ReviewBox.propTypes = { id: PropTypes.number.isRequired };

/** Another expert was found, with another price: the dropshipper says yes or no before the work goes on. */
function PriceOffer({ offer, busy, onAnswer }) {
  return (
    <section className="space-y-3 rounded-xl border-2 border-indigo-300 bg-indigo-50 p-4">
      <div><h2 className="text-sm font-bold text-gray-900">আপনার সম্মতি দরকার: নতুন এক্সপার্ট, নতুন দাম</h2>
        <p className="mt-1 text-xs text-gray-700">আপনি যাকে চেয়েছিলেন, তাঁর বদলে ResellerBrain আরেকজনকে ঠিক করেছে: <b>{offer.title.replace("Ad expert: ", "")}</b>। আপনি রাজি হলে কাজ এগোবে। এখন কোনো টাকা কাটা হবে না।</p></div>
      <div className="rounded-xl bg-white p-2"><PriceBox price={offer.quote} lang="bn" /></div>
      <EstimateBox estimate={offer.estimate} lang="bn" title="নতুন আনুমানিক মোট খরচ" />
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={busy} onClick={() => onAnswer(true)} className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-bold text-white hover:bg-teal-700 disabled:opacity-50">রাজি আছি</button>
        <button type="button" disabled={busy} onClick={() => onAnswer(false)} className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50">না, অন্য কাউকে দিন</button>
      </div>
    </section>
  );
}
PriceOffer.propTypes = { offer: PropTypes.object.isRequired, busy: PropTypes.bool, onAnswer: PropTypes.func.isRequired };

function HireDetail({ id, onBack }) {
  const { data, isLoading } = useGetMyHireQuery(id, { pollingInterval: 30000 });
  const [act, { isLoading: busy }] = useDropshipperHireActionMutation();
  const hire = data?.data;

  const run = async (action, body = {}, done) => {
    try {
      await act({ id, action, ...body }).unwrap();
      track(action === "updates" ? "hires.message_send" : "hires.status_change", { subjectId: id, value: action });
      if (done) toast.success(done);
    } catch (err) {
      toast.error(err?.data?.message || "সমস্যা হয়েছে।");
      throw err;
    }
  };

  if (isLoading || !hire) return <p className="py-16 text-center"><Loader2 className="mx-auto h-6 w-6 animate-spin text-gray-400" /></p>;
  const open = ["requested", "contacted", "active"].includes(hire.status);
  return (
    <div className="space-y-3">
      <button type="button" onClick={onBack} className="text-xs font-bold text-teal-700 hover:underline">← সব কাজ</button>
      {hire.price_offer && <PriceOffer offer={hire.price_offer} busy={busy} onAnswer={(agree) => run("price", { agree }, agree ? "ধন্যবাদ! কাজ এগোচ্ছে।" : "ResellerBrain অন্য এক্সপার্ট খুঁজবে।").catch(() => {})} />}
      <DropshipperMoney hire={hire} />
      <HireThread hire={hire} viewer="dropshipper" lang="bn" canPost={open} posting={busy} onPost={(b) => run("updates", b)}
        actions={(
          <>
            {hire.status === "active" && !hire.money && (
              <button type="button" disabled={busy} onClick={() => window.confirm("কাজটি কি সম্পন্ন হয়েছে?") && run("complete", {}, "কাজ সম্পন্ন হিসেবে চিহ্নিত হয়েছে।").catch(() => {})}
                className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50">কাজ সম্পন্ন</button>
            )}
            {open && !hire.money?.stop_requested_at && (
              <button type="button" disabled={busy}
                onClick={() => {
                  const r = window.prompt(hire.status === "active" ? "কেন বাতিল করছেন? (আবশ্যক)" : "কেন বাতিল করছেন? (ঐচ্ছিক)");
                  if (r === null || (hire.status === "active" && !r.trim())) return;
                  run("cancel", { reason: r }, hire.status === "active" && hire.money ? "ResellerBrain অ্যাডের খরচ যাচাই করে কাজ বন্ধ করবে।" : "অনুরোধ নেওয়া হয়েছে।").catch(() => {});
                }}
                className="rounded-lg border border-rose-200 bg-white px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-50">বাতিল করুন</button>
            )}
            {hire.status === "completed" && !hire.rating && <ReviewBox id={hire.id} />}
          </>
        )} />
    </div>
  );
}
HireDetail.propTypes = { id: PropTypes.number.isRequired, onBack: PropTypes.func.isRequired };

export default function MyHires() {
  const [params, setParams] = useSearchParams();
  const openId = Number(params.get("open")) || null;
  const [status, setStatus] = useState("all");
  const { data, isLoading } = useGetMyHiresQuery({ status, per_page: 30 }, { pollingInterval: 30000 });
  const rows = data?.data?.hires?.data || [];
  const counts = data?.data?.counts || {};
  const setOpen = (id) => setParams(id ? { open: String(id) } : {});
  const tabs = [["all", "সব"], ["open", "চলমান"], ["completed", "সম্পন্ন"]];

  return (
    <div className="mx-auto max-w-4xl space-y-4 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-bold text-gray-900">আমার রিকোয়েস্ট ও কাজ</h1>
        <Link to="/app/hire-experts" className="rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-teal-700">+ নতুন এক্সপার্ট খুঁজুন</Link>
      </div>
      {openId ? <HireDetail id={openId} onBack={() => setOpen(null)} /> : (
        <>
          <div className="flex gap-1.5">
            {tabs.map(([v, l]) => (
              <button key={v} type="button" onClick={() => setStatus(v)} className={`rounded-lg px-3 py-1.5 text-xs font-bold ${status === v ? "bg-teal-600 text-white" : "border border-gray-200 bg-white text-gray-700 hover:bg-gray-50"}`}>
                {l}{v === "open" && counts.open ? ` · ${counts.open}` : ""}
              </button>
            ))}
          </div>
          {isLoading ? <p className="py-16 text-center"><Loader2 className="mx-auto h-6 w-6 animate-spin text-gray-400" /></p>
            : rows.length === 0 ? (
              <div className="rounded-xl border border-gray-200 bg-white py-14 text-center text-sm text-gray-500">
                এখনো কোনো রিকোয়েস্ট পাঠাননি। <Link to="/app/hire-experts" className="font-semibold text-teal-700 underline">এক্সপার্ট খুঁজুন</Link>
              </div>
            ) : (
              <div className="space-y-2.5">
                {rows.map((h) => (
                  <button key={h.id} type="button" onClick={() => setOpen(h.id)} className="block w-full rounded-xl border border-gray-200 bg-white p-4 text-left hover:border-teal-300">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-bold text-gray-900">{h.title}</span>
                      <span className="flex items-center gap-1.5">{h.needs_answer && <span className="rounded bg-indigo-600 px-2 py-0.5 text-[11px] font-bold text-white">আপনার উত্তর দরকার</span>}<StatusPill status={h.status} lang="bn" /></span>
                    </div>
                    <p className="mt-1 text-xs text-gray-500">{h.mode === "admin" ? "ResellerBrain-এর মাধ্যমে" : h.freelancer?.business_name || h.freelancer?.name} · {skillLabel(h.skill, "bn")} · {fmtDateTime(h.created_at)} · 💬 {h.updates_count}</p>
                  </button>
                ))}
              </div>
            )}
        </>
      )}
    </div>
  );
}
