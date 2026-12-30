import { Check, HeartHandshake } from "lucide-react";
import { Link } from "react-router-dom";
import { TAKE_CARE_POINTS } from "./takeCarePoints";
import { TAKE_CARE_LANDING_PATH } from "../../utils/takeCareLink";

const TEXT = {
  login: {
    title: "Take Care ফর্ম পূরণ করতে লগইন করুন",
    note: "মাত্র ২ মিনিট। লগইন করলেই ফর্মটি খুলে যাবে।",
  },
  register: {
    title: "Take Care পেতে আগে অ্যাকাউন্ট খুলুন",
    note: "অ্যাকাউন্ট সক্রিয় হওয়ার পর লগইন করলেই Take Care ফর্মটি খুলে যাবে।",
  },
  reset: {
    title: "নতুন পাসওয়ার্ড দিয়ে Take Care-এ ফিরে যান",
    note: "পাসওয়ার্ড বদলে লগইন করলেই ফর্মটি খুলে যাবে।",
  },
};

/** Shown on login / register / forgot password to people who came for the Take Care form. */
const TakeCareWelcome = ({ variant = "login", className = "" }) => {
  const { title, note } = TEXT[variant];

  return (
    <section lang="bn" aria-label="Take Care" className={`rounded-2xl bg-gradient-to-r from-pink-600 to-rose-600 p-4 text-white shadow sm:p-5 ${className}`}>
      <p className="flex items-start gap-2 text-base font-bold leading-snug">
        <HeartHandshake aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" /> {title}
      </p>
      <p className="mt-1 text-sm leading-relaxed">{note}</p>
      {variant === "login" && (
        <>
          <ul className="mt-3 space-y-1 text-[13px]">
            {TAKE_CARE_POINTS.map((p) => (
              <li key={p.key} className="flex items-start gap-1.5">
                <Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" /> {p.short}
              </li>
            ))}
          </ul>
          <p className="mt-3 border-t border-white/30 pt-2.5 text-[13px]">
            অ্যাকাউন্ট নেই?{" "}
            <Link to="/register" className="font-bold underline underline-offset-2">
              আগে রেজিস্টার করুন
            </Link>{" "}
            ·{" "}
            <Link to={TAKE_CARE_LANDING_PATH} className="font-bold underline underline-offset-2">
              বিস্তারিত জানুন
            </Link>
          </p>
        </>
      )}
    </section>
  );
};

export default TakeCareWelcome;
