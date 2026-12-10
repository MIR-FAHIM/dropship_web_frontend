// Shared words for the admin activity report (report page + dashboard section).
import { LogIn, ShoppingCart, PhoneCall, Wallet } from "lucide-react";

// ---------- dates (Asia/Dhaka) ----------
export const bdToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());
export const shiftDate = (ymd, period, dir) => {
  const d = new Date(`${ymd}T00:00:00Z`);
  if (period === "month") {
    d.setUTCDate(1);
    d.setUTCMonth(d.getUTCMonth() + dir);
  } else {
    d.setUTCDate(d.getUTCDate() + (period === "week" ? 7 : 1) * dir);
  }
  return d.toISOString().slice(0, 10);
};
/** First day of the day / week (Saturday) / month that contains ymd. */
export const periodStart = (ymd, period) => {
  if (period === "month") return `${ymd.slice(0, 7)}-01`;
  if (period === "day") return ymd;
  const d = new Date(`${ymd}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 1) % 7)); // Sat=6 -> 0 days back
  return d.toISOString().slice(0, 10);
};
export const fmtDate = (iso, lang, opts) =>
  iso ? new Date(iso).toLocaleDateString(lang === "bn" ? "bn-BD" : "en-GB", { timeZone: "Asia/Dhaka", ...opts }) : "";
export const fmtDateTime = (iso, lang) =>
  iso
    ? new Date(iso).toLocaleString(lang === "bn" ? "bn-BD" : "en-GB", { timeZone: "Asia/Dhaka", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })
    : "—";

// ---------- words ----------
export const PERIODS = [
  { key: "day", bn: "দিন", en: "Day" },
  { key: "week", bn: "সপ্তাহ", en: "Week" },
  { key: "month", bn: "মাস", en: "Month" },
];

export const TYPE_ORDER = ["dropshipper", "marketer", "vendor", "admin", "other"];
export const TYPE_LABEL = {
  bn: { dropshipper: "ড্রপশিপার", marketer: "মার্কেটার", vendor: "সাপ্লায়ার", admin: "টিম মেম্বার", other: "অন্যান্য ইউজার", guest: "লগইন ছাড়া" },
  en: {
    dropshipper: ["dropshipper", "dropshippers"],
    marketer: ["marketer", "marketers"],
    vendor: ["supplier", "suppliers"],
    admin: ["team member", "team members"],
    other: ["other user", "other users"],
    guest: "without login",
  },
};

export const SECTIONS = [
  { key: "access", icon: LogIn, bn: "লগইন ও অ্যাকাউন্ট", en: "Sign-in & accounts", tone: "bg-blue-50 text-blue-700" },
  { key: "orders", icon: ShoppingCart, bn: "প্রোডাক্ট, কার্ট ও অর্ডার", en: "Products, carts & orders", tone: "bg-emerald-50 text-emerald-700" },
  { key: "leads", icon: PhoneCall, bn: "লিড ও যোগাযোগ", en: "Leads & contact", tone: "bg-amber-50 text-amber-700" },
  { key: "money", icon: Wallet, bn: "টাকা ও KYC", en: "Money & KYC", tone: "bg-violet-50 text-violet-700" },
];

export const num = (n, lang) => Number(n || 0).toLocaleString(lang === "bn" ? "bn-BD" : "en-US");

export const joinList = (parts, lang) => {
  if (parts.length <= 1) return parts[0] || "";
  const last = parts[parts.length - 1];
  return `${parts.slice(0, -1).join(", ")} ${lang === "bn" ? "ও" : "and"} ${last}`;
};

/** "10 dropshippers, 5 marketers and 3 suppliers" from by_type (people), guests as attempts. */
export const whoText = (line, lang, by = "users") => {
  const parts = [];
  TYPE_ORDER.forEach((t) => {
    const n = line.by_type?.[t]?.[by] || 0;
    if (!n) return;
    if (lang === "bn") parts.push(by === "users" ? `${num(n, lang)} জন ${TYPE_LABEL.bn[t]}` : `${TYPE_LABEL.bn[t]} ${num(n, lang)}`);
    else parts.push(by === "users" ? `${num(n, lang)} ${TYPE_LABEL.en[t][n === 1 ? 0 : 1]}` : `${TYPE_LABEL.en[t][1]} ${num(n, lang)}`);
  });
  const guests = line.by_type?.guest?.events || 0;
  if (guests) {
    if (by === "users") parts.push(lang === "bn" ? `লগইন ছাড়া ${num(guests, lang)} জন ভিজিটর` : `${num(guests, lang)} ${guests === 1 ? "visitor" : "visitors"} without login`);
    else parts.push(lang === "bn" ? `লগইন ছাড়া ${num(guests, lang)} বার` : `${num(guests, lang)} times without login`);
  }
  if (!parts.length) return lang === "bn" ? "০ জন" : "0 users";
  return joinList(parts, lang);
};

/** One sentence per activity. */
export const TEMPLATES = {
  active_users: { bn: (c) => `${c.who} অ্যাপ/ওয়েবসাইট ব্যবহার করেছে`, en: (c) => `${c.who} used the app/website` },
  logins: { bn: (c) => `${c.who} নতুন করে লগইন করেছে`, en: (c) => `${c.who} signed in` },
  login_wrong_password: {
    bn: (c) => `${c.who} ভুল পাসওয়ার্ডের কারণে লগইন করতে পারেনি (মোট ${c.E} বার চেষ্টা)`,
    en: (c) => `${c.who} couldn't log in due to a wrong password (${c.E} ${c.pl("try", "tries")})`,
  },
  login_unknown_account: {
    bn: (c) => `অচেনা ফোন/ইমেইল দিয়ে ${c.E} বার লগইনের চেষ্টা হয়েছে`,
    en: (c) => `${c.E} login ${c.pl("try", "tries")} with a phone/email that has no account`,
  },
  login_blocked: {
    bn: (c) => `${c.who} অ্যাকাউন্ট নিষ্ক্রিয় বা অনুমোদন বাকি থাকায় লগইন করতে পারেনি`,
    en: (c) => `${c.who} couldn't log in because the account is inactive or waiting for approval`,
  },
  password_changed: { bn: (c) => `${c.who} নিজের পাসওয়ার্ড পরিবর্তন করেছে`, en: (c) => `${c.who} changed their password` },
  password_reset: { bn: (c) => `${c.who} পাসওয়ার্ড রিসেট করেছে (OTP / অ্যাডমিন)`, en: (c) => `${c.who} had their password reset (OTP / admin)` },
  registrations: { bn: (c) => `${c.who} রেজিস্ট্রেশন করেছে`, en: (c) => `${c.who} registered` },

  product_clicks: {
    bn: (c) => `সব ইউজার মিলে ${c.E} বার প্রোডাক্টে ক্লিক করেছে${c.E !== c.zero ? ` (${c.whoEvents})` : ""}`,
    en: (c) => `All users clicked on products ${c.E} ${c.pl("time", "times")}${c.E !== c.zero ? ` (${c.whoEvents})` : ""}`,
  },
  cart_adds: { bn: (c) => `${c.who} কার্টে ${c.E}টি পণ্য যোগ করেছে`, en: (c) => `${c.who} added ${c.E} ${c.pl("product", "products")} to cart` },
  orders_placed: { bn: (c) => `${c.who} ${c.E}টি অর্ডার করেছে`, en: (c) => `${c.who} placed ${c.E} ${c.pl("order", "orders")}` },
  order_failed: {
    bn: (c) => `${c.who} কোনো সমস্যার কারণে অর্ডার করতে পারেনি (${c.E} বার)`,
    en: (c) => `${c.who} couldn't place an order due to an error (${c.E} ${c.pl("time", "times")})`,
  },
  landing_pages_created: { bn: (c) => `${c.who} ${c.E}টি ল্যান্ডিং পেজ বানিয়েছে`, en: (c) => `${c.who} made ${c.E} landing ${c.pl("page", "pages")}` },
  landing_page_orders: {
    bn: (c) => `ল্যান্ডিং পেজ থেকে ${c.E}টি অর্ডার এসেছে (${c.U} জনের পেজে)`,
    en: (c) => `${c.E} ${c.pl("order", "orders")} came from landing pages (${c.U} sellers' pages)`,
  },

  dropshipper_leads: { bn: (c) => `${c.E}টি ড্রপশিপার লিড তৈরি হয়েছে`, en: (c) => `${c.E} dropshipper ${c.pl("lead", "leads")} created` },
  supplier_leads: { bn: (c) => `${c.E}টি সাপ্লায়ার লিড তৈরি হয়েছে`, en: (c) => `${c.E} supplier ${c.pl("lead", "leads")} created` },
  ecommerce_leads: { bn: (c) => `${c.E}টি ইকমার্স ওয়েবসাইট লিড এসেছে`, en: (c) => `${c.E} ecommerce website ${c.pl("lead", "leads")} came in` },
  contact_clicks: {
    bn: (c) => `${c.who} ResellerBrain-এর সাথে যোগাযোগ করেছে (WhatsApp / কল / ইমেইল / ফর্ম)`,
    en: (c) => `${c.who} contacted ResellerBrain (WhatsApp / call / email / form)`,
  },
  support_tickets: { bn: (c) => `${c.who} ${c.E}টি সাপোর্ট টিকিট দিয়েছে`, en: (c) => `${c.who} opened ${c.E} support ${c.pl("ticket", "tickets")}` },

  kyc_uploads: { bn: (c) => `${c.who} KYC ডকুমেন্ট আপলোড করেছে`, en: (c) => `${c.who} uploaded KYC documents` },
  wallet_topups: { bn: (c) => `${c.who} ${c.E}টি ওয়ালেট রিচার্জ রিকোয়েস্ট দিয়েছে`, en: (c) => `${c.who} sent ${c.E} wallet top-up ${c.pl("request", "requests")}` },
  withdraw_requests: { bn: (c) => `${c.who} ${c.E}টি উইথড্র রিকোয়েস্ট দিয়েছে`, en: (c) => `${c.who} sent ${c.E} withdraw ${c.pl("request", "requests")}` },
};

export const sentence = (line, lang) => {
  const t = TEMPLATES[line.key];
  if (!t) return line.key;
  return t[lang]({
    who: whoText(line, lang, "users"),
    whoEvents: whoText(line, lang, "events"),
    E: num(line.events, lang),
    U: num(line.users, lang),
    zero: num(0, lang),
    pl: (one, many) => (line.events === 1 ? one : many),
  });
};

export const periodTitle = (data, lang) => {
  if (!data) return "";
  const bn = lang === "bn";
  if (data.period === "month") return `${bn ? "মাস" : "Month"}: ${fmtDate(data.from, lang, { month: "long", year: "numeric" })}`;
  if (data.period === "week") {
    return `${bn ? "সপ্তাহ" : "Week"}: ${fmtDate(data.from, lang, { day: "numeric", month: "short" })} – ${fmtDate(data.period_end, lang, { day: "numeric", month: "short", year: "numeric" })}`;
  }
  return `${bn ? "দিন" : "Day"}: ${fmtDate(data.from, lang, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}`;
};


// ---------- colors: value (numbers) and key (who) ----------
export const TYPE_COLOR = {
  dropshipper: "text-blue-700",
  marketer: "text-violet-700",
  vendor: "text-amber-700",
  admin: "text-slate-700",
  other: "text-gray-600",
  guest: "text-gray-500",
};

/** Lines about something that went wrong get red numbers. */
export const FAILURE_KEYS = ["login_wrong_password", "login_unknown_account", "login_blocked", "order_failed"];

// Words that name a user type, longest first so "dropshippers" wins over "dropshipper".
const TYPE_TERMS = (() => {
  const terms = [];
  Object.entries(TYPE_LABEL.bn).forEach(([type, word]) => terms.push([word, type]));
  Object.entries(TYPE_LABEL.en).forEach(([type, word]) => (Array.isArray(word) ? word : [word]).forEach((w) => terms.push([w, type])));
  return terms.sort((a, b) => b[0].length - a[0].length);
})();
const TERM_TYPE = Object.fromEntries(TYPE_TERMS);
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const NUMBER_RE = /^[0-9০-৯](?:[0-9০-৯,]*[0-9০-৯])?$/;
const SPLIT_RE = new RegExp(`([0-9০-৯](?:[0-9০-৯,]*[0-9০-৯])?|${TYPE_TERMS.map(([w]) => escapeRe(w)).join("|")})`, "g");

/** The report sentence with numbers and user types in color. Zero lines stay plain grey. */
export const HighlightedSentence = ({ line, lang }) => {
  const text = sentence(line, lang);
  if (!line.events) return text;
  const failure = FAILURE_KEYS.includes(line.key);
  return text.split(SPLIT_RE).map((part, i) => {
    if (!part) return null;
    if (NUMBER_RE.test(part)) {
      return (
        <b key={i} className={`rounded px-1 font-extrabold ${failure ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-700"}`}>
          {part}
        </b>
      );
    }
    const type = TERM_TYPE[part];
    if (type) return <span key={i} className={`font-semibold ${TYPE_COLOR[type]}`}>{part}</span>;
    return <span key={i}>{part}</span>;
  });
};
