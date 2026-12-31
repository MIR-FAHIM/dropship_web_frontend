import { useState } from "react";
import PropTypes from "prop-types";
import { Link, useSearchParams } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useDropshipperHireActionMutation, useGetMyHireQuery, useGetMyHiresQuery } from "../../../redux/features/freelance";
import HireThread from "../../../components/freelance/HireThread";
import DailyReports from "../../../components/freelance/DailyReports";
import { AgreeTotal, DropshipperMoney } from "../../../components/freelance/HireMoney";
import { EstimateBox } from "../../../components/freelance/hireForm";
import { PriceBox } from "../../../components/freelance/adExpert";
import { StatusPill, fmtDateTime, skillLabel } from "../../../components/freelance/freelanceData";
import { useAsk } from "../../../components/freelance/AskDialog";
import { NextLine, NextStep } from "../../../components/freelance/hireSteps";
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
      <div className="flex gap-1" role="radiogroup" aria-label="Rating">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" role="radio" aria-checked={rating === n} onClick={() => setRating(n)}
            aria-label={`${n}/5`} className={`p-1 text-3xl leading-none ${n <= rating ? "text-amber-400" : "text-gray-300"}`}>★</button>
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

/** Another expert with another price, or a new price for the same one: the dropshipper says yes or no before the work goes on. */
function PriceOffer({ offer, busy, onAnswer }) {
  return (
    <div className="space-y-3">
      <p className="text-xs text-gray-700">{offer.same_expert ? "কাজ:" : "নতুন এক্সপার্ট:"} <b className="text-gray-900">{offer.title.replace("Ad expert: ", "")}</b></p>
      <PriceBox price={offer.quote} lang="bn" />
      <EstimateBox estimate={offer.estimate} lang="bn" title="আনুমানিক মোট খরচ" />
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={busy} onClick={() => onAnswer(true)} className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-bold text-white hover:bg-teal-700 disabled:opacity-50">রাজি আছি</button>
        <button type="button" disabled={busy} onClick={() => onAnswer(false)} className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50">{offer.same_expert ? "না, রাজি নই" : "না, অন্য কাউকে দিন"}</button>
      </div>
    </div>
  );
}
PriceOffer.propTypes = { offer: PropTypes.object.isRequired, busy: PropTypes.bool, onAnswer: PropTypes.func.isRequired };

/** What stopping means now: before the work, with locked money, or while a job without a wallet lock runs. */
const cancelQuestion = (hire) => {
  const active = hire.status === "active";
  const locked = hire.money?.status === "locked";
  const inUse = locked && (active || hire.money.spent > 0);
  return {
    title: active ? "কাজটি বন্ধ করতে চান?" : "রিকোয়েস্টটি বাতিল করতে চান?",
    points: inUse ? [
      "ResellerBrain অ্যাডের শেষ খরচ যাচাই করে কাজটি বন্ধ করবে।",
      "শুধু যাচাই করা অ্যাড খরচ কাটা হবে, সার্ভিস চার্জ কাটা হবে না।",
      "বাকি টাকা আনলক হবে।",
    ] : [
      active ? "কাজটি এখনই বন্ধ হবে, পরে আবার চালু করা যাবে না।" : "রিকোয়েস্টটি বন্ধ হবে। চাইলে পরে নতুন রিকোয়েস্ট পাঠাতে পারবেন।",
      locked ? "লক করা পুরো টাকা আনলক হবে।" : !active && "কোনো টাকা কাটা হবে না।",
    ],
    reason: { label: "কারণ", required: active, quick: ["স্টক শেষ", "বাজেট নেই", "রেজাল্ট ভালো না", "এখন দরকার নেই"], placeholder: "ResellerBrain এই কারণটি দেখবে" },
    yes: active ? "হ্যাঁ, কাজ বন্ধ করুন" : "হ্যাঁ, বাতিল করুন", no: "না, থাক", danger: true,
  };
};

function HireDetail({ id, onBack }) {
  const { data, isLoading, isError, error } = useGetMyHireQuery(id, { pollingInterval: 30000 });
  const [act, { isLoading: busy }] = useDropshipperHireActionMutation();
  const [ask, question] = useAsk("bn");
  const [writeTo, setWriteTo] = useState(null);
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
  const back = <button type="button" onClick={onBack} className="text-xs font-bold text-teal-700 hover:underline">← সব কাজ</button>;

  if (isError && !hire) return <div className="space-y-3">{back}<p className="rounded-xl border border-gray-200 bg-white py-14 text-center text-sm text-gray-600">{error?.status === 404 ? "এই কাজটি পাওয়া যায়নি।" : "লোড করা যায়নি। একটু পরে আবার চেষ্টা করুন।"}</p></div>;
  if (isLoading || !hire) return <p className="py-16 text-center"><Loader2 className="mx-auto h-6 w-6 animate-spin text-gray-400" /></p>;
  const open = ["requested", "contacted", "active"].includes(hire.status);
  const cancel = async () => {
    const answer = await ask(cancelQuestion(hire));
    if (answer) run("cancel", { reason: answer.reason }, hire.status === "active" && hire.money ? "ResellerBrain অ্যাডের খরচ যাচাই করে কাজ বন্ধ করবে।" : "অনুরোধ নেওয়া হয়েছে।").catch(() => {});
  };
  const complete = async () => {
    const answer = await ask({ title: "কাজটি কি সম্পন্ন হয়েছে?", points: ["কাজ বুঝে পেয়ে থাকলে ‘হ্যাঁ’ চাপুন।", "এরপর কাজটি বন্ধ হবে এবং আপনি রেটিং দিতে পারবেন।"], yes: "হ্যাঁ, সম্পন্ন" });
    if (answer) run("complete", {}, "কাজ সম্পন্ন হিসেবে চিহ্নিত হয়েছে।").catch(() => {});
  };
  return (
    <div className="space-y-3">
      {back}
      {question}
      <NextStep hire={hire} viewer="dropshipper" lang="bn">
        {hire.price_offer && <PriceOffer offer={hire.price_offer} busy={busy} onAnswer={(agree) => run("price", { agree, total: hire.price_offer.estimate?.total }, agree ? "ধন্যবাদ! কাজ এগোচ্ছে।" : hire.price_offer.same_expert ? "ResellerBrain আপনার সাথে কথা বলবে।" : "ResellerBrain অন্য এক্সপার্ট খুঁজবে।").catch(() => {})} />}
        <AgreeTotal hire={hire} />
        {hire.next?.key === "quiet" && <button type="button" onClick={() => setWriteTo({ at: Date.now() })} className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-bold text-white hover:bg-teal-700">মেসেজ লিখুন</button>}
        {hire.status === "completed" && !hire.rating && <ReviewBox id={hire.id} />}
        {["declined", "cancelled"].includes(hire.status) && <Link to="/app/hire-experts" className="inline-flex rounded-lg bg-teal-600 px-4 py-2 text-sm font-bold text-white hover:bg-teal-700">অন্য এক্সপার্ট দেখুন</Link>}
      </NextStep>
      <DailyReports hire={hire} viewer="dropshipper" lang="bn" />
      <DropshipperMoney hire={hire} />
      <HireThread hire={hire} viewer="dropshipper" lang="bn" writeTo={writeTo} canPost={open} posting={busy} onPost={(b) => run("updates", b)}
        actions={open && (
          <>
            {hire.status === "active" && !hire.money && (
              <button type="button" disabled={busy} onClick={complete} className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50">কাজ সম্পন্ন</button>
            )}
            {!hire.money?.stop_requested_at && (
              <button type="button" disabled={busy} onClick={cancel} className="rounded-lg border border-rose-200 bg-white px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-50">{hire.status === "active" ? "কাজ বন্ধ করুন" : "বাতিল করুন"}</button>
            )}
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
                {l}{v === "open" && counts.open ? ` · ${counts.open.toLocaleString("bn-BD")}` : ""}
              </button>
            ))}
          </div>
          {isLoading ? <p className="py-16 text-center"><Loader2 className="mx-auto h-6 w-6 animate-spin text-gray-400" /></p>
            : rows.length === 0 ? (
              <div className="rounded-xl border border-gray-200 bg-white py-14 text-center text-sm text-gray-500">
                {status === "all" ? "এখনো কোনো রিকোয়েস্ট পাঠাননি।" : "এখানে কোনো কাজ নেই।"} <Link to="/app/hire-experts" className="font-semibold text-teal-700 underline">এক্সপার্ট খুঁজুন</Link>
              </div>
            ) : (
              <div className="space-y-2.5">
                {rows.map((h) => (
                  <button key={h.id} type="button" onClick={() => setOpen(h.id)} className="block w-full rounded-xl border border-gray-200 bg-white p-4 text-left hover:border-teal-300">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-bold text-gray-900">{h.title}</span>
                      <StatusPill status={h.status} lang="bn" />
                    </div>
                    <div className="mt-1.5"><NextLine hire={h} viewer="dropshipper" lang="bn" /></div>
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
