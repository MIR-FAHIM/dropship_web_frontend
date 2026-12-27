/* eslint-disable react-refresh/only-export-components */
import PropTypes from "prop-types";
import { BadgeCheck, Star } from "lucide-react";
import { imgBaseUrl } from "../../../config";

/** Freelance marketplace: shared labels and small pieces (dropshipper, partner and admin panels). */

export const SKILLS = {
  ad_marketer: ["📢", "Ad Marketer", "অ্যাড মার্কেটার"],
  graphic_designer: ["🎨", "Graphic Designer", "গ্রাফিক ডিজাইনার"],
  video_editor: ["🎬", "Video Editor", "ভিডিও এডিটর"],
  page_manager: ["💬", "Page Manager", "পেজ ম্যানেজার"],
  content_writer: ["✍️", "Content Writer", "কনটেন্ট রাইটার"],
};

export const HIRE_STATUS = {
  requested: ["New request", "উত্তরের অপেক্ষায়", "bg-amber-100 text-amber-800"],
  contacted: ["Contacted", "ResellerBrain কাজ করছে", "bg-indigo-100 text-indigo-800"],
  accepted: ["Accepted, waiting to start", "গ্রহণ করেছেন, শুরুর অপেক্ষায়", "bg-indigo-100 text-indigo-800"], // only the expert reads this one
  active: ["In progress", "কাজ চলছে", "bg-sky-100 text-sky-800"],
  completed: ["Completed", "সম্পন্ন", "bg-emerald-100 text-emerald-800"],
  declined: ["Declined", "প্রত্যাখ্যাত", "bg-rose-100 text-rose-800"],
  cancelled: ["Cancelled", "বাতিল", "bg-gray-200 text-gray-700"],
};

/** t("English", "বাংলা") for a fixed language. */
export const makeT = (lang) => (en, bn) => (lang === "bn" && bn ? bn : en);

export const skillLabel = (key, lang = "en") => {
  const s = SKILLS[key];
  return s ? `${s[0]} ${lang === "bn" ? s[2] : s[1]}` : key;
};

export const imageUrl = (p) => (!p ? "" : /^https?:\/\//i.test(p) ? p : `${imgBaseUrl}/${p}`);

export const fmtDateTime = (iso) => (iso ? new Date(iso).toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }) : "—");

export const money = (n) => `৳${Number(n || 0).toLocaleString("en-BD")}`;

export function StatusPill({ status, lang = "en" }) {
  const [en, bn, cls] = HIRE_STATUS[status] || HIRE_STATUS.requested;
  return <span className={`rounded px-2 py-0.5 text-[11px] font-bold ${cls}`}>{lang === "bn" ? bn : en}</span>;
}
StatusPill.propTypes = { status: PropTypes.string, lang: PropTypes.string };

export function Stars({ value, count, size = 14 }) {
  if (value == null) return <span className="text-[11px] text-gray-500">New</span>;
  return (
    <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-gray-800">
      <Star className="fill-amber-400 text-amber-400" style={{ width: size, height: size }} aria-hidden="true" />
      {Number(value).toFixed(1)}{count != null && <span className="font-normal text-gray-500">({count})</span>}
    </span>
  );
}
Stars.propTypes = { value: PropTypes.number, count: PropTypes.number, size: PropTypes.number };

export function Verified({ label = "Verified" }) {
  return (
    <span className="inline-flex items-center gap-0.5 rounded-full bg-teal-50 px-1.5 py-0.5 text-[10px] font-bold text-teal-700 ring-1 ring-teal-200">
      <BadgeCheck className="h-3 w-3" aria-hidden="true" /> {label}
    </span>
  );
}
Verified.propTypes = { label: PropTypes.string };

export function Avatar({ src, name, size = "h-12 w-12" }) {
  const initials = (name || "RB").trim().split(/\s+/).slice(0, 2).map((p) => p[0]).join("").toUpperCase();
  return src
    ? <img src={imageUrl(src)} alt="" className={`${size} shrink-0 rounded-full border border-gray-200 object-cover`} />
    : <span className={`${size} grid shrink-0 place-items-center rounded-full bg-teal-600 text-sm font-bold text-white`}>{initials}</span>;
}
Avatar.propTypes = { src: PropTypes.string, name: PropTypes.string, size: PropTypes.string };
