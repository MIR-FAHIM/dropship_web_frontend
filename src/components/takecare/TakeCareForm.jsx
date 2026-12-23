import { useEffect, useRef, useState } from "react";
import { Loader2, Plus, Star, X } from "lucide-react";
import { AGE_RANGES, EMPTY_ANSWERS, GENDERS, TIME_OPTIONS, YES_NO_QUESTIONS } from "./takeCare.constants";
import { clearTakeCareDraft, readTakeCareDraft, saveTakeCareDraft } from "./takeCareDraft";

const field = "w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#158E72] focus:border-transparent";
const q = (key) => YES_NO_QUESTIONS.find((x) => x.key === key);

const YesNo = ({ value, onChange, name }) => (
  <div className="mt-2 flex gap-2" role="radiogroup" aria-label={name}>
    {[
      { v: true, label: "হ্যাঁ" },
      { v: false, label: "না" },
    ].map((o) => (
      <button
        key={o.label}
        type="button"
        role="radio"
        aria-checked={value === o.v}
        onClick={() => onChange(o.v)}
        className={`min-w-[72px] rounded-lg border-2 px-4 py-1.5 text-sm font-semibold transition ${
          value === o.v ? "border-[#158E72] bg-emerald-50 text-emerald-900" : "border-gray-200 text-gray-600 hover:border-gray-300"
        }`}
      >
        {o.label}
      </button>
    ))}
  </div>
);

const Question = ({ label, required = true, children }) => (
  <div className="rounded-xl border border-gray-100 bg-gray-50/60 p-3.5">
    <p className="text-sm font-semibold text-gray-800">
      {label} {required && <span className="text-red-500">*</span>}
    </p>
    {children}
  </div>
);

const Choice = ({ options, value, onChange }) => (
  <div className="mt-2 flex flex-wrap gap-2">
    {options.map((o) => (
      <button
        key={o.value}
        type="button"
        onClick={() => onChange(o.value)}
        className={`rounded-lg border-2 px-3 py-1.5 text-sm font-semibold transition ${
          value === o.value ? "border-[#158E72] bg-emerald-50 text-emerald-900" : "border-gray-200 text-gray-600 hover:border-gray-300"
        }`}
      >
        {o.label}
      </button>
    ))}
  </div>
);

const STEP_TITLES = ["আপনার সম্পর্কে", "আপনার চ্যানেল", "আপনার দক্ষতা"];

/**
 * draftKey: keep unfinished answers on this device under that key, so the form continues where it stopped.
 * onStart: called once, at the first answer.
 * The 3-step "Take Care Me" form. onSubmit(answers) must return a promise; its error message is
 * shown under the form. Used by the dropshipper (/app/take-care) and by admins on their behalf.
 */
const TakeCareForm = ({ initial, onSubmit, submitting, submitLabel = "জমা দিন", draftKey = null, onStart }) => {
  const fresh = () => ({
    ...EMPTY_ANSWERS,
    ...(initial || {}),
    facebook_page_links: initial?.facebook_page_links?.length ? initial.facebook_page_links : [""],
  });
  const [draft] = useState(() => readTakeCareDraft(draftKey));
  const [a, setA] = useState(() => ({ ...fresh(), ...(draft?.answers || {}) }));
  const [step, setStep] = useState(draft?.step || 0);
  const [error, setError] = useState("");
  const [showRestored, setShowRestored] = useState(Boolean(draft));
  const [touched, setTouched] = useState(false);
  const formRef = useRef(null);
  const shownStep = useRef(step);
  const stepChangedAt = useRef(0);

  const set = (key, value) => {
    if (!touched) {
      setTouched(true);
      onStart?.();
    }
    setA((prev) => ({ ...prev, [key]: value }));
  };

  useEffect(() => {
    if (touched) saveTakeCareDraft(draftKey, a, step);
  }, [draftKey, touched, a, step]);

  // A new step starts at its first question, not where the "next" button was.
  useEffect(() => {
    if (shownStep.current === step) return;
    shownStep.current = step;
    stepChangedAt.current = Date.now();
    formRef.current?.scrollIntoView({ block: "start" });
  }, [step]);

  const startOver = () => {
    clearTakeCareDraft(draftKey);
    setA(fresh());
    setStep(0);
    setError("");
    setTouched(false);
    setShowRestored(false);
  };

  const stepErrors = (s) => {
    if (s === 0) {
      if (!a.age_range) return "আপনার বয়স নির্বাচন করুন।";
      if (!a.time_available) return "প্রথম সেলের জন্য কতটা সময় দিতে পারবেন, নির্বাচন করুন।";
      if (!a.sales_rating) return "আপনার সেলস অভিজ্ঞতাকে ১–৫ রেটিং দিন।";
    }
    if (s === 1) {
      for (const key of ["has_facebook_page", "whatsapp_business", "instagram", "linkedin", "has_ecommerce"]) {
        if (a[key] === null) return "সব প্রশ্নের উত্তর দিন।";
      }
      if (a.has_facebook_page && !(Number(a.facebook_page_count) >= 1)) return "কয়টি ফেসবুক পেজ আছে লিখুন।";
    }
    if (s === 2) {
      for (const key of ["understands_dropshipping", "sold_on_facebook", "sales_experience", "uses_ai", "can_talk_to_customers", "tried_reseller_platform"]) {
        if (a[key] === null) return "সব প্রশ্নের উত্তর দিন।";
      }
    }
    return "";
  };

  const next = () => {
    const err = stepErrors(step);
    setError(err);
    if (!err) setStep((s) => s + 1);
  };

  // Only the "submit" button on the last step sends the form.
  const submit = async () => {
    // The second tap of a double tap on "next" lands on this button: not a decision to send.
    if (submitting || Date.now() - stepChangedAt.current < 600) return;
    for (let s = 0; s < 3; s++) {
      const err = stepErrors(s);
      if (err) {
        setStep(s);
        setError(err);
        return;
      }
    }
    setError("");
    const payload = {
      ...a,
      facebook_page_count: a.has_facebook_page ? Number(a.facebook_page_count) : null,
      facebook_page_links: a.has_facebook_page ? a.facebook_page_links.map((l) => l.trim()).filter(Boolean) : [],
      ecommerce_link: a.has_ecommerce ? a.ecommerce_link.trim() : "",
      gender: a.gender || null,
    };
    try {
      await onSubmit(payload);
      clearTakeCareDraft(draftKey);
    } catch (err) {
      setError(err?.data?.message || err?.message || "জমা দেওয়া যায়নি, আবার চেষ্টা করুন।");
    }
  };

  return (
    <form ref={formRef} onSubmit={(e) => e.preventDefault()} className="scroll-mt-20 space-y-4">
      {showRestored && (
        <p className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-900">
          আপনার আগের উত্তরগুলো সেভ করা আছে। যেখানে থেমেছিলেন, সেখান থেকে শুরু করুন।
          <button type="button" onClick={startOver} className="underline underline-offset-2">
            নতুন করে শুরু
          </button>
        </p>
      )}

      {/* Steps */}
      <ol className="flex items-center gap-2 text-xs font-semibold">
        {STEP_TITLES.map((t, i) => (
          <li key={t} className="flex flex-1 items-center gap-2">
            <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${i <= step ? "bg-[#158E72] text-white" : "bg-gray-200 text-gray-500"}`}>
              {(i + 1).toLocaleString("bn-BD")}
            </span>
            <span className={`hidden sm:inline ${i === step ? "text-gray-900" : "text-gray-400"}`}>{t}</span>
            {i < STEP_TITLES.length - 1 && <span className="h-px flex-1 bg-gray-200" />}
          </li>
        ))}
      </ol>

      {step === 0 && (
        <div className="space-y-3">
          <Question label="আপনার বয়স">
            <Choice options={AGE_RANGES} value={a.age_range} onChange={(v) => set("age_range", v)} />
          </Question>
          <Question label="লিঙ্গ" required={false}>
            <Choice options={GENDERS} value={a.gender} onChange={(v) => set("gender", v)} />
          </Question>
          <Question label="প্রথম সেল করতে দিনে কতটা সময় দিতে পারবেন?">
            <Choice options={TIME_OPTIONS} value={a.time_available} onChange={(v) => set("time_available", v)} />
          </Question>
          <Question label="আপনার সেলস অভিজ্ঞতাকে কত রেটিং দেবেন? (১ = একদম নতুন, ৫ = অনেক অভিজ্ঞ)">
            <div className="mt-2 flex gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} type="button" onClick={() => set("sales_rating", n)} aria-label={`${n}`} className="p-0.5">
                  <Star className={`h-7 w-7 ${n <= a.sales_rating ? "fill-amber-400 text-amber-400" : "text-gray-300"}`} />
                </button>
              ))}
            </div>
          </Question>
          <Question label="কোন ধরনের পণ্য বিক্রিতে আগ্রহী?" required={false}>
            <input value={a.interest_categories} onChange={(e) => set("interest_categories", e.target.value)} placeholder="যেমন: গ্যাজেট, পোশাক, বিউটি" className={`${field} mt-2`} />
          </Question>
          <Question label="কখন ফোন করলে আপনাকে পাওয়া যাবে?" required={false}>
            <input value={a.best_call_time} onChange={(e) => set("best_call_time", e.target.value)} placeholder="যেমন: সন্ধ্যা ৭টার পর" className={`${field} mt-2`} />
          </Question>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-3">
          <Question label={q("has_facebook_page").label}>
            <YesNo value={a.has_facebook_page} onChange={(v) => set("has_facebook_page", v)} name="facebook" />
            {a.has_facebook_page === true && (
              <div className="mt-3 space-y-2">
                <label className="block text-xs font-semibold text-gray-600">
                  কয়টি পেজ আছে? <span className="text-red-500">*</span>
                  <input type="number" min="1" max="100" value={a.facebook_page_count} onChange={(e) => set("facebook_page_count", e.target.value)} className={`${field} mt-1 max-w-[120px]`} />
                </label>
                <p className="text-xs font-semibold text-gray-600">পেজের লিংক</p>
                {a.facebook_page_links.map((link, i) => (
                  <div key={i} className="flex gap-2">
                    <input
                      value={link}
                      onChange={(e) => set("facebook_page_links", a.facebook_page_links.map((l, j) => (j === i ? e.target.value : l)))}
                      placeholder="facebook.com/yourpage"
                      className={field}
                    />
                    {a.facebook_page_links.length > 1 && (
                      <button type="button" onClick={() => set("facebook_page_links", a.facebook_page_links.filter((_, j) => j !== i))} className="rounded-lg px-2 text-gray-400 hover:text-red-600" aria-label="Remove link">
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
                {a.facebook_page_links.length < 10 && (
                  <button type="button" onClick={() => set("facebook_page_links", [...a.facebook_page_links, ""])} className="inline-flex items-center gap-1 text-xs font-semibold text-[#158E72]">
                    <Plus className="h-3.5 w-3.5" /> আরেকটি পেজ
                  </button>
                )}
              </div>
            )}
            {a.has_facebook_page === false && (
              <p className="mt-2 text-xs text-emerald-700">কোনো সমস্যা নেই — পেজ খুলতে আমরা আপনাকে সাহায্য করব।</p>
            )}
          </Question>
          {["whatsapp_business", "instagram", "linkedin"].map((key) => (
            <Question key={key} label={q(key).label}>
              <YesNo value={a[key]} onChange={(v) => set(key, v)} name={key} />
            </Question>
          ))}
          <Question label={q("has_ecommerce").label}>
            <YesNo value={a.has_ecommerce} onChange={(v) => set("has_ecommerce", v)} name="ecommerce" />
            {a.has_ecommerce === true && (
              <input value={a.ecommerce_link} onChange={(e) => set("ecommerce_link", e.target.value)} placeholder="ওয়েবসাইটের লিংক, যেমন: myshop.com" className={`${field} mt-2`} />
            )}
          </Question>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-3">
          {["understands_dropshipping", "sold_on_facebook", "sales_experience", "uses_ai", "can_talk_to_customers", "tried_reseller_platform"].map((key) => (
            <Question key={key} label={q(key).label}>
              <YesNo value={a[key]} onChange={(v) => set(key, v)} name={key} />
            </Question>
          ))}
        </div>
      )}

      {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">⚠️ {error}</p>}

      <div className="flex items-center justify-between gap-2 pt-1">
        <button
          type="button"
          onClick={() => {
            setError("");
            setStep((s) => Math.max(0, s - 1));
          }}
          disabled={step === 0}
          className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-600 disabled:invisible"
        >
          ← আগের ধাপ
        </button>
        {step < 2 ? (
          <button key="next" type="button" onClick={next} className="rounded-lg bg-[#158E72] px-5 py-2 text-sm font-bold text-white hover:bg-emerald-700">
            পরের ধাপ →
          </button>
        ) : (
          // type="button" on purpose: as a submit button it took over the click on "next" and sent the form.
          <button key="send" type="button" onClick={submit} disabled={submitting} className="inline-flex items-center gap-2 rounded-lg bg-[#158E72] px-5 py-2 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50">
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />} {submitLabel}
          </button>
        )}
      </div>
    </form>
  );
};

export default TakeCareForm;
