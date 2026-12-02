import { useEffect, useMemo, useRef, useState } from "react";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import {
  ArrowRight, Award, BadgeCheck, Check, ChevronLeft, ChevronRight, CircleCheck, Coffee, Crown, FileSignature,
  Handshake, Headset, Lock, MountainSnow, Rocket, ShieldCheck, Sparkles,
} from "lucide-react";
import { useGetMySellerTeamQuery } from "../../../redux/features/sellerTeam";

/**
 * Dashboard → রিসেলার জার্নি: a game-style road. Milestone stations unlock at a number of
 * delivered orders (same count as the seller team: status 9 or delivered/completed), from
 * GET /seller-team/summary → delivered_orders.
 * "rest" stations (রেস্ট ও লার্ন) are never locked: they are things to learn and set up.
 */
const bn = (n) => String(n ?? 0).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[d]);
const bnNum = (n) => bn(Number(n || 0).toLocaleString("en-IN"));

export const JOURNEY_STATIONS = [
  { id: "start", at: 0, short: "স্টার্ট", title: "রেজিস্ট্রেশন", icon: Rocket, color: "#38bdf8",
    meaning: "ResellerBrain-এ আপনার যাত্রা শুরু। প্রথম অর্ডার ডেলিভারি করে প্রথম স্টেশনে পৌঁছান।",
    benefits: ["স্টক না কিনেই হাজারো পণ্য বিক্রির সুযোগ", "পণ্যের ছবি, ভিডিও ও Facebook কনটেন্ট রেডি", "নিজের বিক্রয়মূল্য ঠিক করে লাভ রাখার সুযোগ"] },
  { id: "first", at: 1, short: "প্রথম অর্ডার", title: "প্রথম সফল ডেলিভারি", icon: Sparkles, color: "#34d399",
    meaning: "প্রথম অর্ডার সফলভাবে ডেলিভারি হলো। আপনি এখন আসল রিসেলার!",
    benefits: ["প্রথম লাভ আপনার ওয়ালেটে যোগ হবে", "ওয়ালেট থেকে টাকা উইথড্র করতে পারবেন", "সেলস ও প্রফিট ড্যাশবোর্ডে সব হিসাব দেখবেন"] },
  { id: "security", at: 5, short: "সিকিউরিটি ফ্রি", title: "অ্যাডভান্স সিকিউরিটি মানি বন্ধ", icon: ShieldCheck, color: "#22c55e",
    meaning: "৫টি অর্ডার সম্পূর্ণ হলে প্রতি অর্ডারে আর অ্যাডভান্স সিকিউরিটি মানি দিতে হবে না।",
    benefits: ["অর্ডারে অ্যাডভান্স সিকিউরিটি মানি লাগবে না", "টাকা আটকে না রেখে বেশি অর্ডার নিতে পারবেন", "বিশ্বস্ত রিসেলার হিসেবে গণ্য হবেন"] },
  { id: "rest-store", rest: true, at: 5, short: "স্টোর সাজান", title: "রেস্ট ও লার্ন: নিজের স্টোর সাজান", icon: Coffee, color: "#14b8a6",
    meaning: "একটু থামুন, এবার নিজের ব্র্যান্ড গুছিয়ে নিন। এগুলো করলে কাস্টমারের আস্থা আর বিক্রি দুটোই বাড়বে।",
    tasks: [
      { label: "আপনার স্টোর প্রোফাইল তৈরি করুন", to: "/app/store-profile" },
      { label: "প্রথম ল্যান্ডিং পেজ বানান", hint: "যেকোনো পণ্যের পেজ থেকে ল্যান্ডিং পেজ তৈরি করা যায়", to: "/app/all-product-category" },
      { label: "Facebook পেজ ResellerBrain-এর সাথে কানেক্ট করুন", to: "/app/facebook-pages" },
    ] },
  { id: "teammate", at: 50, short: "টিমমেট", title: "ResellerBrain Teammate ব্যাজ", icon: BadgeCheck, color: "#60a5fa",
    meaning: "৫০টি সফল ডেলিভারি! আপনি এখন ResellerBrain-এর টিমমেট।",
    benefits: ["প্রোফাইলে ResellerBrain Teammate ব্যাজ", "ResellerBrain কমিউনিটিতে টিমমেট হিসেবে পরিচিতি"] },
  { id: "rest-team", rest: true, at: 50, short: "টিম গড়ুন", title: "রেস্ট ও লার্ন: নিজের টিম গড়ুন", icon: Coffee, color: "#14b8a6",
    meaning: "আপনি এখন অভিজ্ঞ সেলার। অন্যদের রিসেলিং শেখান, নিজের টিম গড়ুন আর টিমের বিক্রি থেকে প্যাসিভ ইনকাম করুন।",
    tasks: [
      { label: "সেলার কোড শেয়ার করে রিসেলিং টিম গড়ুন", hint: "১০টি সফল ডেলিভারির পর সেলার কোড পাওয়া যায়", to: "/app/my-team" },
      { label: "প্যাসিভ ইনকাম কীভাবে কাজ করে জানুন", to: "/app/passive-income" },
    ] },
  { id: "vip", at: 100, short: "VIP", title: "VIP ব্যাজ", icon: Crown, color: "#fbbf24",
    meaning: "১০০টি সফল ডেলিভারিতে আপনি VIP রিসেলার!",
    benefits: ["প্রোফাইলে VIP ব্যাজ", "সফল সেলার হিসেবে বিশেষ পরিচিতি"] },
  { id: "partner", at: 500, short: "পার্টনার", title: "প্রাথমিক পার্টনারশিপ", icon: Handshake, color: "#f97316",
    meaning: "ResellerBrain-এর সাথে প্রাথমিক পার্টনারশিপ শুরু।",
    benefits: ["ResellerBrain-এর সাথে প্রাথমিক পার্টনারশিপ", "পার্টনারশিপের বিস্তারিত নিয়ে আমাদের টিম যোগাযোগ করবে"] },
  { id: "vip-panel", at: 1000, short: "VIP প্যানেল", title: "VIP প্যানেল ও ডেডিকেটেড সাপোর্ট", icon: Headset, color: "#e879f9",
    meaning: "বড় সেলারের জন্য বড় সুবিধা: আলাদা প্যানেল আর নিজস্ব সাপোর্ট টিম।",
    benefits: ["VIP অর্ডার ম্যানেজমেন্টের জন্য আলাদা প্যানেল", "আপনার জন্য ডেডিকেটেড সাপোর্ট টিম"] },
  { id: "nepal", at: 3000, short: "নেপাল ট্যুর", title: "নেপাল আন্তর্জাতিক ট্যুর", icon: MountainSnow, color: "#a78bfa",
    meaning: "৩,০০০টি সফল ডেলিভারিতে হিমালয় আপনার অপেক্ষায়!",
    benefits: ["ResellerBrain-এর পক্ষ থেকে নেপাল আন্তর্জাতিক ট্যুর প্যাকেজ", "ট্যুরের তারিখ ও বিস্তারিত আমাদের টিম জানাবে"] },
  { id: "written", at: 5000, short: "লিখিত পার্টনার", title: "লিখিত পার্টনারশিপ", icon: FileSignature, color: "#facc15",
    meaning: "জার্নির শেষ স্টেশন। আপনি এখন ResellerBrain-এর অংশীদার।",
    benefits: ["ResellerBrain-এর সাথে লিখিত পার্টনারশিপ চুক্তি", "আনুষ্ঠানিকভাবে ResellerBrain-এর অংশীদার"] },
];

const MILESTONES = JOURNEY_STATIONS.filter((s) => !s.rest && s.at > 0);
const NEPAL_INDEX = JOURNEY_STATIONS.findIndex((s) => s.id === "nepal");

// Road geometry (SVG px). Stations zig-zag between two rows.
const STEP = 168;
const PAD = 80;
const TOP_Y = 118;
const BOTTOM_Y = 232;
const HEIGHT = 340;
const WIDTH = PAD * 2 + STEP * (JOURNEY_STATIONS.length - 1);
const point = (i) => ({ x: PAD + i * STEP, y: i % 2 === 0 ? BOTTOM_Y : TOP_Y });

const ROAD_PATH = JOURNEY_STATIONS.map((_, i) => {
  const p = point(i);
  if (i === 0) return `M ${p.x} ${p.y}`;
  const a = point(i - 1);
  const mid = (a.x + p.x) / 2;
  return `C ${mid} ${a.y}, ${mid} ${p.y}, ${p.x} ${p.y}`;
}).join(" ");

// Point on the road between station i and i+1 (t = 0..1), same curve as ROAD_PATH.
const roadPoint = (i, t) => {
  const a = point(i);
  if (i >= JOURNEY_STATIONS.length - 1) return a;
  const b = point(i + 1);
  const mid = (a.x + b.x) / 2;
  const u = 1 - t;
  return {
    x: u ** 3 * a.x + 3 * u * u * t * mid + 3 * u * t * t * mid + t ** 3 * b.x,
    y: u ** 3 * a.y + 3 * u * u * t * a.y + 3 * u * t * t * b.y + t ** 3 * b.y,
  };
};

// Number of milestones the user had last time (for the "new station unlocked" banner).
const SEEN_KEY = "rb_journey_seen_milestones";
const readSeen = () => {
  try {
    const v = window.localStorage.getItem(SEEN_KEY);
    return v === null ? null : Number(v);
  } catch {
    return null;
  }
};
const writeSeen = (v) => {
  try {
    window.localStorage.setItem(SEEN_KEY, String(v));
  } catch {
    /* storage blocked: the banner just shows again */
  }
};

function StationNode({ station, index, state, selected, here, onSelect }) {
  const Icon = station.icon;
  const p = point(index);
  const top = index % 2 === 1;
  const locked = state === "locked";
  const next = state === "next";
  const rest = state === "rest";

  const preview = state === "preview";
  const stateText = rest ? "রেস্ট ও লার্ন, সবসময় খোলা" : preview ? "বিস্তারিত দেখুন" : state === "done" ? "আনলক হয়েছে" : next ? "পরের স্টেশন" : "লক করা";
  let look = "border-white/90 text-white shadow-[0_0_22px_rgba(52,211,153,0.5)]";
  if (locked) look = "border-slate-600 bg-slate-800 text-slate-500";
  if (next) look = "border-amber-300 bg-slate-900 text-amber-300 shadow-[0_0_24px_rgba(251,191,36,0.55)]";
  if (rest) look = `border-dashed border-teal-300 text-teal-200 ${here ? "shadow-[0_0_26px_rgba(45,212,191,0.6)]" : ""}`;

  return (
    <div className="absolute" style={{ left: p.x, top: p.y, transform: "translate(-50%, -50%)" }}>
      {/* label: above for the top row, below for the bottom row */}
      <div className={`pointer-events-none absolute left-1/2 w-36 -translate-x-1/2 text-center ${top ? "bottom-full mb-3" : "top-full mt-3"}`}>
        <p className={`text-[11px] font-black tracking-wide ${rest ? "text-teal-300" : locked ? "text-slate-500" : "text-amber-300"}`}>
          {rest ? "☕ রেস্ট ও লার্ন" : station.at === 0 ? "শুরু" : `${bnNum(station.at)} অর্ডার`}
        </p>
        <p className={`text-xs font-bold leading-tight ${locked ? "text-slate-400" : "text-white"}`}>{station.short}</p>
      </div>

      {next && <span className="absolute inset-0 rounded-full bg-amber-400/40 motion-safe:animate-ping" aria-hidden="true" />}

      <button
        type="button"
        onClick={() => onSelect(index)}
        aria-label={`${station.title} — ${stateText}`}
        aria-pressed={selected}
        className={`relative grid h-14 w-14 place-items-center rounded-full border-4 transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300 sm:h-16 sm:w-16 ${
          selected ? "scale-110" : "hover:scale-105"
        } ${look}`}
        style={state === "done" || preview ? { background: station.color } : rest ? { background: "#042f2e" } : undefined}
      >
        <Icon className="h-6 w-6 sm:h-7 sm:w-7" strokeWidth={2.4} aria-hidden="true" />
        {state === "done" && (
          <span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-emerald-500 ring-2 ring-slate-900">
            <Check className="h-3 w-3 text-white" strokeWidth={3.5} />
          </span>
        )}
        {locked && (
          <span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-slate-700 ring-2 ring-slate-900">
            <Lock className="h-2.5 w-2.5 text-slate-300" strokeWidth={3} />
          </span>
        )}
      </button>
      {selected && <span className="absolute left-1/2 top-full mt-0.5 h-1.5 w-6 -translate-x-1/2 rounded-full bg-amber-300" aria-hidden="true" />}
    </div>
  );
}

StationNode.propTypes = {
  station: PropTypes.object.isRequired,
  index: PropTypes.number.isRequired,
  state: PropTypes.oneOf(["done", "next", "locked", "rest", "preview"]).isRequired,
  selected: PropTypes.bool,
  here: PropTypes.bool,
  onSelect: PropTypes.func.isRequired,
};

function StationDetails({ station, index, state, delivered, publicView = false }) {
  const Icon = station.icon;
  const rest = state === "rest";
  const preview = publicView; // landing page: no login, no progress
  const done = state === "done" || preview;

  // Progress towards this station, from the milestone before it.
  const prev = [...JOURNEY_STATIONS.slice(0, index)].reverse().find((s) => !s.rest) || JOURNEY_STATIONS[0];
  const pct = Math.max(0, Math.min(100, ((delivered - prev.at) / (station.at - prev.at || 1)) * 100));

  return (
    <div className={`relative mt-2 flex flex-col gap-4 rounded-2xl p-4 ring-1 backdrop-blur sm:flex-row sm:items-start ${rest ? "bg-teal-400/[0.08] ring-teal-300/30" : "bg-white/[0.07] ring-white/10"}`}>
      <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl text-white shadow-lg"
        style={{ background: state === "locked" ? "#334155" : station.color }}>
        <Icon className="h-8 w-8" strokeWidth={2.2} aria-hidden="true" />
      </span>

      <div className="min-w-0 flex-1">
        <p className={`text-[11px] font-black uppercase tracking-widest ${rest ? "text-teal-300" : "text-slate-400"}`}>
          {rest ? "রেস্ট ও লার্ন স্টপ" : `স্টেশন · ${station.at === 0 ? "শুরু" : `${bnNum(station.at)} অর্ডার`}`}
        </p>
        <h4 className="mt-0.5 flex flex-wrap items-center gap-2 text-lg font-black">
          {station.title}
          {preview ? null : rest ? (
            <span className="rounded-full bg-teal-400/20 px-2 py-0.5 text-[11px] font-bold text-teal-200 ring-1 ring-teal-300/40">সবসময় খোলা</span>
          ) : done ? (
            <span className="rounded-full bg-emerald-400/20 px-2 py-0.5 text-[11px] font-bold text-emerald-300 ring-1 ring-emerald-400/40">✓ আনলক হয়েছে</span>
          ) : (
            <span className="flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-bold text-slate-300 ring-1 ring-white/15">
              <Lock className="h-3 w-3" /> লক করা
            </span>
          )}
        </h4>
        <p className="mt-1 text-sm leading-relaxed text-slate-300">{station.meaning}</p>

        {rest ? (
          <>
            <p className="mt-3 text-xs font-black uppercase tracking-widest text-teal-300">এখন যা করবেন</p>
            <ul className="mt-1.5 grid gap-2">
              {station.tasks.map((task) => {
                const body = (
                  <>
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-teal-400/20 text-teal-200">
                      {preview ? <Check className="h-4 w-4" /> : <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-bold text-white">{task.label}</span>
                      {task.hint && <span className="block text-xs text-slate-400">{task.hint}</span>}
                    </span>
                  </>
                );
                const box = "group flex items-center gap-3 rounded-xl bg-white/[0.06] px-3 py-2.5 ring-1 ring-white/10";
                return (
                  <li key={task.to}>
                    {/* Landing page: the panel pages need a login, so the tasks are shown as text. */}
                    {preview ? (
                      <div className={box}>{body}</div>
                    ) : (
                      <Link to={task.to} className={`${box} transition hover:bg-white/[0.12] hover:ring-teal-300/50`}>{body}</Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </>
        ) : (
          <>
            <p className="mt-3 text-xs font-black uppercase tracking-widest text-amber-300">যা পাবেন</p>
            <ul className="mt-1.5 grid gap-1.5">
              {station.benefits.map((b) => (
                <li key={b} className="flex items-start gap-2 text-sm">
                  <CircleCheck className={`mt-0.5 h-4 w-4 shrink-0 ${done ? "text-emerald-400" : "text-slate-500"}`} aria-hidden="true" />
                  <span className={done ? "text-white" : "text-slate-300"}>{b}</span>
                </li>
              ))}
            </ul>

            {!done && (
              <div className="mt-3 max-w-md">
                <div className="h-2 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full rounded-full bg-amber-300" style={{ width: `${pct}%` }} />
                </div>
                <p className="mt-1 text-xs font-semibold text-amber-200">
                  আর {bnNum(Math.max(0, station.at - delivered))}টি সফল ডেলিভারি হলে আনলক হবে
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

StationDetails.propTypes = {
  station: PropTypes.object.isRequired,
  index: PropTypes.number.isRequired,
  state: PropTypes.oneOf(["done", "next", "locked", "rest", "preview"]).isRequired,
  delivered: PropTypes.number.isRequired,
  publicView: PropTypes.bool,
};

/**
 * publicView (landing page, no login): every station shown open with its benefits, no personal
 * progress, no API call, and a register button.
 */
export default function ResellerJourney({ publicView = false }) {
  const { data, isLoading: loadingTeam, isError } = useGetMySellerTeamQuery(undefined, { skip: publicView });
  const isLoading = publicView ? false : loadingTeam;
  const delivered = Number(data?.data?.delivered_orders ?? 0);
  const scrollRef = useRef(null);

  const { position, nextIndex, progressPct, rider, milestonesDone, current } = useMemo(() => {
    // position: the last station on the road the rider has passed (rest stops count as passed
    // once their milestone is reached, so the rider moves on to the next milestone).
    let pos = 0;
    JOURNEY_STATIONS.forEach((s, i) => {
      if (delivered >= s.at) pos = i;
    });
    const last = JOURNEY_STATIONS.length - 1;
    const nxt = pos < last ? pos + 1 : null;
    const f = nxt === null ? 0 : Math.min(1, (delivered - JOURNEY_STATIONS[pos].at) / (JOURNEY_STATIONS[nxt].at - JOURNEY_STATIONS[pos].at));
    const reached = MILESTONES.filter((s) => delivered >= s.at);
    return {
      position: pos,
      nextIndex: nxt,
      progressPct: ((pos + f) / last) * 100,
      // A bit past the station when there's little progress, so the rider never hides the station or its label.
      rider: roadPoint(pos, Math.max(f, 0.3)),
      milestonesDone: reached.length,
      current: reached[reached.length - 1] || JOURNEY_STATIONS[0],
    };
  }, [delivered]);

  const stateOf = (i) => {
    if (JOURNEY_STATIONS[i].rest) return "rest";
    if (publicView) return "preview";
    return i <= position ? "done" : i === nextIndex ? "next" : "locked";
  };
  const roadPct = publicView ? 100 : progressPct;

  // Default card: the rest stop the rider is at, otherwise the next station (landing page: the first order).
  const [selected, setSelected] = useState(null);
  const active = selected ?? (publicView ? 1 : JOURNEY_STATIONS[position].rest ? position : nextIndex ?? position);

  // New milestone since the last visit → celebrate once.
  const [celebrate, setCelebrate] = useState(null);
  useEffect(() => {
    if (publicView || isLoading || isError) return;
    const seen = readSeen();
    if (seen !== null && milestonesDone > seen) setCelebrate(current);
    writeSeen(milestonesDone);
  }, [publicView, isLoading, isError, milestonesDone, current]);

  // Start with the rider in view (landing page: from the start of the road).
  useEffect(() => {
    const el = scrollRef.current;
    if (el && !isLoading) el.scrollLeft = publicView ? 0 : Math.max(0, rider.x - el.clientWidth / 2);
  }, [publicView, isLoading, rider.x]);

  const scrollBy = (dir) => scrollRef.current?.scrollBy({ left: dir * 340, behavior: "smooth" });
  const left = nextIndex === null ? 0 : JOURNEY_STATIONS[nextIndex].at - delivered;

  return (
    <section
      id="reseller-journey"
      className="relative mt-5 scroll-mt-20 overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-indigo-950 to-emerald-950 p-4 text-white shadow-xl ring-1 ring-white/10 sm:p-6"
      aria-labelledby="reseller-journey-heading"
    >
      {/* night sky */}
      <div className="pointer-events-none absolute inset-0 opacity-60" aria-hidden="true"
        style={{ backgroundImage: "radial-gradient(1.5px 1.5px at 12% 18%, #fff 50%, transparent 51%), radial-gradient(1px 1px at 32% 8%, #fff 50%, transparent 51%), radial-gradient(1.5px 1.5px at 58% 22%, #fde68a 50%, transparent 51%), radial-gradient(1px 1px at 78% 12%, #fff 50%, transparent 51%), radial-gradient(1px 1px at 90% 30%, #fff 50%, transparent 51%), radial-gradient(1px 1px at 46% 40%, #fff 50%, transparent 51%)" }} />

      {/* header (landing page) */}
      {publicView && (
        <div className="relative max-w-2xl">
          <p id="reseller-journey-heading" className="flex items-center gap-1.5 text-xs font-black uppercase tracking-[0.2em] text-amber-300">
            <Award className="h-4 w-4" aria-hidden="true" /> রিসেলার জার্নি
          </p>
          <h3 className="mt-1 text-2xl font-black sm:text-3xl">প্রথম অর্ডার থেকে নেপাল ট্যুর আর পার্টনারশিপ</h3>
          <p className="mt-2 text-sm text-slate-300">
            ResellerBrain-এ প্রতিটি সফল ডেলিভারি আপনাকে পরের স্টেশনের দিকে এগিয়ে নেয়। প্রতিটি স্টেশনে আছে নতুন সুবিধা। যেকোনো স্টেশনে ট্যাপ করে দেখুন কী পাবেন।
          </p>
        </div>
      )}

      {/* header: level + XP bar */}
      {!publicView && (
      <div className="relative flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <p id="reseller-journey-heading" className="flex items-center gap-1.5 text-xs font-black uppercase tracking-[0.2em] text-amber-300">
            <Award className="h-4 w-4" aria-hidden="true" /> রিসেলার জার্নি
          </p>
          <h3 className="mt-1 text-xl font-black sm:text-2xl">
            লেভেল {bn(milestonesDone)} <span className="text-base font-bold text-slate-400">/ {bn(MILESTONES.length)}</span>
            <span className="ml-2 text-base font-bold text-emerald-300">· {current.short}</span>
          </h3>
          <p className="mt-1 text-xs text-slate-300">প্রতিটি সফল ডেলিভারি আপনাকে পরের স্টেশনের দিকে এগিয়ে নেয়।</p>
        </div>

        <div className="w-full sm:w-72">
          <div className="flex items-baseline justify-between text-xs">
            <span className="font-bold text-slate-200">মোট ডেলিভারি <b className="text-lg text-white">{isLoading ? "…" : bnNum(delivered)}</b></span>
            <span className="font-semibold text-amber-300">
              {nextIndex === null ? "জার্নি সম্পূর্ণ! 🏆" : `পরের স্টেশন: আর ${bnNum(left)}টি`}
            </span>
          </div>
          <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-white/10 ring-1 ring-white/15" role="progressbar"
            aria-label="পুরো জার্নির অগ্রগতি" aria-valuenow={Math.round(progressPct)} aria-valuemin={0} aria-valuemax={100}>
            <div className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-lime-300 to-amber-300 transition-all duration-700"
              style={{ width: `${Math.max(2, progressPct)}%` }} />
          </div>
        </div>
      </div>
      )}

      {celebrate && (
        <div className="relative mt-4 flex items-center gap-3 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 px-4 py-3 text-slate-950 shadow-lg" role="status">
          <span className="text-2xl motion-safe:animate-bounce" aria-hidden="true">🎉</span>
          <p className="min-w-0 flex-1 text-sm font-bold">নতুন স্টেশন আনলক! <span className="font-black">{celebrate.title}</span></p>
          <button type="button" onClick={() => setCelebrate(null)} className="rounded-lg bg-slate-950/15 px-2.5 py-1 text-xs font-bold hover:bg-slate-950/25">ঠিক আছে</button>
        </div>
      )}

      {/* the road */}
      <div className="relative mt-3">
        <button type="button" onClick={() => scrollBy(-1)} aria-label="আগের স্টেশনগুলো"
          className="absolute left-0 top-1/2 z-20 hidden h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-white/15 backdrop-blur hover:bg-white/25 sm:grid">
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button type="button" onClick={() => scrollBy(1)} aria-label="পরের স্টেশনগুলো"
          className="absolute right-0 top-1/2 z-20 hidden h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-white/15 backdrop-blur hover:bg-white/25 sm:grid">
          <ChevronRight className="h-5 w-5" />
        </button>

        <div ref={scrollRef} className="-mx-4 overflow-x-auto overscroll-x-contain px-4 pb-2 [scrollbar-color:rgba(255,255,255,0.25)_transparent] [scrollbar-width:thin] sm:mx-0 sm:px-10">
          <div className="relative" style={{ width: WIDTH, height: HEIGHT }}>
            <svg width={WIDTH} height={HEIGHT} className="absolute inset-0" aria-hidden="true">
              <defs>
                <linearGradient id="rbRoadDone" x1="0" x2="1">
                  <stop offset="0%" stopColor="#34d399" />
                  <stop offset="60%" stopColor="#a3e635" />
                  <stop offset="100%" stopColor="#fbbf24" />
                </linearGradient>
              </defs>

              {/* Himalaya behind the Nepal station */}
              <g transform={`translate(${point(NEPAL_INDEX).x - 150}, ${HEIGHT - 120})`} opacity="0.35">
                <path d="M0 120 L70 30 L110 75 L160 0 L230 90 L270 55 L310 120 Z" fill="#a78bfa" />
                <path d="M160 0 L180 28 L168 24 L160 36 L150 22 L140 26 Z" fill="#fff" />
              </g>

              <path d={ROAD_PATH} fill="none" stroke="#0f172a" strokeWidth="38" strokeLinecap="round" />
              <path d={ROAD_PATH} fill="none" stroke="#334155" strokeWidth="30" strokeLinecap="round" />
              <path d={ROAD_PATH} fill="none" stroke="url(#rbRoadDone)" strokeWidth="30" strokeLinecap="round"
                pathLength="100" strokeDasharray={`${roadPct} 100`} opacity="0.85" />
              <path d={ROAD_PATH} fill="none" stroke="#ffffff" strokeOpacity="0.75" strokeWidth="2.5" strokeDasharray="12 12" />
              {/* finish flag */}
              <text x={point(JOURNEY_STATIONS.length - 1).x + 34} y={point(JOURNEY_STATIONS.length - 1).y + 8} fontSize="26">🏁</text>
            </svg>

            {JOURNEY_STATIONS.map((s, i) => (
              <StationNode key={s.id} station={s} index={i} state={stateOf(i)} selected={i === active}
                here={i === position} onSelect={setSelected} />
            ))}

            {/* the rider */}
            {!publicView && !isLoading && nextIndex !== null && (
              <div className="pointer-events-none absolute z-10" style={{ left: rider.x, top: rider.y, transform: "translate(-50%, -78%)" }}>
                <div className="flex flex-col items-center motion-safe:animate-bounce">
                  <span className="rounded-full bg-amber-300 px-2 py-0.5 text-[10px] font-black text-slate-950 shadow">আপনি</span>
                  <span className="inline-block -scale-x-100 text-3xl drop-shadow-[0_4px_6px_rgba(0,0,0,0.6)]" aria-hidden="true">🛵</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <StationDetails station={JOURNEY_STATIONS[active]} index={active} state={stateOf(active)} delivered={delivered} publicView={publicView} />

      {isError && (
        <p className="relative mt-3 text-xs text-rose-300">ডেলিভারির সংখ্যা আনা যায়নি, কিছুক্ষণ পর আবার দেখুন।</p>
      )}
      {publicView ? (
        <div className="relative mt-5 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-400">শুধু সম্পূর্ণ ডেলিভারি হওয়া অর্ডার গণনা হয়। ☕ রেস্ট ও লার্ন স্টপে শিখবেন কীভাবে আরও বেশি বিক্রি করবেন।</p>
          <Link to="/register"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-amber-300 px-5 py-3 text-sm font-black text-slate-950 shadow-lg transition hover:bg-amber-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300">
            ফ্রি রেজিস্ট্রেশন করে যাত্রা শুরু করুন <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <p className="relative mt-3 text-[11px] text-slate-400">
          শুধু সম্পূর্ণ ডেলিভারি হওয়া অর্ডার গণনা হয়। ☕ রেস্ট ও লার্ন স্টপগুলো সবসময় খোলা। পার্টনারশিপ, VIP প্যানেল ও ট্যুরের মতো পুরস্কার আনলক হলে আমাদের টিম আপনার সাথে যোগাযোগ করবে।
        </p>
      )}
    </section>
  );
}

ResellerJourney.propTypes = {
  publicView: PropTypes.bool,
};
