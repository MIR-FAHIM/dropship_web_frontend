import { useNavigate } from "react-router-dom";
import {
  ArrowRight, BadgePercent, BarChart3, CheckCircle, Flame, Megaphone, PackageSearch, Plane, UserPlus, Users, Wallet,
} from "lucide-react";
import { getFromLocalstorage } from "../../utils/localstorage.utils";

/**
 * Public Marketer (Partner) landing page: /partner
 * Like the Supplier panel landing (/vendor): what partners get, then Login or Register.
 * Login is the shared /login page; marketers land in /marketer-panel after signing in.
 */

const benefits = [
  {
    icon: BadgePercent,
    title: "প্রতিটি অর্ডারে কমিশন",
    desc: "আপনার আনা ড্রপশিপারদের প্রতিটি সফল অর্ডারে অ্যাডমিন প্রফিটের ১৫%–২০% কমিশন পান।",
  },
  {
    icon: UserPlus,
    title: "নিজের ক্লায়েন্ট টিম",
    desc: "রেফারেল কোড বা ইনভাইট দিয়ে ড্রপশিপার যুক্ত করুন, তাদের অর্ডার ও পারফরম্যান্স এক জায়গায় দেখুন।",
  },
  {
    icon: Flame,
    title: "উইনিং প্রোডাক্ট",
    desc: "অ্যাড হুক, অ্যাঙ্গেল ও তুলনামূলক ছবিসহ রেডি উইনিং প্রোডাক্ট — ক্লায়েন্টদের দ্রুত ক্যাম্পেইন চালাতে সাহায্য করুন।",
  },
  {
    icon: PackageSearch,
    title: "প্রোডাক্ট সোর্সিং",
    desc: "ক্লায়েন্টের দরকারি পণ্য রিকোয়েস্ট করুন, আমাদের সোর্সিং টিম খুঁজে এনে দেবে।",
  },
  {
    icon: Wallet,
    title: "স্বচ্ছ আর্নিং ও পেআউট",
    desc: "প্রতিটি কমিশন লাইন, ব্যালেন্স ও পেআউট হিস্ট্রি রিয়েল-টাইমে দেখুন।",
  },
  {
    icon: Plane,
    title: "ট্যুর ও রিওয়ার্ড",
    desc: "লক্ষ্য পূরণ করে ট্যুর মাইলস্টোন ও বিশেষ রিওয়ার্ড আনলক করুন।",
  },
];

const steps = [
  { step: "০১", title: "আবেদন করুন", desc: "নাম, হোয়াটসঅ্যাপ, ফেসবুক পেজ ও অ্যাড অভিজ্ঞতা দিয়ে পার্টনার অ্যাকাউন্ট খুলুন।" },
  { step: "০২", title: "অনুমোদন", desc: "আমাদের টিম আবেদন যাচাই করে অ্যাকাউন্ট চালু করে। তারপর ইমেইল ও পাসওয়ার্ড দিয়ে লগইন করুন।" },
  { step: "০৩", title: "ক্লায়েন্ট আনুন", desc: "আপনার রেফারেল কোড দিয়ে ড্রপশিপারদের ResellerBrain-এ যুক্ত করুন।" },
  { step: "০৪", title: "কমিশন আয় করুন", desc: "তাদের প্রতিটি সফল অর্ডারে কমিশন আপনার আর্নিংয়ে যোগ হবে।" },
];

const levels = [
  {
    name: "আপার লেভেল (Pro)",
    rate: "২০%",
    rule: "$১০,০০০+ অ্যাড খরচ অথবা ১০০+ ক্যাম্পেইন চালানোর অভিজ্ঞতা",
    tone: "border-teal-500 bg-teal-50",
  },
  {
    name: "মিড লেভেল",
    rate: "১৫%",
    rule: "যেকোনো অভিজ্ঞ মার্কেটার — অভিজ্ঞতা বাড়লে লেভেল আপগ্রেড হয়",
    tone: "border-slate-200 bg-white",
  },
];

const PartnerLanding = () => {
  const navigate = useNavigate();
  const user = getFromLocalstorage("user");
  const isMarketer = user?.user_type === "marketer" || user?.role === "marketer";
  const goLogin = () => navigate(isMarketer ? "/marketer-panel" : "/login");
  const goRegister = () => navigate("/partner/register");

  return (
    <div className="min-h-screen bg-white font-sans text-slate-900">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 flex items-center justify-between gap-3 bg-white px-4 py-3 shadow-md sm:px-10 sm:py-4">
        <button type="button" onClick={() => navigate("/")} className="whitespace-nowrap text-xl font-bold text-teal-700 sm:text-2xl">
          ResellerBrain <span className="hidden text-sm font-semibold text-slate-500 sm:inline">· Partner</span>
        </button>
        <div className="flex items-center gap-2 sm:gap-4">
          <a href="#benefits" className="hidden text-sm font-medium text-slate-600 hover:text-teal-700 md:inline">সুবিধাসমূহ</a>
          <a href="#how-it-works" className="hidden text-sm font-medium text-slate-600 hover:text-teal-700 md:inline">কিভাবে কাজ করে</a>
          <button
            type="button"
            onClick={goLogin}
            className="rounded-lg border border-teal-600 px-3 py-2 text-sm font-semibold text-teal-700 transition hover:bg-teal-50 sm:px-5"
          >
            {isMarketer ? "প্যানেলে যান" : "লগইন"}
          </button>
          <button
            type="button"
            onClick={goRegister}
            className="rounded-lg bg-teal-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-teal-700 sm:px-5"
          >
            <span className="sm:hidden">রেজিস্টার</span>
            <span className="hidden sm:inline">Marketer হিসেবে রেজিস্টার করুন</span>
          </button>
        </div>
      </nav>

      {/* Hero */}
      <section className="bg-gradient-to-br from-teal-600 via-teal-700 to-slate-900 py-20 text-white sm:py-28">
        <div className="mx-auto max-w-5xl px-6 text-center">
          <span className="mb-6 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-xs font-semibold sm:text-sm">
            <Megaphone className="h-4 w-4" /> Marketer Partner Program
          </span>
          <h1 className="text-3xl font-extrabold leading-tight sm:text-5xl lg:text-6xl">
            আপনার মার্কেটিং দক্ষতাকে <br className="hidden sm:block" />
            <span className="text-yellow-300">নিয়মিত আয়ে</span> রূপান্তর করুন
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-teal-50 sm:text-lg">
            ড্রপশিপারদের ResellerBrain-এ নিয়ে আসুন, তাদের অ্যাড ও সেলস বাড়াতে সাহায্য করুন — আর তাদের প্রতিটি সফল
            অর্ডার থেকে কমিশন আয় করুন।
          </p>
          <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
            <button
              type="button"
              onClick={goRegister}
              className="flex items-center justify-center gap-2 rounded-lg bg-yellow-400 px-8 py-3.5 text-lg font-bold text-slate-900 transition hover:bg-yellow-500"
            >
              Marketer হোন <ArrowRight className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={goLogin}
              className="rounded-lg border-2 border-white/40 px-8 py-3.5 text-lg font-semibold text-white transition hover:bg-white/10"
            >
              {isMarketer ? "Marketer প্যানেলে যান" : "আগে থেকে পার্টনার? লগইন"}
            </button>
          </div>
        </div>
      </section>

      {/* Demand: ResellerBrain dropshippers who need marketing help (same figure as the home page) */}
      <section className="border-b border-slate-100 bg-gradient-to-b from-amber-50 to-white py-14 sm:py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-6 lg:grid-cols-2">
          <div className="text-center lg:text-left">
            <p className="text-sm font-bold uppercase tracking-wider text-amber-700">বিশাল সুযোগ আপনার জন্য</p>
            <p className="mt-3 text-6xl font-black leading-none text-teal-700 sm:text-7xl">৫,০০০+</p>
            <p className="mt-2 text-lg font-bold text-slate-800 sm:text-xl">ResellerBrain ড্রপশিপার</p>
            <h2 className="mt-5 text-2xl font-extrabold leading-snug text-slate-900 sm:text-3xl">
              তাদের সবসময় দরকার একজন <span className="text-teal-700">এক্সপার্ট মার্কেটারের</span> সাপোর্ট
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              বেশিরভাগ ড্রপশিপার ভালো পণ্য পায়, কিন্তু অ্যাড, বুস্টিং আর সঠিক টার্গেটিংয়ে আটকে যায়। আপনার দক্ষতা দিয়ে তাদের
              ব্যবসা বড় করুন — তাদের সেল যত বাড়বে, আপনার কমিশনও তত বাড়বে।
            </p>
            <button
              type="button"
              onClick={goRegister}
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-teal-600 px-6 py-3 font-bold text-white transition hover:bg-teal-700"
            >
              সাহায্য করুন, আয় করুন <ArrowRight className="h-5 w-5" />
            </button>
          </div>

          <div className="rounded-2xl border border-amber-200 bg-white p-6 shadow-sm sm:p-8">
            <p className="mb-4 text-sm font-bold text-slate-700">ড্রপশিপাররা যে সাপোর্ট খুঁজছে</p>
            <ul className="space-y-3">
              {[
                ["ফেসবুক অ্যাড সেটআপ ও বুস্টিং", "সঠিক বাজেটে সঠিক কাস্টমারের কাছে পৌঁছানো"],
                ["উইনিং প্রোডাক্ট বাছাই", "কোন পণ্য এখন বিক্রি হচ্ছে তা বোঝা"],
                ["অ্যাড ক্রিয়েটিভ ও হুক", "যে ছবি, ভিডিও ও কথা কাস্টমারকে থামায়"],
                ["পেজ গ্রোথ ও কনভার্সন", "মেসেজ থেকে অর্ডার বাড়ানো, খরচ কমানো"],
              ].map(([title, desc]) => (
                <li key={title} className="flex items-start gap-3">
                  <CheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-teal-600" />
                  <span>
                    <span className="block font-semibold text-slate-800">{title}</span>
                    <span className="block text-sm text-slate-500">{desc}</span>
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-5 rounded-xl bg-teal-50 px-4 py-3 text-sm font-semibold text-teal-800">
              আপনি সাহায্য করুন → তাদের সেল বাড়ুক → প্রতিটি সফল অর্ডারে আপনি কমিশন পান।
            </p>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section id="benefits" className="mx-auto max-w-6xl scroll-mt-20 px-6 py-16 sm:py-20">
        <div className="mb-10 text-center">
          <h2 className="text-2xl font-bold text-slate-800 sm:text-3xl">পার্টনার হিসেবে যা পাবেন</h2>
          <p className="mt-2 text-sm text-slate-500 sm:text-base">Marketer প্যানেলে সব টুল এক জায়গায়</p>
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {benefits.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition hover:shadow-md">
              <span className="mb-4 grid h-12 w-12 place-items-center rounded-xl bg-teal-50 text-teal-600">
                <Icon className="h-6 w-6" />
              </span>
              <h3 className="text-lg font-bold text-slate-800">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Levels */}
      <section className="bg-slate-50 py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-6">
          <div className="mb-10 text-center">
            <h2 className="text-2xl font-bold text-slate-800 sm:text-3xl">কমিশন লেভেল</h2>
            <p className="mt-2 text-sm text-slate-500 sm:text-base">আপনার অভিজ্ঞতা অনুযায়ী লেভেল ঠিক হয়</p>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {levels.map((l) => (
              <div key={l.name} className={`rounded-2xl border-2 p-6 ${l.tone}`}>
                <p className="text-sm font-bold text-slate-700">{l.name}</p>
                <p className="mt-2 text-4xl font-extrabold text-teal-700">{l.rate}</p>
                <p className="text-xs font-semibold text-slate-500">অ্যাডমিন প্রফিটের অংশ, প্রতিটি সফল অর্ডারে</p>
                <p className="mt-3 flex items-start gap-2 text-sm text-slate-600">
                  <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" /> {l.rule}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="mx-auto max-w-6xl scroll-mt-20 px-6 py-16 sm:py-20">
        <h2 className="mb-10 text-center text-2xl font-bold text-slate-800 sm:text-3xl">কিভাবে কাজ করে</h2>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s) => (
            <div key={s.step} className="rounded-2xl border border-slate-100 p-6 shadow-sm">
              <span className="text-3xl font-extrabold text-teal-600/30">{s.step}</span>
              <h3 className="mt-2 text-lg font-bold text-slate-800">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-r from-teal-600 to-teal-800 py-16 text-center text-white">
        <div className="mx-auto max-w-3xl px-6">
          <div className="mb-4 flex justify-center gap-3 text-teal-100">
            <Users className="h-7 w-7" /><BarChart3 className="h-7 w-7" /><Wallet className="h-7 w-7" />
          </div>
          <h2 className="text-3xl font-extrabold sm:text-4xl">আজই ResellerBrain পার্টনার হোন</h2>
          <p className="mt-3 text-teal-50">আবেদন করতে মাত্র কয়েক মিনিট লাগে।</p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={goRegister}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-yellow-400 px-8 py-3.5 text-lg font-bold text-slate-900 transition hover:bg-yellow-500"
            >
              এখনই রেজিস্টার করুন <ArrowRight className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={goLogin}
              className="rounded-lg border-2 border-white/40 px-8 py-3.5 text-lg font-semibold transition hover:bg-white/10"
            >
              {isMarketer ? "প্যানেলে যান" : "লগইন"}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default PartnerLanding;
