import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { CheckCircle2, Circle, HeartHandshake, Loader2, Plus, X } from "lucide-react";
import { useGetMyTakeCareQuery, useSubmitTakeCareFormMutation, useUpdateTakeCareTasksMutation } from "../../../redux/features/nursing";
import { TAKE_CARE_POINTS } from "../../../components/takecare/takeCarePoints";
import TakeCareForm from "../../../components/takecare/TakeCareForm";
import TakeCareMessageTemplates from "./TakeCareMessageTemplates";
import TakeCareWrongAccount from "./TakeCareWrongAccount";
import { track } from "../../../utils/activityTracker";
import { getFromLocalstorage } from "../../../utils/localstorage.utils";
import { clearPendingTakeCare, trackTakeCareStep } from "../../../utils/takeCareLink";

const field = "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#158E72] focus:border-transparent";

const JOURNEY = [
  { value: "setup", label: "সেটআপ" },
  { value: "review", label: "রিভিউ" },
  { value: "initial_working", label: "ট্রেনিং" },
  { value: "first_order", label: "প্রথম অর্ডার" },
  { value: "professional", label: "প্রফেশনাল" },
];

const STAGE_MESSAGE = {
  setup: "নিচের কাজগুলো শেষ করুন — তারপর আমাদের টিম আপনার পেজ রিভিউ করবে।",
  review: "ধন্যবাদ! আমাদের টিম আপনার পেজ ও লিংক দেখছে। শীঘ্রই আপনার সাথে যোগাযোগ করব।",
  initial_working: "আপনি এখন ট্রেনিং ধাপে আছেন: উইনিং প্রোডাক্ট বেছে নিন, কনটেন্ট পোস্ট করুন। প্রথম অর্ডার ডেলিভারি হলেই পরের ধাপে যাবেন।",
  first_order: "অভিনন্দন! 🎉 আপনার প্রথম অর্ডার ডেলিভারি হয়েছে। ৫টি সম্পন্ন অর্ডারে আপনি প্রফেশনাল ড্রপশিপার হবেন।",
  professional: "আপনি এখন একজন প্রফেশনাল ড্রপশিপার! 🌳 এভাবেই এগিয়ে যান।",
  paused:
    "Take Care ফানেলের মাধ্যমে অর্ডার পেতে আপনাকে বিভিন্ন সাপোর্ট ও প্রায়োরিটি দেওয়া হবে। কোন প্রোডাক্ট চালালে ভালো হবে, ResellerBrain আগে থেকেই আপনাকে জানিয়ে দেবে — এই সপ্তাহের উইনিং প্রোডাক্টও আপনাকে জানানো হবে।",
  dropped: "আবার শুরু করতে চাইলে নিচের ফর্মটি আবার পূরণ করুন।",
};

const Tasks = ({ c }) => {
  const [links, setLinks] = useState(c.facebook_page_links?.length ? c.facebook_page_links : [""]);
  const [site, setSite] = useState(c.ecommerce_link || "");
  const [save, { isLoading }] = useUpdateTakeCareTasksMutation();
  const has = (key) => c.tasks.some((t) => t.key === key);
  const task = (key) => c.tasks.find((t) => t.key === key);

  useEffect(() => {
    setLinks(c.facebook_page_links?.length ? c.facebook_page_links : [""]);
    setSite(c.ecommerce_link || "");
  }, [c.facebook_page_links, c.ecommerce_link]);

  const submit = async (body) => {
    try {
      const res = await save(body).unwrap();
      track("takecare.task_update");
      toast.success(res?.message || "সেভ হয়েছে");
    } catch (err) {
      toast.error(err?.data?.message || "সেভ করা যায়নি");
    }
  };

  return (
    <div className="space-y-3">
      {c.tasks.map((t) => (
        <div key={t.key} className={`rounded-xl border p-3.5 ${t.done ? "border-emerald-200 bg-emerald-50/50" : "border-gray-200 bg-white"}`}>
          <p className="flex items-center gap-2 text-sm font-semibold text-gray-900">
            {t.done ? <CheckCircle2 className="h-5 w-5 text-emerald-600" /> : <Circle className="h-5 w-5 text-gray-300" />}
            {
              {
                take_care_form: "Take Care ফর্ম পূরণ",
                create_facebook_page: "একটি ফেসবুক পেজ খুলুন এবং লিংক দিন",
                submit_page_links: "আপনার ফেসবুক পেজের লিংক দিন",
                submit_ecommerce_link: "আপনার ওয়েবসাইটের লিংক দিন",
                install_whatsapp_business: "WhatsApp Business অ্যাপ ইনস্টল করুন",
              }[t.key] || t.label
            }
          </p>

          {(t.key === "create_facebook_page" || t.key === "submit_page_links") && (
            <div className="mt-3 space-y-2 pl-7">
              {t.key === "create_facebook_page" && !t.done && (
                <p className="text-xs text-gray-500">
                  পেজ খোলার নিয়ম জানতে <Link to="/app/learning-video" className="font-semibold text-[#158E72] underline">লার্নিং ভিডিও</Link> দেখুন। পেজ খুলে লিংকটি এখানে দিন।
                </p>
              )}
              {links.map((l, i) => (
                <div key={i} className="flex gap-2">
                  <input value={l} onChange={(e) => setLinks(links.map((x, j) => (j === i ? e.target.value : x)))} placeholder="facebook.com/yourpage" className={field} />
                  {links.length > 1 && (
                    <button type="button" onClick={() => setLinks(links.filter((_, j) => j !== i))} className="px-1 text-gray-400 hover:text-red-600" aria-label="Remove">
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
              <div className="flex items-center gap-3">
                {links.length < 10 && (
                  <button type="button" onClick={() => setLinks([...links, ""])} className="inline-flex items-center gap-1 text-xs font-semibold text-[#158E72]">
                    <Plus className="h-3.5 w-3.5" /> আরেকটি পেজ
                  </button>
                )}
                <button type="button" disabled={isLoading} onClick={() => submit({ facebook_page_links: links.map((x) => x.trim()).filter(Boolean) })} className="ml-auto rounded-lg bg-[#158E72] px-4 py-1.5 text-xs font-bold text-white disabled:opacity-50">
                  লিংক সেভ করুন
                </button>
              </div>
            </div>
          )}

          {t.key === "submit_ecommerce_link" && (
            <div className="mt-3 flex gap-2 pl-7">
              <input value={site} onChange={(e) => setSite(e.target.value)} placeholder="myshop.com" className={field} />
              <button type="button" disabled={isLoading} onClick={() => submit({ ecommerce_link: site.trim() })} className="shrink-0 rounded-lg bg-[#158E72] px-4 text-xs font-bold text-white disabled:opacity-50">
                সেভ
              </button>
            </div>
          )}

          {t.key === "install_whatsapp_business" && (
            <div className="mt-2 flex flex-wrap items-center gap-3 pl-7 text-xs">
              <a href="https://play.google.com/store/apps/details?id=com.whatsapp.w4b" target="_blank" rel="noopener noreferrer" className="font-semibold text-[#158E72] underline">
                ইনস্টল করুন (Play Store)
              </a>
              <label className="flex items-center gap-1.5 font-semibold text-gray-700">
                <input type="checkbox" checked={!!task("install_whatsapp_business")?.done} disabled={isLoading} onChange={(e) => submit({ whatsapp_business_done: e.target.checked })} className="accent-[#158E72]" />
                আমি ইনস্টল করেছি
              </label>
            </div>
          )}
        </div>
      ))}
      {!has("take_care_form") && null}
    </div>
  );
};

/** Reseller panel → Take Care: the nursing form, then the dropshipper's setup tasks and progress. */
const TakeCarePage = () => {
  const { data, isLoading, isError, error, refetch, isFetching } = useGetMyTakeCareQuery();
  const [submitForm, { isLoading: submitting }] = useSubmitTakeCareFormMutation();
  const [editing, setEditing] = useState(false);
  const c = data?.data?.case;
  const needsForm = !c || !c.form_submitted || c.stage === "dropped" || editing;
  const userId = getFromLocalstorage("userId");
  const loaded = Boolean(data) && !isError;
  // The form was sent on an earlier visit (admins see this apart from people who left the form).
  const sentBefore = loaded && !needsForm;

  useEffect(() => {
    if (!loaded) return;
    clearPendingTakeCare(); // arrived
    trackTakeCareStep("logged_in");
    if (sentBefore) trackTakeCareStep("already_submitted");
  }, [loaded, sentBefore]);

  const stageIndex = JOURNEY.findIndex((j) => j.value === c?.stage);

  return (
    <div className="mx-auto max-w-2xl space-y-4 px-1 py-3 sm:p-5">
      <div className="rounded-2xl bg-gradient-to-r from-pink-600 to-rose-500 p-5 text-white shadow">
        <p className="flex items-center gap-2 text-lg font-bold">
          <HeartHandshake className="h-6 w-6" /> Take Care
        </p>
        <p className="mt-1 text-sm text-pink-50">
          ResellerBrain টিম আপনাকে হাতে-কলমে সাহায্য করবে প্রথম সেল থেকে প্রফেশনাল ড্রপশিপার হওয়া পর্যন্ত।
        </p>
        {loaded && needsForm && !editing && (
          <ul className="mt-3 grid gap-x-4 gap-y-2 border-t border-white/30 pt-3 sm:grid-cols-2">
            {TAKE_CARE_POINTS.map(({ key, Icon, title, short }) => (
              <li key={key} className="flex items-start gap-2">
                <Icon aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
                <span className="text-[13px] leading-snug">
                  <span className="block font-bold">{title}</span>
                  {short}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16"><Loader2 className="h-7 w-7 animate-spin text-pink-500" /></div>
      ) : isError && error?.status === 403 ? (
        <TakeCareWrongAccount />
      ) : isError ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <p>লোড করা যায়নি। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।</p>
          <button type="button" onClick={() => refetch()} disabled={isFetching} className="mt-3 rounded-lg bg-red-600 px-4 py-2 text-xs font-bold text-white disabled:opacity-50">
            {isFetching ? "লোড হচ্ছে..." : "আবার চেষ্টা করুন"}
          </button>
        </div>
      ) : needsForm ? (
        <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
          <p className="mb-1 text-base font-bold text-gray-900">Take Care Me ফর্ম</p>
          <p className="mb-4 text-xs text-gray-500">মাত্র ২ মিনিট। আপনার উত্তর দেখে আমরা বুঝব কোথা থেকে আপনাকে সাহায্য শুরু করব।</p>
          <TakeCareForm
            initial={c?.answers ? { ...c.answers, facebook_page_links: c.facebook_page_links, ecommerce_link: c.ecommerce_link || "" } : null}
            submitting={submitting}
            // Answers already sent are on the server; only an unfinished form is kept on the device.
            draftKey={editing || !userId ? null : String(userId)}
            onStart={() => !editing && trackTakeCareStep("form_started")}
            onSubmit={async (answers) => {
              const res = await submitForm(answers).unwrap();
              track("takecare.submit");
              if (!editing) trackTakeCareStep("submitted");
              toast.success(res?.message || "ধন্যবাদ!");
              setEditing(false);
            }}
          />
          {editing && (
            <button type="button" onClick={() => setEditing(false)} className="mt-3 text-xs font-semibold text-gray-500 underline">
              বাতিল
            </button>
          )}
        </div>
      ) : (
        <>
          {stageIndex >= 0 && (
            <ol className="flex items-center gap-1 rounded-2xl border border-gray-200 bg-white p-3 shadow-sm">
              {JOURNEY.map((j, i) => (
                <li key={j.value} className="flex flex-1 flex-col items-center gap-1 text-center">
                  <span className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${i < stageIndex ? "bg-emerald-500 text-white" : i === stageIndex ? "bg-pink-600 text-white ring-4 ring-pink-100" : "bg-gray-200 text-gray-500"}`}>
                    {i < stageIndex ? "✓" : (i + 1).toLocaleString("bn-BD")}
                  </span>
                  <span className={`text-[10px] font-semibold sm:text-xs ${i === stageIndex ? "text-pink-700" : "text-gray-500"}`}>{j.label}</span>
                </li>
              ))}
            </ol>
          )}

          <p className="rounded-xl border border-pink-200 bg-pink-50 px-4 py-3 text-sm font-medium text-pink-900">{STAGE_MESSAGE[c.stage]}</p>
          {c.stage_note && <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">টিমের নোট: {c.stage_note}</p>}

          {c.tasks?.length > 0 && ["setup", "review"].includes(c.stage) && <Tasks c={c} />}

          <TakeCareMessageTemplates paused={c.stage === "paused"} pageLinks={(c.facebook_page_links || []).filter(Boolean)} />

          <button type="button" onClick={() => setEditing(true)} className="text-xs font-semibold text-gray-500 underline">
            ফর্মের উত্তর পরিবর্তন করুন
          </button>
        </>
      )}
    </div>
  );
};

export default TakeCarePage;
