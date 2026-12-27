/* eslint-disable react/prop-types */
import { useState } from "react";
import { toast } from "sonner";
import { AlertTriangle, BarChart3, Bot, CheckCircle2, Copy, ExternalLink, Globe, HelpCircle, Loader2, Lock, Monitor, Package, PenLine, Search, ShieldCheck, Smartphone, Truck, Unplug, Wallet } from "lucide-react";
import { useDisconnectClaudeMutation, useGetClaudeConnectionQuery } from "../../../redux/features/claudeConnect";
import { track } from "../../../utils/activityTracker";
import PhoneSteps from "./PhoneSteps";

/**
 * Dropshipper panel → Claude AI: connect their own Claude account to ResellerBrain and start questions.
 * The chat happens in Claude; this page only guides, shows the connection and can close it.
 */
const CONNECTORS_URL = "https://claude.ai/customize/connectors";

const QUESTIONS = [
  { icon: Search, text: "ResellerBrain-এ ৫০০ টাকার মধ্যে কিচেনের পণ্য দেখাও" },
  { icon: Package, text: "ResellerBrain-এ আমার শেষ ১০টি অর্ডার ও তাদের অবস্থা দেখাও" },
  { icon: Truck, text: "ResellerBrain-এ আমার কোন অর্ডারগুলো এখন ডেলিভারির পথে আছে?" },
  { icon: Wallet, text: "ResellerBrain-এ আমার ব্যালেন্স কত? এখন কত টাকা তুলতে পারব?" },
  { icon: BarChart3, text: "ResellerBrain-এ আমার ডেলিভারি হওয়া অর্ডারগুলোতে কত লাভ হয়েছে?" },
  { icon: PenLine, text: "ResellerBrain থেকে একটি নতুন পণ্য বেছে আমার জন্য ফেসবুক পোস্ট লিখে দাও" },
  { icon: Globe, text: "ResellerBrain-এর সাথে আমার নিজের ওয়েবসাইট কীভাবে কানেক্ট করব? সহজ করে বোঝাও" },
  { icon: HelpCircle, text: "আমার ওয়েবসাইট কি ResellerBrain-এর সাথে ঠিকমতো কানেক্ট আছে?" },
];

const copyText = async (text, done) => {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(done);
  } catch {
    toast.error("কপি করা যায়নি। লেখাটি চেপে ধরে নিজে কপি করুন।");
  }
};

const when = (iso) =>
  iso ? new Intl.DateTimeFormat("bn-BD", { timeZone: "Asia/Dhaka", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" }).format(new Date(iso)) : null;

const Step = ({ no, title, children }) => (
  <li className="flex gap-3">
    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-800">{no}</span>
    <div className="min-w-0 flex-1">
      <p className="font-semibold text-gray-900">{title}</p>
      <div className="mt-1 text-sm text-gray-600">{children}</div>
    </div>
  </li>
);

const DEVICES = [
  { key: "phone", label: "মোবাইল অ্যাপ", icon: Smartphone },
  { key: "computer", label: "কম্পিউটার / ব্রাউজার", icon: Monitor },
];

function SetupSteps({ address }) {
  const [device, setDevice] = useState(() => (window.matchMedia("(max-width: 767px)").matches ? "phone" : "computer"));

  return (
    <>
    <div className="mb-5 flex gap-1 rounded-xl bg-gray-100 p-1">
      {DEVICES.map(({ key, label, icon: Icon }) => (
        <button key={key} type="button" aria-pressed={device === key} onClick={() => setDevice(key)}
          className={`flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg px-2 text-sm font-semibold ${device === key ? "bg-white text-gray-900 shadow-sm" : "text-gray-600 hover:text-gray-900"}`}>
          <Icon className="h-4 w-4 shrink-0" /> {label}
        </button>
      ))}
    </div>
    <ol className="space-y-5">
      <Step no="১" title="এই ঠিকানাটি কপি করুন">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <code className="min-w-0 flex-1 select-all break-all rounded-lg bg-gray-100 px-3 py-2 text-xs text-gray-800">{address}</code>
          <button type="button" onClick={() => { track("claude.copy_address"); copyText(address, "ঠিকানা কপি হয়েছে"); }}
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-gray-300 px-4 text-sm font-semibold text-gray-800 hover:bg-gray-50">
            <Copy className="h-4 w-4" /> কপি করুন
          </button>
        </div>
      </Step>
      {device === "phone" ? <PhoneSteps Step={Step} /> : (
      <>
      <Step no="২" title="Claude-এ ঠিকানাটি যোগ করুন">
        <p><b>Add</b> → <b>Add custom connector</b> চাপুন, ঠিকানাটি পেস্ট করে <b>Continue</b> দিন। নাম চাইলে <b>ResellerBrain</b> লিখুন। বাকি সব যেমন আছে রেখে <b>Add</b> চাপুন।</p>
        <a href={CONNECTORS_URL} target="_blank" rel="noopener noreferrer" onClick={() => track("claude.open", { value: "setup" })}
          className="mt-2 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-indigo-700 px-5 text-sm font-bold text-white hover:bg-indigo-800">
          <ExternalLink className="h-4 w-4" /> Claude খুলুন
        </a>
      </Step>
      <Step no="৩" title="লগইন করে অনুমতি দিন">
        <p><b>Connect</b> চাপলে ResellerBrain-এর লগইন পেজ আসবে। আপনার মোবাইল নম্বর ও পাসওয়ার্ড দিন। শেষ হলে এই পেজে ফিরে আসুন, এখানে &quot;যুক্ত আছে&quot; দেখাবে।</p>
      </Step>
      </>
      )}
    </ol>
    </>
  );
}

function Questions({ connected }) {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <h2 className="text-base font-bold text-gray-900">{connected ? "একটি প্রশ্ন বেছে নিন" : "যুক্ত করার পর যা জিজ্ঞেস করতে পারবেন"}</h2>
      {connected && <p className="mt-0.5 text-sm text-gray-600">প্রশ্নে চাপলে সেটি কপি হবে এবং Claude খুলবে। চ্যাটে লেখা না এলে পেস্ট করুন।</p>}
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {QUESTIONS.map(({ icon: Icon, text }) => {
          const inside = <><Icon className="mt-0.5 h-5 w-5 shrink-0 text-indigo-700" /><span>{text}</span></>;
          return (
            <li key={text}>
              {connected ? (
                // Claude may or may not put ?q= in the box, so the question is always copied too.
                <a href={`https://claude.ai/new?q=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer"
                  onClick={() => { track("claude.ask", { value: text }); copyText(text, "প্রশ্ন কপি হয়েছে"); }}
                  className="flex h-full gap-3 rounded-xl border border-gray-200 p-3 text-sm font-medium text-gray-900 hover:border-indigo-400 hover:bg-indigo-50">
                  {inside}
                </a>
              ) : (
                <div className="flex h-full gap-3 rounded-xl bg-gray-50 p-3 text-sm text-gray-700">{inside}</div>
              )}
            </li>
          );
        })}
      </ul>
      {connected && <p className="mt-3 text-xs text-gray-600">Claude আপনার তথ্য না দেখালে চ্যাটের <b>+</b> বাটন → <b>Connectors</b> থেকে ResellerBrain চালু করুন।</p>}
    </section>
  );
}

export default function ClaudeAi() {
  const { data, isLoading, isError, refetch } = useGetClaudeConnectionQuery(undefined, { refetchOnMountOrArgChange: true, refetchOnFocus: true });
  const [disconnect, { isLoading: closing }] = useDisconnectClaudeMutation();
  const info = data?.data;
  const connected = Boolean(info?.connected);

  const onDisconnect = async () => {
    if (!window.confirm("Claude-এর সংযোগ বন্ধ করবেন? এরপর Claude আপনার অর্ডার বা ওয়ালেট দেখতে পারবে না। পরে আবার যুক্ত করা যাবে।")) return;
    try {
      await disconnect().unwrap();
      track("claude.disconnect");
      toast.success("সংযোগ বন্ধ হয়েছে");
    } catch {
      toast.error("সংযোগ বন্ধ করা যায়নি। আবার চেষ্টা করুন।");
    }
  };

  return (
    <div className="mx-auto w-full max-w-3xl space-y-5 p-4 sm:p-6">
      <header>
        <h1 className="flex items-center gap-2 text-xl font-bold text-gray-900"><Bot className="h-6 w-6 text-indigo-700" /> Claude AI</h1>
        <p className="mt-1 text-sm text-gray-600">আপনার নিজের Claude অ্যাকাউন্ট ResellerBrain-এর সাথে যুক্ত করুন। তারপর পণ্য, অর্ডার, লাভ, ওয়ালেট ও নিজের ওয়েবসাইট কানেক্ট করা নিয়ে চ্যাটেই প্রশ্ন করুন।</p>
      </header>

      {isLoading ? (
        <div className="flex items-center gap-2 py-10 text-sm text-gray-600"><Loader2 className="h-4 w-4 animate-spin" /> লোড হচ্ছে…</div>
      ) : !info ? (
        isError && (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            <span>Claude সংযোগের তথ্য আনা যায়নি।</span>
            <button type="button" onClick={refetch} className="min-h-11 rounded-xl border border-amber-300 px-4 font-semibold">আবার চেষ্টা করুন</button>
          </div>
        )
      ) : !info.can_connect ? (
        <div className="flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> শুধু চালু থাকা ড্রপশিপার অ্যাকাউন্ট Claude-এর সাথে যুক্ত করা যায়।
        </div>
      ) : (
        <>
          {connected ? (
            <section className="flex flex-col gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-2 text-emerald-900">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
                <div>
                  <p className="font-bold">Claude যুক্ত আছে</p>
                  <p className="text-sm">{info.last_used_at ? `শেষ ব্যবহার: ${when(info.last_used_at)}` : `যুক্ত হয়েছে: ${when(info.connected_at)}`}</p>
                </div>
              </div>
              <button type="button" onClick={onDisconnect} disabled={closing}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-rose-200 bg-white px-4 text-sm font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-60">
                {closing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Unplug className="h-4 w-4" />} সংযোগ বন্ধ করুন
              </button>
            </section>
          ) : (
            <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <h2 className="mb-4 text-base font-bold text-gray-900">যেভাবে যুক্ত করবেন</h2>
              <SetupSteps address={info.address} />
            </section>
          )}

          <Questions connected={connected} />

          {connected && (
            <details className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <summary className="cursor-pointer text-sm font-semibold text-gray-900">আরেকটি Claude অ্যাকাউন্ট যুক্ত করার নিয়ম</summary>
              <div className="mt-4"><SetupSteps address={info.address} /></div>
            </details>
          )}

          <section className="rounded-2xl border border-gray-200 bg-gray-50 p-5 text-sm text-gray-700">
            <h2 className="flex items-center gap-2 font-bold text-gray-900"><ShieldCheck className="h-4 w-4" /> জেনে রাখুন</h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              <li>আপনার নিজের Claude অ্যাকাউন্ট লাগবে। ফ্রি অ্যাকাউন্টেও চলে, তবে ব্যবহারের সীমা আছে এবং একটির বেশি custom connector যোগ করা যায় না।</li>
              <li>ছবিগুলো Android অ্যাপের। আপনার ফোনে বা অ্যাপের নতুন ভার্সনে দেখতে একটু আলাদা হতে পারে।</li>
              <li>Claude শুধু দেখতে পারে। অর্ডার দিতে, টাকা তুলতে বা কিছু বদলাতে পারে না।</li>
              <li>আপনার অর্ডারের কাস্টমারের নাম ও জেলা Claude দেখতে পায়, ফোন নম্বর ও ঠিকানা নয়।</li>
              <li>পাসওয়ার্ড বদলালে সংযোগ বন্ধ হয়ে যাবে, আবার যুক্ত করতে হবে।</li>
            </ul>
            <p className="mt-3 flex gap-2 font-semibold text-gray-900"><Lock className="mt-0.5 h-4 w-4 shrink-0" /> পাসওয়ার্ড শুধু ResellerBrain-এর লগইন পেজে দিন, Claude-এর চ্যাটে কখনো নয়।</p>
          </section>
        </>
      )}
    </div>
  );
}
