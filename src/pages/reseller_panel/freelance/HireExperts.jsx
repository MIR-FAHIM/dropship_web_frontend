import { useCallback, useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import { BriefcaseBusiness, CheckCircle2, Loader2, MessageSquareText, Search, X } from "lucide-react";
import { toast } from "sonner";
import { useGetAdExpertQuery, useGetAdExpertsQuery, useGetExpertServicesQuery, useRequestHireMutation, useSearchHireProductsQuery } from "../../../redux/features/freelance";
import { ServiceCard, ServiceDetails } from "../../../components/freelance/ServiceCard";
import { ExpertCard, ExpertDetails, PLATFORMS, pick } from "../../../components/freelance/adExpert";
import { FORM_PARTS, HireFields, checkPart, emptyDetails } from "../../../components/freelance/hireForm";
import { useGetDropshipperRequirementsQuery } from "../../../redux/features/partnerSourcing";
import { Tip } from "../../../components/freelance/hireSteps";
import { SKILLS, skillLabel } from "../../../components/freelance/freelanceData";
import { track } from "../../../utils/activityTracker";

/**
 * Dropshipper panel → Hire Experts (/app/hire-experts).
 * Ad experts: first name, level, checked screenshots and the final price. Services: title, image, description and
 * screenshot. The API never says how to reach the expert without ResellerBrain;
 * the contact button sends a short request to ResellerBrain, and the admin arranges the rest.
 */
const field = "mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm";
const TIMES = ["যেকোনো সময়", "সকাল (১০টা – ১টা)", "বিকাল (২টা – ৬টা)", "সন্ধ্যা (৬টা – ৯টা)"];

/** What the dropshipper wrote stays in this browser tab until the request is sent, so closing the panel loses nothing. */
const draftKey = (target) => `hire-draft:${localStorage.getItem("userId")}:${target.expert_id ? `e${target.expert_id}` : `s${target.service_id}`}`;
const readDraft = (key) => { try { return JSON.parse(sessionStorage.getItem(key)) || {}; } catch { return {}; } };
const writeDraft = (key, value) => { try { value ? sessionStorage.setItem(key, JSON.stringify(value)) : sessionStorage.removeItem(key); } catch { /* storage is full or blocked */ } };

/** target: { service_id } or { expert_id }. expert: the ad expert, or the limits of an ad service (ad_form): the full form in three small parts. Other services get the short one. */
function RequestForm({ target, expert }) {
  const key = draftKey(target);
  const [draft] = useState(() => readDraft(key));
  const [details, setDetails] = useState(() => (expert ? { ...emptyDetails(expert), ...draft.details } : null));
  const [product, setProduct] = useState(draft.product || null);
  const [part, setPart] = useState(0);
  const { data: sourcingData, refetch } = useGetDropshipperRequirementsQuery({ status: "all", per_page: 50 }, { skip: !expert, refetchOnMountOrArgChange: true });
  const sourcing = (sourcingData?.data?.requests?.data || []).filter((r) => !["rejected", "withdrawn"].includes(r.status));
  const [form, setForm] = useState({ brief: "", budget_note: "", preferred_time: TIMES[0], ...draft.form });
  const [errors, setErrors] = useState({});
  const [send, { isLoading }] = useRequestHireMutation();
  const top = useRef(null);
  const sent = useRef(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const last = FORM_PARTS.length - 1;
  const showsLast = !expert || part === last;

  useEffect(() => { if (!sent.current) writeDraft(key, { details, product, form }); }, [key, details, product, form]);

  const go = (to, found = {}) => {
    setErrors(found);
    setPart(to);
    top.current?.scrollIntoView({ block: "start" });
  };
  const briefError = () => (form.brief.trim().length < 5 ? { brief: "আপনার কী দরকার, একটু লিখুন।" } : {});

  const submit = async (e) => {
    e.preventDefault();
    if (expert) {
      const found = { ...checkPart(part, details, expert), ...(part === last ? briefError() : {}) };
      if (Object.keys(found).length) return setErrors(found);
      if (part < last) return go(part + 1);
      const missing = FORM_PARTS.findIndex((_, i) => Object.keys(checkPart(i, details, expert)).length);
      if (missing >= 0) return go(missing, checkPart(missing, details, expert));
    } else if (briefError().brief) return setErrors(briefError());
    try {
      await send({ ...target, brief: form.brief.trim(), budget_note: form.budget_note.trim() || undefined, preferred_time: form.preferred_time, details: details || undefined }).unwrap();
      sent.current = true;
      writeDraft(key, null);
      track("experts.hire_request", { subjectId: target.service_id || target.expert_id });
      toast.success("রিকোয়েস্ট পাঠানো হয়েছে! ResellerBrain আপনার সাথে যোগাযোগ করবে।");
    } catch (err) {
      const found = Object.fromEntries(Object.entries(err?.data?.errors || {}).map(([k, v]) => [k, v[0]]));
      setErrors(found);
      const where = expert ? FORM_PARTS.findIndex((p) => p.fields.some((f) => found[f])) : -1;
      if (where >= 0) go(where, found);
      toast.error(where >= 0 ? "লাল লেখা ঘরগুলো ঠিক করুন।" : err?.data?.message || "রিকোয়েস্ট পাঠানো যায়নি।");
    }
    return undefined;
  };

  return (
    <form ref={top} onSubmit={submit} noValidate className="scroll-mt-2 space-y-3 rounded-xl border border-teal-200 bg-teal-50/50 p-4">
      <div>
        <h3 className="text-sm font-bold text-gray-900">এই এক্সপার্টকে হায়ার করতে ResellerBrain-কে জানান</h3>
        <p className="mt-0.5 text-xs text-gray-700">রিকোয়েস্ট পাঠাতে কোনো টাকা লাগে না।{expert && " ৩টি ছোট ধাপ, ২–৩ মিনিট লাগবে।"}</p>
      </div>
      {expert && (
        <ol className="flex gap-1.5">
          {FORM_PARTS.map((p, i) => (
            <li key={p.title} className="flex-1">
              <button type="button" disabled={i > part} onClick={() => go(i)} aria-current={i === part ? "step" : undefined}
                className={`w-full border-t-4 pt-1 text-left text-[11px] ${i <= part ? "border-teal-600" : "border-gray-300"} ${i === part ? "font-bold text-gray-900" : "text-gray-600"}`}>{(i + 1).toLocaleString("bn-BD")}. {p.title}</button>
            </li>
          ))}
        </ol>
      )}
      {expert && <HireFields value={details} onChange={setDetails} product={product} onProduct={setProduct} errors={errors} expert={expert} useProducts={useSearchHireProductsQuery} sourcing={sourcing} onRefreshSourcing={refetch} lang="bn" part={part} tips />}
      {showsLast && <>
        <label className="block text-xs font-semibold text-gray-700">{expert ? "কী রেজাল্ট আশা করছেন? *" : "আপনার কী দরকার? *"}
          <textarea value={form.brief} onChange={set("brief")} rows={3} maxLength={3000} autoFocus={!expert} aria-invalid={!!errors.brief}
            placeholder={expert ? "যেমন: দিনে ১০টি অর্ডার চাই" : "যেমন: স্মার্টওয়াচের জন্য ৫টি ফেসবুক ব্যানার, শুক্রবারের মধ্যে"} className={field} />
          {errors.brief ? <span className="mt-1 block text-[11px] font-semibold text-rose-600">{errors.brief}</span>
            : !expert && <span className="mt-1 block text-[11px] font-normal text-gray-600">কোন প্রোডাক্ট, কয়টি কাজ আর কবে লাগবে লিখলে দ্রুত উত্তর পাবেন।</span>}
        </label>
        <div className={`grid grid-cols-1 gap-3 ${expert ? "" : "sm:grid-cols-2"}`}>
          {!expert && <label className="block text-xs font-semibold text-gray-700">বাজেট (ঐচ্ছিক)
            <input value={form.budget_note} onChange={set("budget_note")} maxLength={160} placeholder="যেমন: ৳৫,০০০ / মাস" className={field} />
          </label>}
          <label className="block text-xs font-semibold text-gray-700">কখন কথা বললে সুবিধা?
            <select value={form.preferred_time} onChange={set("preferred_time")} className={field}>
              {TIMES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </label>
        </div>
      </>}
      <div className="flex gap-2">
        {expert && part > 0 && <button type="button" onClick={() => go(part - 1)} className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50">পেছনে</button>}
        <button type="submit" disabled={isLoading} className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-teal-700 disabled:opacity-50">
          {isLoading && <Loader2 className="h-4 w-4 animate-spin" />} {showsLast ? "রিকোয়েস্ট পাঠান" : "পরের ধাপ"}
        </button>
      </div>
      {showsLast && <p className="text-[11px] text-gray-600">রিকোয়েস্টটি ResellerBrain-এর কাছে যাবে। আমরা আপনার সাথে কথা বলে এক্সপার্টের সাথে কাজ ঠিক করে দেব।{expert ? " এখন কোনো টাকা কাটা হবে না।" : " দামও তখন ঠিক হবে।"}</p>}
    </form>
  );
}
RequestForm.propTypes = { target: PropTypes.object.isRequired, expert: PropTypes.object };

const HOW = [
  ["রিকোয়েস্ট পাঠান", "কী দরকার লিখুন। কোনো টাকা লাগে না।"],
  ["আমরা এক্সপার্ট ঠিক করি", "ResellerBrain আপনার সাথে কথা বলে এক্সপার্টকে কাজ দেয়।"],
  ["মোট খরচে সম্মতি দিন", "অ্যাডের কাজে টাকা আপনার ওয়ালেটে লক থাকে, তখনো কাটা হয় না।"],
  ["কাজ চলে, আপডেট পান", "খরচ ও মেসেজ ‘আমার রিকোয়েস্ট ও কাজ’ পেজে দেখবেন।"],
  ["কাজ শেষ, হিসাব শেষ", "আসল খরচ কাটা হয়, বাকি টাকা আনলক হয়। তারপর রেটিং দিন।"],
];
const QUESTIONS = [
  ["কাকে বেছে নেব?", "আপনার প্রোডাক্টের ক্যাটাগরিতে কাজ করেছে এমন এক্সপার্ট দেখুন। তাঁর স্ক্রিনশট, রেটিং আর সর্বনিম্ন বাজেট মিলিয়ে নিন। বুঝতে না পারলে যাকে ভালো লাগে তাঁকেই রিকোয়েস্ট পাঠান, আমরা কথা বলে সাহায্য করব।"],
  ["ডলার রেট আর সার্ভিস চার্জ কী?", "ডলার রেট হলো অ্যাডে প্রতি $১ খরচের জন্য আপনি যত টাকা দেবেন। সার্ভিস চার্জ হলো কাজটি ঠিক করা ও দেখাশোনার জন্য ResellerBrain-এর চার্জ। ফর্মে বাজেট লিখলে মোট খরচ সাথে সাথে দেখা যায়।"],
  ["টাকা কখন কাটা হয়?", "রিকোয়েস্ট পাঠালে বা এক্সপার্ট রাজি হলেও কিছু কাটা হয় না। অ্যাডের কাজ শেষ হলে যাচাই করা আসল অ্যাড খরচ আর সার্ভিস চার্জ কাটা হয়। ডিজাইন বা ভিডিওর মতো কাজের দাম ও পেমেন্ট আমরা কথা বলে ঠিক করি।"],
  ["মাঝপথে কাজ বন্ধ করলে?", "অ্যাডের কাজে শুধু যা খরচ হয়েছে সেটাই কাটা হয়। সার্ভিস চার্জ পুরোটা আনলক হয়।"],
  ["এক্সপার্টের ফোন নাম্বার নেই কেন?", "সব কথা ও টাকা ResellerBrain-এর মাধ্যমে হয়। তাই আপনার টাকা নিরাপদ থাকে, আর কোনো সমস্যা হলে আমরা সমাধান করি। সরাসরি কাউকে টাকা দেবেন না।"],
];

function HowItWorks() {
  return (
    <section className="space-y-3 rounded-2xl border border-gray-200 bg-white p-4">
      <h2 className="text-sm font-bold text-gray-900">কীভাবে কাজ করে</h2>
      <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {HOW.map(([title, text], i) => (
          <li key={title} className="flex gap-2.5 lg:block">
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-teal-600 text-[11px] font-bold text-white">{(i + 1).toLocaleString("bn-BD")}</span>
            <p className="text-xs text-gray-700 lg:mt-1.5"><b className="block text-gray-900">{title}</b>{text}</p>
          </li>
        ))}
      </ol>
      <details className="border-t border-gray-100 pt-3">
        <summary className="cursor-pointer text-xs font-bold text-teal-700">টাকা, দাম ও নিয়ম নিয়ে সাধারণ প্রশ্ন ({QUESTIONS.length.toLocaleString("bn-BD")}টি)</summary>
        <div className="mt-2 divide-y divide-gray-100">
        {QUESTIONS.map(([q, a]) => (
          <details key={q} className="py-2 text-xs text-gray-700">
            <summary className="cursor-pointer py-1 font-semibold text-gray-900">{q}</summary>
            <p className="pb-1 pl-4 pt-1">{a}</p>
          </details>
        ))}
        </div>
      </details>
    </section>
  );
}

/** Side panel: the request on top (form, or "sent"), the details below. */
function HirePanel({ title, target, expert, sent, startWithForm, onClose, children }) {
  const [asking, setAsking] = useState(startWithForm);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const request = sent ? (
    <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-gray-800">
      <p className="flex items-center gap-1.5 font-bold text-emerald-800"><CheckCircle2 className="h-4 w-4 shrink-0" /> আপনার রিকোয়েস্ট পাঠানো হয়েছে</p>
      <p className="mt-2 text-xs font-bold text-gray-900">এরপর যা হবে:</p>
      <ol className="mt-1 list-decimal space-y-1 pl-5 text-xs">
        <li>ResellerBrain আপনাকে ফোন বা মেসেজ দেবে।</li>
        <li>আমরা এক্সপার্টকে কাজ দেব।</li>
        <li>{expert ? "আপনি মোট খরচ দেখে সম্মতি দেবেন, তারপর কাজ শুরু হবে।" : "দাম ঠিক হলে কাজ শুরু হবে।"}</li>
      </ol>
      <Link to={`/app/my-hires?open=${sent.id}`} className="mt-3 inline-flex rounded-lg bg-teal-600 px-4 py-2 text-xs font-bold text-white hover:bg-teal-700">রিকোয়েস্ট ও মেসেজ দেখুন</Link>
    </div>
  ) : asking ? <RequestForm target={target} expert={expert} /> : null;

  return (
    <div className="fixed inset-0 z-[800] flex justify-end bg-black/40" role="dialog" aria-modal="true" aria-label={title} onClick={onClose}>
      <div className="h-full w-full max-w-xl overflow-y-auto bg-white p-4 shadow-xl sm:p-5" onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex items-center justify-between">
          <span className="text-xs font-bold text-gray-500">ResellerBrain ভেরিফায়েড এক্সপার্ট</span>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100"><X className="h-5 w-5" /></button>
        </div>
        <div className="space-y-4">
          {request}
          {children}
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
HirePanel.propTypes = {
  title: PropTypes.string, target: PropTypes.object.isRequired, expert: PropTypes.object, sent: PropTypes.object, startWithForm: PropTypes.bool, onClose: PropTypes.func.isRequired, children: PropTypes.node,
};

function ExpertPanel({ expert, startWithForm, onClose }) {
  const { data, isLoading, isError, error } = useGetAdExpertQuery(expert.id);
  const full = data?.data;
  return (
    <HirePanel title={expert.display_name} target={{ expert_id: expert.id }} expert={expert} sent={full ? full.open_request : expert.open_request} startWithForm={startWithForm} onClose={onClose}>
      {isLoading ? <p className="py-12 text-center"><Loader2 className="mx-auto h-6 w-6 animate-spin text-gray-400" /></p>
        : isError ? <p className="py-12 text-center text-sm text-rose-600">{error?.data?.message || "লোড করা যায়নি।"}</p>
          : <ExpertDetails expert={full} lang="bn" />}
    </HirePanel>
  );
}
ExpertPanel.propTypes = { expert: PropTypes.object.isRequired, startWithForm: PropTypes.bool, onClose: PropTypes.func.isRequired };

function HireButton({ sent, onAsk }) {
  return (
    <div className="border-t border-gray-100 p-3">
      {sent ? (
        <Link to={`/app/my-hires?open=${sent.id}`} className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800 ring-1 ring-emerald-200 hover:bg-emerald-100">
          <CheckCircle2 className="h-4 w-4" /> রিকোয়েস্ট পাঠানো হয়েছে
        </Link>
      ) : (
        <button type="button" onClick={onAsk} className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-teal-600 px-3 py-2 text-xs font-bold text-white hover:bg-teal-700">
          <MessageSquareText className="h-4 w-4" /> হায়ার করতে যোগাযোগ করুন
        </button>
      )}
    </div>
  );
}
HireButton.propTypes = { sent: PropTypes.object, onAsk: PropTypes.func.isRequired };

/** The same work of one person: the service opens the ad expert's full form, so the price and the wallet lock are there. */
const expertOf = (service, experts) => (service.expert_id ? experts.find((e) => e.id === service.expert_id) : undefined);

export default function HireExperts() {
  const [skill, setSkill] = useState("");
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(null); // { service or expert, form }
  const [platform, setPlatform] = useState("");
  const { data, isLoading, isFetching, isError, error } = useGetExpertServicesQuery({ skill: skill || undefined, search: query || undefined });
  const rows = data?.data?.services || [];
  const wantsAds = skill === "" || skill === "ad_marketer";
  const { data: expertData } = useGetAdExpertsQuery(undefined, { skip: !wantsAds });
  const allExperts = expertData?.data?.experts || [];
  const experts = wantsAds ? allExperts.filter((e) => (!platform || e.platforms.includes(platform)) && (!query || e.display_name.toLowerCase().includes(query.toLowerCase()))) : [];
  const close = useCallback(() => setOpen(null), []);
  const show = (service, form) => {
    track("experts.profile_open", { subjectId: service.id });
    setOpen({ service, form });
  };
  const showExpert = (expert, form) => {
    track("experts.profile_open", { subjectId: expert.id });
    setOpen({ expert, form });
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

      <HowItWorks />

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

      {wantsAds && allExperts.length > 0 && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="mr-auto text-base font-bold text-gray-900">📢 অ্যাড এক্সপার্ট</h2>
            {["", ...Object.keys(PLATFORMS)].map((k) => (
              <button key={k} type="button" aria-pressed={platform === k} onClick={() => setPlatform(k)} className={tab(platform === k)}>{k ? pick(PLATFORMS, k, "bn") : "সব প্ল্যাটফর্ম"}</button>
            ))}
          </div>
          <Tip>কার্ডে চাপলে এক্সপার্টের কাজের প্রমাণ, দাম আর সর্বনিম্ন বাজেট দেখা যাবে।</Tip>
          {experts.length === 0 ? <p className="rounded-xl border border-gray-200 bg-white py-8 text-center text-sm text-gray-500">এই বাছাইয়ে কোনো অ্যাড এক্সপার্ট নেই।</p> : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {experts.map((e) => <ExpertCard key={e.id} expert={e} lang="bn" onOpen={() => showExpert(e, false)} footer={<HireButton sent={e.open_request} onAsk={() => showExpert(e, true)} />} />)}
            </div>
          )}
        </section>
      )}
      {allExperts.length > 0 && wantsAds && rows.length > 0 && <h2 className="text-base font-bold text-gray-900">এক্সপার্টদের সার্ভিস</h2>}

      {isLoading ? <p className="py-16 text-center"><Loader2 className="mx-auto h-6 w-6 animate-spin text-gray-400" /></p>
        : isError ? <p className="py-16 text-center text-sm text-rose-600">{error?.data?.message || "লোড করা যায়নি।"}</p>
          : rows.length === 0 ? wantsAds && allExperts.length > 0 ? null : <p className="rounded-xl border border-gray-200 bg-white py-16 text-center text-sm text-gray-500">এই মুহূর্তে কোনো এক্সপার্ট পাওয়া যায়নি।</p> : (
            <div className={`grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 ${isFetching ? "opacity-70" : ""}`}>
              {rows.map((s) => (
                <ServiceCard key={s.id} service={s} lang="bn" onOpen={() => show(s, false)} footer={<HireButton sent={s.open_request || expertOf(s, allExperts)?.open_request} onAsk={() => show(s, true)} />} />
              ))}
            </div>
          )}
    </div>
    {/* The fresh row from the list, so the panel shows "sent" right after sending */}
    {open?.service && (() => {
      const service = rows.find((s) => s.id === open.service.id) || open.service;
      const expert = expertOf(service, allExperts);
      return (
        <HirePanel key={service.id} title={service.title} target={expert ? { expert_id: expert.id } : { service_id: service.id }} expert={expert || service.ad_form} sent={service.open_request || expert?.open_request} startWithForm={open.form} onClose={close}>
          <ServiceDetails service={service} lang="bn" />
        </HirePanel>
      );
    })()}
    {open?.expert && <ExpertPanel key={`e${open.expert.id}`} expert={open.expert} startWithForm={open.form} onClose={close} />}
    </>
  );
}
