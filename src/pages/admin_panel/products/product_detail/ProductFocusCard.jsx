/* eslint-disable react-refresh/only-export-components */
import { useEffect, useRef } from "react";
import PropTypes from "prop-types";
import { CheckCircle2, CircleAlert, Loader2, Star } from "lucide-react";
import { toast } from "sonner";
import { useGetProductFocusQuery, useSetProductAdminFavMutation } from "../../../../redux/features/product";
import { LEVEL, NEXT_ACTIONS, ScoreParts, ScoreRing } from "./ReadinessScore";

/**
 * Admin product page → product command center, phase 1:
 *  - "ফোকাস প্রোডাক্ট" switch (admin_fav): pinned products sit at the top of the admin product list.
 *  - Content checklist: what is still missing before dropshippers are pushed to run campaigns.
 */

// Checklist key → label, hint, and the product page tab where it is added.
export const CONTENT_ITEMS = {
  photos: { label: "প্রোডাক্ট ছবি", hint: (i) => `${i.have}/${i.need}টি ছবি`, tab: "media" },
  video: { label: "প্রোডাক্ট ভিডিও", hint: () => "ভিডিও লিংক", tab: "media" },
  description: { label: "ডেসক্রিপশন", hint: (i) => `${i.have}/${i.need} অক্ষর`, tab: "basic" },
  facebook_content: { label: "ফেসবুক কনটেন্ট", hint: (i) => `${i.have}টি পোস্ট`, tab: "social_content" },
  product_qa: { label: "প্রোডাক্ট Q&A", hint: (i) => `${i.have}/${i.need}টি প্রশ্ন-উত্তর`, tab: "qa_assistant" },
  winning_profile: { label: "উইনিং প্রোফাইল", hint: () => "হুক + অ্যাড অ্যাঙ্গেল", tab: "winning" },
  pricing: { label: "দাম সেট", hint: () => "অ্যাডমিন + ম্যাক্স রিসেল প্রাইস", tab: "pricing" },
};

const bn = (n) => Number(n || 0).toLocaleString("bn-BD");

export default function ProductFocusCard({ productId, onOpenTab, refreshKey }) {
  const { data, isLoading, isError, refetch } = useGetProductFocusQuery(productId, { refetchOnMountOrArgChange: true });
  // Content is added in the tabs below (their own APIs), so recount when the admin switches tabs.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    refetch();
  }, [refreshKey, refetch]);
  const [setFav, { isLoading: saving }] = useSetProductAdminFavMutation();
  const focus = data?.data;
  const checklist = focus?.checklist;

  const toggle = async () => {
    const next = !focus?.admin_fav;
    try {
      await setFav({ id: productId, admin_fav: next }).unwrap();
      toast.success(next ? "ফোকাস প্রোডাক্টে যোগ হয়েছে — লিস্টের উপরে থাকবে" : "ফোকাস প্রোডাক্ট থেকে সরানো হয়েছে");
    } catch (e) {
      toast.error(e?.data?.message || "আপডেট করা যায়নি");
    }
  };

  if (isLoading) {
    return <div className="flex justify-center rounded-xl border border-gray-200 bg-white p-6"><Loader2 className="h-5 w-5 animate-spin text-gray-400" /></div>;
  }
  if (isError || !focus) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-5 text-sm text-gray-500">
        ফোকাস তথ্য লোড করা যায়নি। <button type="button" onClick={refetch} className="font-semibold text-red-600 hover:underline">আবার চেষ্টা করুন</button>
      </div>
    );
  }

  const pending = checklist.pending;
  const pct = Math.round((checklist.done / checklist.total) * 100);

  return (
    <div className={`rounded-2xl border bg-white p-4 sm:p-5 ${focus.admin_fav ? "border-amber-300 ring-1 ring-amber-200" : "border-gray-200"}`}>
      {/* Focus switch */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 text-sm font-bold text-gray-800">
            <Star className={`h-4 w-4 ${focus.admin_fav ? "fill-amber-400 text-amber-400" : "text-gray-400"}`} /> ফোকাস প্রোডাক্ট
          </h2>
          <p className="mt-1 text-xs text-gray-500">
            {focus.admin_fav
              ? <>অ্যাডমিন প্রোডাক্ট লিস্টের একদম উপরে আছে{focus.admin_fav_by?.name ? ` · ${focus.admin_fav_by.name}` : ""}{focus.admin_fav_at ? ` · ${new Date(focus.admin_fav_at).toLocaleDateString("bn-BD")}` : ""}</>
              : "চালু করলে এই প্রোডাক্ট অ্যাডমিন প্রোডাক্ট লিস্টের উপরে চলে যাবে — যেসব প্রোডাক্ট এখন পুশ করা হচ্ছে।"}
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={!!focus.admin_fav}
          aria-label="ফোকাস প্রোডাক্ট"
          disabled={saving}
          onClick={toggle}
          className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors disabled:opacity-60 ${focus.admin_fav ? "bg-amber-500" : "bg-gray-300"}`}
        >
          <span className={`inline-flex h-5 w-5 transform items-center justify-center rounded-full bg-white shadow transition-transform ${focus.admin_fav ? "translate-x-6" : "translate-x-1"}`}>
            {saving && <Loader2 className="h-3 w-3 animate-spin text-gray-400" />}
          </span>
        </button>
      </div>

      {/* Readiness score (phase 4) */}
      {focus.readiness && (
        <div className="mt-4 flex flex-col gap-4 border-t border-gray-100 pt-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <ScoreRing score={focus.readiness.score} level={focus.readiness.level} />
            <div>
              <h3 className="text-sm font-bold text-gray-800">রেডিনেস স্কোর</h3>
              <span className={`mt-0.5 inline-block rounded-full px-2 py-0.5 text-[11px] font-bold ${LEVEL[focus.readiness.level]?.chip}`}>{LEVEL[focus.readiness.level]?.label}</span>
            </div>
          </div>
          <div className="min-w-0 flex-1 space-y-2">
            <ScoreParts parts={focus.readiness.parts} />
            {focus.readiness.next.length > 0 && (
              <ul className="flex flex-wrap gap-1.5">
                {focus.readiness.next.map((k) => (
                  <li key={k} className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-semibold text-gray-700">→ {NEXT_ACTIONS[k] || k}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* Content checklist */}
      <div className="mt-4 border-t border-gray-100 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-gray-800">কনটেন্ট চেকলিস্ট</h3>
          {pending > 0
            ? <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-bold text-red-700">{bn(pending)}টি কনটেন্ট বাকি</span>
            : <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-bold text-green-700">✓ সব কনটেন্ট রেডি</span>}
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-gray-100" aria-hidden="true">
          <div className={`h-full rounded-full ${pending ? "bg-amber-500" : "bg-green-500"}`} style={{ width: `${pct}%` }} />
        </div>
        <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {checklist.items.map((i) => {
            const meta = CONTENT_ITEMS[i.key] || { label: i.key, hint: () => "", tab: null };
            return (
              <li key={i.key}>
                <button
                  type="button"
                  onClick={() => meta.tab && onOpenTab?.(meta.tab)}
                  className={`flex w-full items-start gap-2 rounded-lg border px-3 py-2 text-left transition ${
                    i.done ? "border-green-100 bg-green-50/60 hover:bg-green-50" : "border-red-100 bg-red-50/60 hover:bg-red-50"
                  }`}
                  title={i.done ? "রেডি" : "বাকি — ক্লিক করে যোগ করুন"}
                >
                  {i.done
                    ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-600" />
                    : <CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />}
                  <span className="min-w-0">
                    <span className={`block text-xs font-bold ${i.done ? "text-green-800" : "text-red-700"}`}>
                      {meta.label}{!i.done && " — বাকি"}
                    </span>
                    <span className="block text-[11px] text-gray-500">{meta.hint(i)}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

ProductFocusCard.propTypes = {
  productId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  onOpenTab: PropTypes.func,
  refreshKey: PropTypes.string,
};
