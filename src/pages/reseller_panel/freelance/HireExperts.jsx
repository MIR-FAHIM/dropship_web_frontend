import { useCallback, useEffect, useState } from "react";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import { BriefcaseBusiness, CheckCircle2, Loader2, MessageSquareText, Search, X } from "lucide-react";
import { toast } from "sonner";
import { useGetExpertServicesQuery, useRequestHireMutation } from "../../../redux/features/freelance";
import { ServiceCard, ServiceDetails } from "../../../components/freelance/ServiceCard";
import { SKILLS, skillLabel } from "../../../components/freelance/freelanceData";
import { track } from "../../../utils/activityTracker";

/**
 * Dropshipper panel → Hire Experts (/app/hire-experts).
 * The work of verified experts: title, image, description and screenshot. The API never says who the expert is;
 * the contact button sends a short request to ResellerBrain, and the admin arranges the rest.
 */
const field = "mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm";
const TIMES = ["যেকোনো সময়", "সকাল (১০টা – ১টা)", "বিকাল (২টা – ৬টা)", "সন্ধ্যা (৬টা – ৯টা)"];

function RequestForm({ service }) {
  const [form, setForm] = useState({ brief: "", budget_note: "", preferred_time: TIMES[0] });
  const [errors, setErrors] = useState({});
  const [send, { isLoading }] = useRequestHireMutation();
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (form.brief.trim().length < 5) {
      setErrors({ brief: "আপনার কী দরকার, একটু লিখুন।" });
      return;
    }
    try {
      await send({ service_id: service.id, brief: form.brief.trim(), budget_note: form.budget_note.trim() || undefined, preferred_time: form.preferred_time }).unwrap();
      track("experts.hire_request", { subjectId: service.id });
      toast.success("রিকোয়েস্ট পাঠানো হয়েছে! ResellerBrain আপনার সাথে যোগাযোগ করবে।");
    } catch (err) {
      setErrors(Object.fromEntries(Object.entries(err?.data?.errors || {}).map(([k, v]) => [k, v[0]])));
      toast.error(err?.data?.message || "রিকোয়েস্ট পাঠানো যায়নি।");
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-3 rounded-xl border border-teal-200 bg-teal-50/50 p-4">
      <h3 className="text-sm font-bold text-gray-900">এই এক্সপার্টকে হায়ার করতে ResellerBrain-কে জানান</h3>
      <label className="block text-xs font-semibold text-gray-700">আপনার কী দরকার? *
        <textarea value={form.brief} onChange={set("brief")} rows={3} maxLength={3000} autoFocus aria-invalid={!!errors.brief}
          placeholder="যেমন: আমার স্মার্টওয়াচের জন্য ফেসবুক অ্যাড চালাতে চাই" className={field} />
        {errors.brief && <span className="mt-1 block text-[11px] font-semibold text-rose-600">{errors.brief}</span>}
      </label>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="block text-xs font-semibold text-gray-700">বাজেট (ঐচ্ছিক)
          <input value={form.budget_note} onChange={set("budget_note")} maxLength={160} placeholder="যেমন: ৳৫,০০০ / মাস" className={field} />
        </label>
        <label className="block text-xs font-semibold text-gray-700">কখন কথা বললে সুবিধা?
          <select value={form.preferred_time} onChange={set("preferred_time")} className={field}>
            {TIMES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </label>
      </div>
      <button type="submit" disabled={isLoading} className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-teal-700 disabled:opacity-50">
        {isLoading && <Loader2 className="h-4 w-4 animate-spin" />} রিকোয়েস্ট পাঠান
      </button>
      <p className="text-[11px] text-gray-600">রিকোয়েস্টটি ResellerBrain-এর কাছে যাবে। আমরা আপনার সাথে কথা বলে এক্সপার্টের সাথে কাজ ঠিক করে দেব।</p>
    </form>
  );
}
RequestForm.propTypes = { service: PropTypes.object.isRequired };

function ServicePanel({ service, startWithForm, onClose }) {
  const [asking, setAsking] = useState(startWithForm);
  const sent = service.open_request;

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const request = sent ? (
    <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-gray-800">
      <p className="flex items-center gap-1.5 font-bold text-emerald-800"><CheckCircle2 className="h-4 w-4 shrink-0" /> আপনার রিকোয়েস্ট পাঠানো হয়েছে</p>
      <p className="mt-1 text-xs">ResellerBrain আপনার সাথে যোগাযোগ করবে। <Link to={`/app/my-hires?open=${sent.id}`} className="font-bold text-teal-700 underline">রিকোয়েস্ট দেখুন</Link></p>
    </div>
  ) : asking ? <RequestForm service={service} /> : null;

  return (
    <div className="fixed inset-0 z-[800] flex justify-end bg-black/40" role="dialog" aria-modal="true" aria-label={service.title} onClick={onClose}>
      <div className="h-full w-full max-w-xl overflow-y-auto bg-white p-4 shadow-xl sm:p-5" onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex items-center justify-between">
          <span className="text-xs font-bold text-gray-500">ResellerBrain ভেরিফায়েড এক্সপার্ট</span>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100"><X className="h-5 w-5" /></button>
        </div>
        <div className="space-y-4">
          {request}
          <ServiceDetails service={service} lang="bn" />
        </div>
        {!request && (
          <div className="sticky -bottom-4 -mx-4 mt-4 border-t border-gray-100 bg-white p-4 sm:-bottom-5 sm:-mx-5">
            <button type="button" onClick={() => setAsking(true)} className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-teal-700">
              <MessageSquareText className="h-4 w-4" /> হায়ার করতে যোগাযোগ করুন
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
ServicePanel.propTypes = { service: PropTypes.object.isRequired, startWithForm: PropTypes.bool, onClose: PropTypes.func.isRequired };

export default function HireExperts() {
  const [skill, setSkill] = useState("");
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(null); // { service, form }
  const { data, isLoading, isFetching, isError, error } = useGetExpertServicesQuery({ skill: skill || undefined, search: query || undefined });
  const rows = data?.data?.services || [];
  const close = useCallback(() => setOpen(null), []);
  const show = (service, form) => {
    track("experts.profile_open", { subjectId: service.id });
    setOpen({ service, form });
  };
  const tab = (active) => `rounded-lg px-3 py-1.5 text-xs font-bold ${active ? "bg-teal-600 text-white" : "border border-gray-200 bg-white text-gray-700 hover:bg-gray-50"}`;

  useEffect(() => {
    const id = window.setTimeout(() => setQuery(search.trim()), 400);
    return () => window.clearTimeout(id);
  }, [search]);

  return (
    <>
    <div className="space-y-5 p-4 sm:p-6">
      <div className="rounded-2xl bg-gradient-to-r from-teal-600 to-emerald-600 p-5 text-white">
        <h1 className="flex items-center gap-2 text-xl font-bold"><BriefcaseBusiness className="h-5 w-5" /> এক্সপার্ট হায়ার করুন</h1>
        <p className="mt-1 max-w-2xl text-sm text-teal-50">ভেরিফায়েড মার্কেটার, ডিজাইনার ও ভিডিও এডিটরদের কাজ দেখুন। কাউকে পছন্দ হলে রিকোয়েস্ট পাঠান, ResellerBrain আপনার সাথে কথা বলে কাজ ঠিক করে দেবে।</p>
        <Link to="/app/my-hires" className="mt-3 inline-block rounded-lg bg-white/15 px-3 py-1.5 text-xs font-bold hover:bg-white/25">আমার রিকোয়েস্ট ও কাজ →</Link>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => setSkill("")} className={tab(skill === "")}>সব</button>
        {Object.keys(SKILLS).map((k) => (
          <button key={k} type="button" onClick={() => setSkill(k)} className={tab(skill === k)}>{skillLabel(k, "bn")}</button>
        ))}
        <div className="relative ml-auto w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="কোন কাজ খুঁজছেন?" className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-3 text-sm" />
        </div>
      </div>

      {isLoading ? <p className="py-16 text-center"><Loader2 className="mx-auto h-6 w-6 animate-spin text-gray-400" /></p>
        : isError ? <p className="py-16 text-center text-sm text-rose-600">{error?.data?.message || "লোড করা যায়নি।"}</p>
          : rows.length === 0 ? <p className="rounded-xl border border-gray-200 bg-white py-16 text-center text-sm text-gray-500">এই মুহূর্তে কোনো এক্সপার্ট পাওয়া যায়নি।</p> : (
            <div className={`grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 ${isFetching ? "opacity-70" : ""}`}>
              {rows.map((s) => (
                <ServiceCard key={s.id} service={s} lang="bn" onOpen={() => show(s, false)} footer={(
                  <div className="border-t border-gray-100 p-3">
                    {s.open_request ? (
                      <Link to={`/app/my-hires?open=${s.open_request.id}`} className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800 ring-1 ring-emerald-200 hover:bg-emerald-100">
                        <CheckCircle2 className="h-4 w-4" /> রিকোয়েস্ট পাঠানো হয়েছে
                      </Link>
                    ) : (
                      <button type="button" onClick={() => show(s, true)} className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-teal-600 px-3 py-2 text-xs font-bold text-white hover:bg-teal-700">
                        <MessageSquareText className="h-4 w-4" /> হায়ার করতে যোগাযোগ করুন
                      </button>
                    )}
                  </div>
                )} />
              ))}
            </div>
          )}
    </div>
    {/* The fresh row from the list, so the panel shows "sent" right after sending */}
    {open && <ServicePanel key={open.service.id} service={rows.find((s) => s.id === open.service.id) || open.service} startWithForm={open.form} onClose={close} />}
    </>
  );
}
