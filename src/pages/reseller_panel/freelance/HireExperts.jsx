import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { Link, useNavigate } from "react-router-dom";
import { BriefcaseBusiness, ExternalLink, Loader2, Search, X } from "lucide-react";
import { toast } from "sonner";
import { useGetFreelancerQuery, useGetFreelancersQuery, useRequestHireMutation } from "../../../redux/features/freelance";
import { Avatar, SKILLS, Stars, Verified, fmtDateTime, money, skillLabel } from "../../../components/freelance/freelanceData";
import { track } from "../../../utils/activityTracker";

/**
 * Dropshipper panel → Hire Experts (/app/hire-experts).
 * Verified ResellerBrain partners: ad marketers, designers, video editors, page managers, writers.
 * Phase 1: the dropshipper sends a hire request; payment is agreed with the freelancer directly,
 * and ResellerBrain monitors the job (updates, completion, review).
 */
const field = "mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm";

function HireForm({ freelancer, onDone }) {
  const [form, setForm] = useState({ skill: freelancer.skills?.[0] || "", title: "", brief: "", budget_note: "" });
  const [errors, setErrors] = useState({});
  const [hire, { isLoading }] = useRequestHireMutation();
  const navigate = useNavigate();
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    try {
      const res = await hire({ freelancer_id: freelancer.id, ...form, budget_note: form.budget_note || undefined }).unwrap();
      track("experts.hire_request", { subjectId: freelancer.id });
      toast.success("হায়ার রিকোয়েস্ট পাঠানো হয়েছে! ফ্রিল্যান্সার গ্রহণ করলে নোটিফিকেশন পাবেন।");
      onDone();
      navigate(`/app/my-hires?open=${res?.data?.id || ""}`);
    } catch (err) {
      setErrors(err?.data?.errors || {});
      toast.error(err?.data?.message || "রিকোয়েস্ট পাঠানো যায়নি।");
    }
  };
  const Err = ({ k }) => (errors[k] ? <p className="mt-1 text-[11px] font-semibold text-rose-600">{errors[k][0]}</p> : null);
  Err.propTypes = { k: PropTypes.string.isRequired };

  return (
    <form onSubmit={submit} className="space-y-3 rounded-xl border border-teal-200 bg-teal-50/50 p-4">
      <h3 className="text-sm font-bold text-gray-900">হায়ার রিকোয়েস্ট পাঠান</h3>
      <label className="block text-xs font-semibold text-gray-700">কোন কাজ *
        <select value={form.skill} onChange={set("skill")} className={field}>
          {(freelancer.skills || []).map((k) => <option key={k} value={k}>{skillLabel(k, "bn")}</option>)}
        </select>
      </label>
      <label className="block text-xs font-semibold text-gray-700">কাজের শিরোনাম *
        <input value={form.title} onChange={set("title")} maxLength={160} placeholder="যেমন: আমার স্মার্টওয়াচের জন্য ফেসবুক অ্যাড চালানো" className={field} />
        <Err k="title" />
      </label>
      <label className="block text-xs font-semibold text-gray-700">বিস্তারিত *
        <textarea value={form.brief} onChange={set("brief")} rows={4} maxLength={3000} placeholder="কী চান, কোন পণ্য, দৈনিক বাজেট, কবের মধ্যে, আপনার পেজের লিংক…" className={field} />
        <Err k="brief" />
      </label>
      <label className="block text-xs font-semibold text-gray-700">বাজেট (ঐচ্ছিক)
        <input value={form.budget_note} onChange={set("budget_note")} maxLength={160} placeholder="যেমন: ৳৫,০০০ / মাস" className={field} />
      </label>
      <p className="rounded-lg bg-white px-3 py-2 text-[11px] text-gray-600">
        ℹ️ ফ্রিল্যান্সার রিকোয়েস্ট গ্রহণ করলে একে অপরের ফোন/হোয়াটসঅ্যাপ দেখতে পাবেন। টাকা লেনদেন সরাসরি ফ্রিল্যান্সারের সাথে হবে; ResellerBrain কাজের আপডেট পর্যবেক্ষণ করবে।
      </p>
      <button type="submit" disabled={isLoading} className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-teal-700 disabled:opacity-50">
        {isLoading && <Loader2 className="h-4 w-4 animate-spin" />} রিকোয়েস্ট পাঠান
      </button>
    </form>
  );
}
HireForm.propTypes = { freelancer: PropTypes.object.isRequired, onDone: PropTypes.func.isRequired };

function ProfilePanel({ id, onClose }) {
  const { data, isLoading, isError } = useGetFreelancerQuery(id);
  const [hiring, setHiring] = useState(false);
  const f = data?.data;

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="h-full w-full max-w-xl overflow-y-auto bg-white p-5 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <button type="button" onClick={onClose} aria-label="Close" className="float-right rounded-lg p-1.5 text-gray-500 hover:bg-gray-100"><X className="h-5 w-5" /></button>
        {isLoading ? <p className="py-20 text-center"><Loader2 className="mx-auto h-6 w-6 animate-spin text-gray-400" /></p>
          : isError || !f ? <p className="py-20 text-center text-sm text-gray-500">এই ফ্রিল্যান্সারকে এখন পাওয়া যাচ্ছে না।</p> : (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Avatar src={f.avatar} name={f.business_name || f.name} size="h-16 w-16" />
                <div>
                  <h2 className="flex flex-wrap items-center gap-1.5 text-lg font-bold text-gray-900">{f.business_name || f.name} {f.verified && <Verified label="ভেরিফায়েড" />}</h2>
                  <p className="text-sm text-gray-600">{f.headline}</p>
                  <p className="mt-0.5 flex flex-wrap items-center gap-3 text-xs text-gray-600"><Stars value={f.stats?.avg_rating} count={f.stats?.reviews} /> <span>✅ {f.stats?.completed} কাজ সম্পন্ন</span></p>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">{(f.skills || []).map((k) => <span key={k} className="rounded-lg bg-gray-100 px-2 py-1 text-xs font-semibold text-gray-700">{skillLabel(k, "bn")}</span>)}</div>
              <p className="whitespace-pre-line text-sm text-gray-700">{f.bio}</p>
              {(f.ad_spend_usd > 0 || f.campaigns_run > 0) && (
                <p className="text-xs text-gray-600">📈 মোট অ্যাড খরচ ${Number(f.ad_spend_usd || 0).toLocaleString()} · {f.campaigns_run} ক্যাম্পেইন</p>
              )}
              <div className="flex flex-wrap gap-3 text-xs">
                {f.portfolio_url && <a href={f.portfolio_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-teal-700 hover:underline"><ExternalLink className="h-3 w-3" />পোর্টফোলিও</a>}
                {f.facebook_page && <a href={f.facebook_page} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-teal-700 hover:underline"><ExternalLink className="h-3 w-3" />ফেসবুক পেজ</a>}
              </div>
              {f.services?.length > 0 && (
                <div className="rounded-xl border border-gray-200">
                  <h3 className="border-b border-gray-100 px-3 py-2 text-sm font-bold text-gray-900">সার্ভিস</h3>
                  <ul className="divide-y divide-gray-100">
                    {f.services.map((s, i) => (
                      <li key={i} className="flex items-center justify-between gap-2 px-3 py-2 text-sm">
                        <span className="text-gray-800">{s.title}</span>
                        <span className="shrink-0 text-xs text-gray-600">{s.price_from != null && <b className="text-gray-900">{money(s.price_from)} থেকে</b>}{s.delivery_days && ` · ${s.delivery_days} দিন`}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {hiring ? <HireForm freelancer={f} onDone={onClose} /> : (
                <button type="button" onClick={() => setHiring(true)} className="w-full rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-teal-700">
                  এই ফ্রিল্যান্সারকে হায়ার করুন
                </button>
              )}
              <div>
                <h3 className="text-sm font-bold text-gray-900">রিভিউ ({f.reviews?.length || 0})</h3>
                {(f.reviews || []).length === 0 ? <p className="mt-1 text-xs text-gray-500">এখনো কোনো রিভিউ নেই।</p> : (
                  <ul className="mt-2 space-y-2">
                    {f.reviews.map((r, i) => (
                      <li key={i} className="rounded-lg border border-gray-100 p-2.5 text-xs">
                        <p className="flex items-center gap-2 font-semibold text-gray-800">{"★".repeat(r.rating)}<span className="font-normal text-gray-500">{r.by} · {fmtDateTime(r.reviewed_at)}</span></p>
                        {r.review && <p className="mt-1 text-gray-700">{r.review}</p>}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
      </div>
    </div>
  );
}
ProfilePanel.propTypes = { id: PropTypes.number.isRequired, onClose: PropTypes.func.isRequired };

export default function HireExperts() {
  const [skill, setSkill] = useState("");
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState(null);
  const { data, isLoading, isFetching, isError, error } = useGetFreelancersQuery({ skill: skill || undefined, search: query || undefined });
  const rows = data?.data?.freelancers?.data || [];

  useEffect(() => {
    const id = window.setTimeout(() => setQuery(search.trim()), 400);
    return () => window.clearTimeout(id);
  }, [search]);

  return (
    <div className="space-y-5 p-4 sm:p-6">
      <div className="rounded-2xl bg-gradient-to-r from-teal-600 to-emerald-600 p-5 text-white">
        <h1 className="flex items-center gap-2 text-xl font-bold"><BriefcaseBusiness className="h-5 w-5" /> এক্সপার্ট হায়ার করুন</h1>
        <p className="mt-1 max-w-2xl text-sm text-teal-50">ResellerBrain-এর ভেরিফায়েড মার্কেটার, ডিজাইনার ও ভিডিও এডিটরদের দিয়ে আপনার বিক্রি বাড়ান। প্রতিটি কাজের আপডেট ResellerBrain পর্যবেক্ষণ করে।</p>
        <Link to="/app/my-hires" className="mt-3 inline-block rounded-lg bg-white/15 px-3 py-1.5 text-xs font-bold hover:bg-white/25">আমার হায়ার করা কাজ →</Link>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => setSkill("")} className={`rounded-lg px-3 py-1.5 text-xs font-bold ${skill === "" ? "bg-teal-600 text-white" : "border border-gray-200 bg-white text-gray-700 hover:bg-gray-50"}`}>সব</button>
        {Object.keys(SKILLS).map((k) => (
          <button key={k} type="button" onClick={() => setSkill(k)} className={`rounded-lg px-3 py-1.5 text-xs font-bold ${skill === k ? "bg-teal-600 text-white" : "border border-gray-200 bg-white text-gray-700 hover:bg-gray-50"}`}>{skillLabel(k, "bn")}</button>
        ))}
        <div className="relative ml-auto w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="নাম বা দক্ষতা খুঁজুন" className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-3 text-sm" />
        </div>
      </div>

      {isLoading ? <p className="py-16 text-center"><Loader2 className="mx-auto h-6 w-6 animate-spin text-gray-400" /></p>
        : isError ? <p className="py-16 text-center text-sm text-rose-600">{error?.data?.message || "লোড করা যায়নি।"}</p>
          : rows.length === 0 ? <p className="rounded-xl border border-gray-200 bg-white py-16 text-center text-sm text-gray-500">এই মুহূর্তে কোনো ফ্রিল্যান্সার পাওয়া যায়নি।</p> : (
            <div className={`grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 ${isFetching ? "opacity-70" : ""}`}>
              {rows.map((f) => {
                const cheapest = (f.services || []).map((s) => s.price_from).filter((p) => p != null).sort((a, b) => a - b)[0];
                return (
                  <article key={f.id} className="flex flex-col rounded-xl border border-gray-200 bg-white p-4 transition-shadow hover:shadow-md">
                    <div className="flex items-start gap-3">
                      <Avatar src={f.avatar} name={f.business_name || f.name} />
                      <div className="min-w-0">
                        <h2 className="flex flex-wrap items-center gap-1.5 text-sm font-bold text-gray-900">{f.business_name || f.name} {f.verified && <Verified label="ভেরিফায়েড" />}</h2>
                        <p className="line-clamp-2 text-xs text-gray-600">{f.headline}</p>
                        <p className="mt-1 flex items-center gap-3 text-xs text-gray-600"><Stars value={f.stats?.avg_rating} count={f.stats?.reviews} /> <span>✅ {f.stats?.completed}</span></p>
                      </div>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-1">{(f.skills || []).map((k) => <span key={k} className="rounded bg-gray-100 px-1.5 py-0.5 text-[11px] text-gray-700">{skillLabel(k, "bn")}</span>)}</div>
                    <p className="mt-2 line-clamp-3 flex-1 text-xs text-gray-600">{f.bio}</p>
                    <div className="mt-3 flex items-center justify-between gap-2 border-t border-gray-100 pt-3">
                      <span className="text-xs text-gray-600">{cheapest != null ? <>শুরু <b className="text-gray-900">{money(cheapest)}</b></> : "দাম আলোচনা সাপেক্ষে"}</span>
                      <button type="button" onClick={() => { track("experts.profile_open", { subjectId: f.id }); setOpenId(f.id); }} className="rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-teal-700">প্রোফাইল ও হায়ার</button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

      {openId && <ProfilePanel id={openId} onClose={() => setOpenId(null)} />}
    </div>
  );
}
