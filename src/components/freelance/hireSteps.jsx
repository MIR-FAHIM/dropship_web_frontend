/* eslint-disable react/prop-types, react-refresh/only-export-components */
import { Check, Clock3, Hand, Lightbulb } from "lucide-react";
import { taka } from "./adExpert";
import { makeT } from "./freelanceData";

/**
 * "What happens now?" for a hire request: the step bar, whose turn it is, what to do and a tip.
 * The API decides the step (App\Service\HireProgress, hire.next); the words for each key are here:
 * the dropshipper in Bangla, the admin in English, the marketer in both.
 */
const STEPS = {
  request: ["Request", "রিকোয়েস্ট"], expert: ["Expert", "এক্সপার্ট"], money: ["Money", "টাকা"], work: ["Work", "কাজ"], finish: ["Finish", "শেষ"],
};

const isAd = (h) => h.next.steps.includes("money");
const name = (p) => p?.business_name || p?.name || "the expert";

const DROPSHIPPER = {
  assign: (h) => ({ title: "ResellerBrain আপনার জন্য এক্সপার্ট ঠিক করছে", text: `আমরা রিকোয়েস্টটি দেখে আপনার সাথে কথা বলব${h.preferred_time ? ` (${h.preferred_time})` : ""}, তারপর এক্সপার্টকে কাজ দেব। এখন আপনাকে কিছু করতে হবে না।`,
    tip: "ফোন খোলা রাখুন। কিছু বদলাতে চাইলে নিচে মেসেজ লিখুন।" }),
  price: (h) => ({ title: "কাজের দাম দেখে হ্যাঁ বা না বলুন", text: h.price_offer?.same_expert ? "আপনার কাজের বাজেট ও ডলার রেট নিচে দেওয়া আছে। ঠিক থাকলে সম্মতি দিন, তারপর এক্সপার্ট কাজটি পাবেন। এখন কোনো টাকা কাটা হবে না।" : "আপনি যাকে চেয়েছিলেন, তাঁর বদলে ResellerBrain আরেকজনকে ঠিক করেছে। তাঁর দাম আলাদা, তাই আপনার সম্মতি দরকার। এখন কোনো টাকা কাটা হবে না।",
    tip: h.price_offer?.same_expert ? "কিছু ভুল থাকলে নিচে মেসেজ লিখুন, আমরা ঠিক করে দেব।" : "‘না’ বললে সমস্যা নেই, আমরা অন্য কাউকে খুঁজব।" }),
  answer: (h) => ({ title: "এক্সপার্টের উত্তরের অপেক্ষা", text: `কাজটি এক্সপার্টকে পাঠানো হয়েছে। তিনি রাজি হলে ${isAd(h) ? "আপনি মোট খরচ দেখে সম্মতি দেবেন" : "কাজ শুরু হবে"}।`,
    tip: isAd(h) && h.estimate ? `ওয়ালেটে আনুমানিক ${taka(h.estimate.total, "bn")} রাখুন, তাহলে কাজ দ্রুত শুরু হবে।` : null }),
  agree_total: (h) => ({ title: h.money?.status === "locked" ? "মোট খরচ বদলেছে, আবার সম্মতি দিন" : "আপনার এক্সপার্ট প্রস্তুত! মোট খরচ দেখে সম্মতি দিন", text: "রাজি হলে টাকাটা আপনার ওয়ালেটে লক থাকবে, এখনই কাটা হবে না। এরপর কাজ শুরু হবে।" }),
  start: (h) => ({ title: "সব ঠিক আছে, কাজ শুরু হতে যাচ্ছে", text: `এক্সপার্ট রাজি হয়েছেন${isAd(h) ? " এবং টাকা লক আছে" : ""}। কাজ শুরু হলে আপনি নোটিফিকেশন পাবেন।`,
    tip: isAd(h) ? "পেজের পাসওয়ার্ড কাউকে দেবেন না। অ্যাক্সেস লাগলে ResellerBrain আপনাকে নিয়ম জানাবে।" : "কাজের জন্য ছবি বা ফাইল লাগলে তার লিংক নিচে মেসেজে দিন।" }),
  work: (h) => ({ title: "কাজ চলছে", text: isAd(h) ? "এক্সপার্ট অ্যাড চালাচ্ছেন। যাচাই করা খরচ নিচে দেখা যাবে।" : "আপনার কাজ চলছে। আপডেট নিচে মেসেজে আসবে।",
    tip: isAd(h) ? "ইনবক্স ও ফোনে দ্রুত উত্তর দিন, না হলে অর্ডার হারাবেন। স্টক শেষ হলে সাথে সাথে নিচে জানান।" : "কিছু বদলাতে চাইলে নিচে মেসেজ লিখুন।" }),
  quiet: () => ({ title: "কয়েক দিন কোনো আপডেট আসেনি", text: "কাজের খবর জানতে নিচে ResellerBrain-কে মেসেজ লিখুন।" }),
  finish: (h) => ({ title: "কাজ শেষের পথে, ResellerBrain যাচাই করছে", text: isAd(h) ? "অ্যাডের খরচ মিলিয়ে কাজটি বন্ধ করা হবে। আপনি যে মোট খরচে রাজি হয়েছিলেন, তার বেশি কাটা হবে না।" : "সব ঠিক থাকলে কাজটি সম্পন্ন করা হবে।", tip: "কিছু বাকি থাকলে এখনই নিচে লিখুন।" }),
  stop: () => ({ title: "কাজ বন্ধ করা হচ্ছে", text: "ResellerBrain অ্যাডের শেষ খরচ যাচাই করছে। শুধু অ্যাডে যা খরচ হয়েছে সেটাই কাটা হবে, সার্ভিস চার্জ কাটা হবে না।" }),
  rate: () => ({ title: "কাজ শেষ! এক্সপার্টের কাজ কেমন ছিল?", text: "আপনার রেটিং দেখে অন্য ড্রপশিপাররা ভালো এক্সপার্ট বেছে নিতে পারে।" }),
  done: () => ({ title: "কাজ সম্পন্ন হয়েছে", text: "রেটিং দেওয়ার জন্য ধন্যবাদ। আবার কাজ করাতে চাইলে নতুন রিকোয়েস্ট পাঠান।" }),
  declined: (h) => ({ title: "এই কাজটি করা যায়নি", text: `${h.decline_reason ? `কারণ: ${h.decline_reason}। ` : ""}অন্য এক্সপার্টকে রিকোয়েস্ট পাঠাতে পারেন।` }),
  cancelled: () => ({ title: "রিকোয়েস্টটি বাতিল হয়েছে", text: "চাইলে যেকোনো সময় নতুন রিকোয়েস্ট পাঠাতে পারেন।" }),
};

const ADMIN = {
  assign: (h) => ({ title: "Talk with the dropshipper, then give the job to an expert", text: `The dropshipper asked for ${h.asked_expert || name(h.freelancer)}, but you may choose anyone who fits.${h.preferred_time ? ` Good time to talk: ${h.preferred_time}.` : ""}`,
    tip: isAd(h) ? "On the call, check the product's stock, the page link and the budget. If something changed, press \"Edit the request\" first." : h.skill === "ad_marketer" ? "Ask for the daily budget, the days and the page link, and agree on the dollar rate. Add them here, so the money can be locked before the work." : "Ask what exactly is needed and by when, and agree on the price: this kind of job has no money lock." }),
  expert_declined: (h) => ({ title: `${name(h.freelancer)} said no. Choose another expert`, text: h.assign_note ? `Reason: ${h.assign_note}` : "", tip: "The dropshipper is not told about this. If the next expert has another price, the dropshipper is asked first." }),
  price_refused: () => ({ title: "The dropshipper refused the price", text: "Choose another expert, or talk with the dropshipper and edit the budget or the rate." }),
  price: (h) => ({ title: `Waiting for the dropshipper to agree to the price of ${h.offer?.expert || "the other expert"}`, text: h.offer?.estimate ? `About ${taka(h.offer.estimate.total, "en")} in total.` : "", tip: "No answer after a day? Call them or write on WhatsApp." }),
  answer: (h) => ({ title: `Waiting for ${name(h.freelancer)} to accept the job`, text: "You get a notification with the answer.", tip: "Send the job on WhatsApp too, the text is ready. If there is no answer, change the expert." }),
  agree_total: (h) => ({ title: `Waiting for the dropshipper to agree to ${h.money?.need ? taka(h.money.need.total, "en") : "the total"}`, text: h.money?.short_by > 0 ? `Their balance is ${taka(h.money.short_by, "en")} too low. They recharge, or pay you directly and you record it under Money.` : "The money is locked in their wallet when they agree. The work can start after that.",
    tip: "Tell them on WhatsApp where to press: My Hires, then the green button." }),
  start: (h) => ({ title: "Everything is ready. Start the work", text: `${name(h.freelancer)} accepted the job${h.money?.status === "locked" ? ` and ${taka(h.money.locked_ads + h.money.locked_fee, "en")} is locked` : ""}.`, tip: "The dropshipper and the expert both get a notification that the work has started." }),
  check_spend: (h) => { const n = h.money?.spends?.filter((s) => s.status === "pending").length; return { title: n ? `Check ${n} ad spend ${n > 1 ? "entries" : "entry"}` : "Check the ad spend", text: "Only approved spend is deducted from the dropshipper and paid to the marketer.",
    tip: "Open the screenshot and compare the amount, the date and the ad account. If it does not match, reject it and write why." }; },
  work: (h) => ({ title: "The work is running", text: "Nothing to do now. You get a notification when the expert writes, adds ad spend or finishes.", tip: `Pass the expert's updates on to the dropshipper: one press under "With the expert".${isAd(h) ? "" : " Complete the job when both sides are happy."}` }),
  quiet: (h) => ({ title: "No update for 3 days. Ask the expert", text: `${name(h.freelancer)} has not written anything. The dropshipper is waiting for news.` }),
  finish: (h) => ({ title: `${name(h.freelancer)} says the work is finished`, text: h.money?.status === "locked" ? `If you complete it, ${taka(h.money.spent + h.money.locked_fee, "en")} is deducted from the dropshipper and ${taka(h.money.locked_ads - h.money.spent, "en")} is unlocked.` : "Check the result, then complete the job.",
    tip: "Ask the dropshipper first if they are happy with the work. A completed job can not be opened again when money was locked." }),
  budget_used: () => ({ title: "The ad budget is used up", text: "Ask the expert for the final result, then complete the job.", tip: "To go on with the ads, the dropshipper sends a new request." }),
  stop: (h) => ({ title: "The dropshipper wants to stop this job", text: `${h.money?.stop_reason ? `Reason: ${h.money.stop_reason}. ` : ""}${h.money?.spends?.some((s) => s.status === "pending") ? "First check the waiting ad spend below, then stop the job." : "Check that the last ad spend is here, then stop the job."}`, tip: "Only the approved ad cost is deducted. The whole service charge is unlocked." }),
  pay: (h) => ({ title: `ResellerBrain will give ${taka(h.next.amount, "en")} to the marketer`, text: "Send the money yourself, then record it below.", tip: "A recorded payment shows to the marketer and in the cashflow report." }),
  collect: (h) => ({ title: `The marketer will give back ${taka(h.next.amount, "en")}`, text: "They received more than the approved work. Record it below when the money arrives." }),
  done: (h) => ({ title: "Finished. Nothing left to do", text: h.rating ? `The dropshipper gave ${h.rating}/5.` : "The dropshipper can still rate the work." }),
  declined: (h) => ({ title: "Declined", text: h.decline_reason ? `Reason: ${h.decline_reason}` : "" }),
  cancelled: () => ({ title: "Cancelled", text: "" }),
};

/** [English, Bangla] */
const EXPERT = {
  answer: (h) => ({ title: ["New job. Will you take it?", "নতুন কাজ। আপনি কি নেবেন?"], text: h.estimate
    ? [`For the whole job you get about ${taka(h.estimate.total, "en")}: ${taka(h.estimate.ad_cost, "en")} for the ads and ${taka(h.estimate.fee, "en")} service charge.`, `পুরো কাজে আপনি পাবেন আনুমানিক ${taka(h.estimate.total, "bn")}: অ্যাডের খরচ ${taka(h.estimate.ad_cost, "bn")} ও সার্ভিস চার্জ ${taka(h.estimate.fee, "bn")}।`]
    : ["Read the details below, then answer.", "নিচের বিস্তারিত পড়ে উত্তর দিন।"],
  tip: ["Answer today, or ResellerBrain may give the job to someone else. The page link shows after you accept.", "আজই উত্তর দিন, না হলে কাজটি অন্য কেউ পেতে পারে। গ্রহণ করলে পেজের লিংক দেখা যাবে।"] }),
  agree_total: () => ({ title: ["Wait: the dropshipper is agreeing to the budget", "অপেক্ষা করুন: ড্রপশিপার বাজেটে সম্মতি দিচ্ছেন"], text: ["Do not run ads yet. Money you spend before the budget is locked is not counted.", "এখনই অ্যাড চালাবেন না। বাজেট লক হওয়ার আগে খরচ করলে সেই টাকা হিসাবে ধরা হবে না।"],
    tip: ["Use this time: prepare the ad text, the video and the audience.", "এই সময়ে অ্যাডের লেখা, ভিডিও ও অডিয়েন্স ঠিক করে রাখুন।"] }),
  start: () => ({ title: ["Wait for the start", "শুরুর জন্য অপেক্ষা করুন"], text: ["ResellerBrain will start the job soon, and you get a notification.", "ResellerBrain শিগগির কাজ শুরু করবে, আপনি নোটিফিকেশন পাবেন।"], tip: ["If you need something from the dropshipper, write it to ResellerBrain below.", "ড্রপশিপারের কাছে কিছু লাগলে নিচে ResellerBrain-কে লিখুন।"] }),
  work: (h) => ({ title: ["Do the work and send updates", "কাজ করুন ও আপডেট দিন"], text: isAd(h)
    ? ["1. Run the ads.\n2. Add each ad spend with a screenshot.\n3. Send a short update at least every 3 days.\n4. At the end press \"Work is done\".", "১. অ্যাড চালান।\n২. প্রতিটি খরচ স্ক্রিনশটসহ যোগ করুন।\n৩. অন্তত প্রতি ৩ দিনে ছোট আপডেট দিন।\n৪. শেষে \"কাজ শেষ\" চাপুন।"]
    : ["Send a short update at least every 3 days. When you finish, press \"Work is done\".", "অন্তত প্রতি ৩ দিনে ছোট আপডেট দিন। শেষ হলে \"কাজ শেষ\" চাপুন।"],
  tip: isAd(h) ? ["Add the spend on the same day. ResellerBrain pays only spend it could check.", "যেদিন খরচ, সেদিনই যোগ করুন। যাচাই করা খরচের টাকাই ResellerBrain দেয়।"] : ["Put your files in a Drive folder and send the link below.", "ফাইল ড্রাইভ ফোল্ডারে রেখে নিচে লিংক দিন।"] }),
  quiet: () => ({ title: ["Send an update today", "আজই একটি আপডেট দিন"], text: ["There has been no update for 3 days. Write the result so far and what you do next.", "৩ দিন কোনো আপডেট নেই। এ পর্যন্ত কী ফলাফল আর এরপর কী করবেন, লিখুন।"] }),
  budget_used: () => ({ title: ["The ad budget is used up", "অ্যাডের বাজেট শেষ"], text: ["Stop the ads, write the final result below and press \"Work is done\".", "অ্যাড বন্ধ করুন, নিচে শেষ ফলাফল লিখুন এবং \"কাজ শেষ\" চাপুন।"] }),
  finish: () => ({ title: ["ResellerBrain is checking your work", "ResellerBrain আপনার কাজ যাচাই করছে"], text: ["After the check the job is completed and you get your payment.", "যাচাই শেষে কাজটি সম্পন্ন হবে এবং আপনি পেমেন্ট পাবেন।"] }),
  stop: () => ({ title: ["Stop the ads now", "এখনই অ্যাড বন্ধ করুন"], text: ["The dropshipper wants to stop. Add your last ad spend today. ResellerBrain pays the ad cost it approves.", "ড্রপশিপার কাজ বন্ধ করতে চান। আজই শেষ অ্যাড খরচ যোগ করুন। যাচাই করা অ্যাড খরচ ResellerBrain দেবে।"] }),
  pay: (h) => ({ title: [`ResellerBrain will give you ${taka(h.next.amount, "en")}`, `ResellerBrain আপনাকে ${taka(h.next.amount, "bn")} দেবে`], text: ["The job is closed. The payment shows here when it is sent.", "কাজটি বন্ধ হয়েছে। টাকা পাঠানো হলে এখানে দেখা যাবে।"], tip: ["Check your payment account under Earnings.", "\"আয়\" পেজে আপনার পেমেন্ট অ্যাকাউন্ট ঠিক আছে কি না দেখে নিন।"] }),
  collect: (h) => ({ title: [`You will give back ${taka(h.next.amount, "en")}`, `আপনি ${taka(h.next.amount, "bn")} ফেরত দেবেন`], text: ["You received more than the approved work. ResellerBrain will tell you how to send it.", "অনুমোদিত কাজের চেয়ে বেশি টাকা পেয়েছেন। কীভাবে ফেরত দেবেন ResellerBrain জানাবে।"] }),
  done: (h) => ({ title: ["Job finished", "কাজ সম্পন্ন"], text: h.rating ? [`The dropshipper gave you ${h.rating}/5.`, `ড্রপশিপার আপনাকে ${h.rating}/5 রেটিং দিয়েছেন।`] : ["Good work brings new jobs.", "ভালো কাজ করলে নতুন কাজ আসে।"] }),
  declined: () => ({ title: ["This job will not go on", "এই কাজটি আর হচ্ছে না"], text: ["", ""] }),
  cancelled: () => ({ title: ["This job was cancelled", "কাজটি বাতিল হয়েছে"], text: ["", ""] }),
};

const TEXT = { dropshipper: DROPSHIPPER, admin: ADMIN, freelancer: EXPERT };
const WHO = { dropshipper: ["the dropshipper", "ড্রপশিপার"], expert: ["the expert", "এক্সপার্ট"], admin: ["ResellerBrain", "ResellerBrain"] };
const ME = { dropshipper: "dropshipper", freelancer: "expert", admin: "admin" };

/** {title, text, tip, mine} for this viewer, or null for an older job or a key this version does not know. */
export function nextText(hire, viewer, lang = "en") {
  const words = hire?.next && TEXT[viewer][hire.next.key]?.(hire);
  if (!words) return null;
  const say = (v) => (Array.isArray(v) ? v[lang === "bn" ? 1 : 0] : v) || "";
  return { title: say(words.title), text: say(words.text), tip: say(words.tip), mine: hire.next.who === ME[viewer] };
}

/** The marketer sees the product as the title: "Ad expert: <own first name>" would be the same on each of their ad jobs. */
export const jobTitle = (hire, viewer) => (viewer === "freelancer" && hire.mode === "admin" && (hire.product_name || hire.product?.name)) || hire.title;

export function Tip({ children, className = "" }) {
  if (!children) return null;
  return <p className={`flex items-start gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-normal text-gray-900 ${className}`}><Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" aria-hidden="true" /><span>{children}</span></p>;
}

/** One line for a list: whose turn it is and what happens now. */
export function NextLine({ hire, viewer, lang = "en" }) {
  const n = nextText(hire, viewer, lang);
  if (!n || !hire.next.who) return null;
  const t = makeT(lang);
  return (
    <p className={`flex items-start gap-1.5 text-xs font-semibold ${n.mine ? "text-teal-800" : "text-gray-600"}`}>
      {n.mine ? <Hand className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" /> : <Clock3 className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
      <span>{n.mine && <span className="mr-1 rounded bg-teal-600 px-1.5 py-0.5 text-[11px] font-bold text-white">{t("Your turn", "আপনার পালা")}</span>}{n.title}</span>
    </p>
  );
}

function StepBar({ next, lang }) {
  const at = next.key === "done" ? next.steps.length : next.steps.indexOf(next.step);
  return (
    <ol className="flex">
      {next.steps.map((s, i) => (
        <li key={s} aria-current={i === at ? "step" : undefined} className="relative flex-1 text-center">
          {i > 0 && <span aria-hidden="true" className={`absolute right-1/2 top-3 h-0.5 w-full ${i <= at ? "bg-teal-600" : "bg-gray-200"}`} />}
          <span className={`relative mx-auto grid h-6 w-6 place-items-center rounded-full text-[11px] font-bold ${i < at ? "bg-teal-600 text-white" : i === at ? "bg-white text-teal-700 ring-2 ring-teal-600" : "bg-gray-200 text-gray-600"}`}>
            {i < at ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : (i + 1).toLocaleString(lang === "bn" ? "bn-BD" : "en-US")}
          </span>
          <span className={`mt-1 block text-[11px] ${i === at ? "font-bold text-gray-900" : "text-gray-600"}`}>{STEPS[s][lang === "bn" ? 1 : 0]}</span>
        </li>
      ))}
    </ol>
  );
}

/** The box on top of a job. children: the buttons or the form for this step. */
export function NextStep({ hire, viewer, lang = "en", children }) {
  const n = nextText(hire, viewer, lang);
  if (!n) return null;
  const t = makeT(lang);
  const { who, step } = hire.next;
  return (
    <section aria-live="polite" className={`space-y-4 rounded-xl border-2 bg-white p-4 ${n.mine ? "border-teal-500" : "border-gray-200"}`}>
      {step && <StepBar next={hire.next} lang={lang} />}
      <div>
        {who && (n.mine
          ? <span className="inline-flex items-center gap-1 rounded bg-teal-600 px-2 py-0.5 text-[11px] font-bold text-white"><Hand className="h-3 w-3" aria-hidden="true" />{t("Your turn", "আপনার পালা")}</span>
          : <span className="inline-flex items-center gap-1 rounded bg-gray-100 px-2 py-0.5 text-[11px] font-bold text-gray-700"><Clock3 className="h-3 w-3" aria-hidden="true" />{t("Waiting for", "অপেক্ষা:")} {WHO[who][lang === "bn" ? 1 : 0]}</span>)}
        <h2 className="mt-1.5 text-base font-bold text-gray-900">{n.title}</h2>
        {n.text && <p className="mt-1 whitespace-pre-line text-sm text-gray-700">{n.text}</p>}
      </div>
      {children}
      <Tip>{n.tip}</Tip>
    </section>
  );
}
