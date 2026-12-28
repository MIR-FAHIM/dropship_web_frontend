import { useState } from "react";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import { Check, HandHelping, Images, Megaphone, Rocket, ShoppingBag, X } from "lucide-react";

/**
 * One campaign product as a path of four steps: agree → take photos and caption → switch the ad on → bring orders.
 * Only the next step has a big button. Agreeing and "ad is on" are saved by the API; that the photos were opened is
 * remembered in this browser only, because it just moves the highlight.
 */
const STEPS = [
  { icon: Rocket, label: "রাজি হোন" },
  { icon: Images, label: "ছবি নিন" },
  { icon: Megaphone, label: "অ্যাড চালু" },
  { icon: ShoppingBag, label: "অর্ডার আনুন" },
];
const HINT = [
  "এই প্রোডাক্ট দিয়ে অ্যাড চালাতে চাইলে শুরু করুন।",
  "প্রোডাক্ট পেজ থেকে ছবি, ভিডিও ও ক্যাপশন নিন।",
  "Facebook-এ অ্যাড চালু করার পর এখানে জানান।",
  "আপনার অ্যাড চলছে। কাস্টমার পেলে প্রোডাক্ট পেজ থেকে অর্ডার করুন।",
];
const bn = (n) => Number(n).toLocaleString("bn-BD");
const main = "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-green-700 px-5 text-base font-bold text-white hover:bg-green-800 disabled:opacity-60 sm:w-auto";
const small = "inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold disabled:opacity-60";

const contentKey = (id) => `campaign_content_${id}`;
const wasOpened = (id) => { try { return localStorage.getItem(contentKey(id)) === "1"; } catch { return false; } };

export default function CampaignJourney({ item, to, onOpen, onAnswer, busy }) {
  const [opened, setOpened] = useState(() => wasOpened(item.id));
  const running = item.status === "running";
  const agreed = item.status === "agreed";
  const now = running ? 3 : agreed ? (opened ? 2 : 1) : 0;

  const openContent = () => {
    try { localStorage.setItem(contentKey(item.id), "1"); } catch { /* private mode: only the highlight is lost */ }
    setOpened(true);
    onOpen();
  };
  const adIsOn = () => onAnswer(item, "running");

  return (
    <div className="mt-4 rounded-xl bg-gray-50 p-3 sm:p-4">
      <ol className="isolate grid grid-cols-4" aria-label="ক্যাম্পেইনের ধাপ">
        {STEPS.map(({ icon: Icon, label }, i) => {
          const done = i < now;
          const current = i === now;
          return (
            <li key={label} aria-current={current ? "step" : undefined} className="relative flex flex-col items-center text-center">
              {i > 0 && <span aria-hidden="true" className={`absolute right-1/2 top-5 h-1 w-full -translate-y-1/2 ${i <= now ? "bg-green-600" : "bg-gray-300"}`} />}
              <span className={`relative z-10 grid h-10 w-10 place-items-center rounded-full border-2 ${
                done ? "border-green-600 bg-green-600 text-white" : current ? "border-green-700 bg-white text-green-700 ring-4 ring-green-200" : "border-gray-300 bg-white text-gray-500"
              }`}>
                {done ? <Check className="h-5 w-5" aria-hidden="true" /> : <Icon className="h-5 w-5" aria-hidden="true" />}
              </span>
              <span className={`mt-2 text-xs sm:text-sm ${current ? "font-bold text-green-800" : done ? "font-semibold text-gray-900" : "text-gray-600"}`}>{label}</span>
              {done && <span className="sr-only">সম্পন্ন</span>}
            </li>
          );
        })}
      </ol>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-gray-800"><b className="text-green-800">ধাপ {bn(now + 1)}:</b> {HINT[now]}</p>
        <div className="shrink-0">
          {now === 0 && <button type="button" disabled={busy} onClick={() => onAnswer(item, "run")} className={main}><Rocket className="h-5 w-5" aria-hidden="true" /> আমি অ্যাড চালাব</button>}
          {now === 1 && <Link to={to} onClick={openContent} className={main}><Images className="h-5 w-5" aria-hidden="true" /> ছবি ও ক্যাপশন নিন</Link>}
          {now === 2 && <button type="button" disabled={busy} onClick={adIsOn} className={main}><Megaphone className="h-5 w-5" aria-hidden="true" /> অ্যাড চালু করেছি</button>}
          {now === 3 && <Link to={to} onClick={onOpen} className={main}><ShoppingBag className="h-5 w-5" aria-hidden="true" /> অর্ডার করুন</Link>}
        </div>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-x-5 border-t border-gray-200 pt-1">
        {now === 1 && <button type="button" disabled={busy} onClick={adIsOn} className={`${small} text-green-800 hover:underline`}><Megaphone className="h-4 w-4" aria-hidden="true" /> অ্যাড চালু করেছি</button>}
        {now > 1 && <Link to={to} onClick={openContent} className={`${small} text-green-800 hover:underline`}><Images className="h-4 w-4" aria-hidden="true" /> ছবি ও ক্যাপশন নিন</Link>}
        {item.answer !== "help" && <button type="button" disabled={busy} onClick={() => onAnswer(item, "help")} className={`${small} text-blue-700 hover:underline`}><HandHelping className="h-4 w-4" aria-hidden="true" /> সাহায্য লাগবে</button>}
        <button type="button" disabled={busy} onClick={() => onAnswer(item, "no")} className={`${small} text-gray-600 hover:underline`}><X className="h-4 w-4" aria-hidden="true" /> {running ? "অ্যাড বন্ধ করেছি" : "আগ্রহী না"}</button>
      </div>
    </div>
  );
}
CampaignJourney.propTypes = {
  item: PropTypes.object.isRequired, to: PropTypes.string.isRequired, onOpen: PropTypes.func.isRequired,
  onAnswer: PropTypes.func.isRequired, busy: PropTypes.bool,
};
