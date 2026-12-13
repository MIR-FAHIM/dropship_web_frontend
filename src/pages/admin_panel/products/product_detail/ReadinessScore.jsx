/* eslint-disable react-refresh/only-export-components */
import PropTypes from "prop-types";

/**
 * Product command center, phase 4: readiness score (0–100) shared by the product page and the focus board.
 * content 40 · stock 20 · supply 10 · campaign 30 (computed by the API: ProductReadinessService::score).
 */

export const SCORE_PARTS = {
  content: { label: "কনটেন্ট", tab: "media" },
  stock: { label: "স্টক" },
  supply: { label: "ভেন্ডর" },
  campaign: { label: "ক্যাম্পেইন" },
};

// "next" keys from the API → what the team should do.
export const NEXT_ACTIONS = {
  content: "বাকি কনটেন্ট যোগ করুন",
  stock_empty: "স্টক শেষ — স্টক আনুন",
  stock_short: "স্টক রিকোয়ারমেন্ট পূরণ হয়নি",
  stock_low: "স্টক কম — রিস্টক করুন",
  no_vendor: "কোনো ভেন্ডর নেই",
  no_backup_vendor: "ব্যাকআপ ভেন্ডর / সাপ্লায়ার যোগ করুন",
  add_dropshippers: "ক্যাম্পেইনে ড্রপশিপার যোগ করুন",
  start_campaign: "কেউ এখনো অ্যাড চালাচ্ছে না",
  no_orders_yet: "ক্যাম্পেইন থেকে এখনো অর্ডার আসেনি",
};

export const LEVEL = {
  ready: { label: "রেডি", text: "text-green-700", bar: "bg-green-500", ring: "#16a34a", chip: "bg-green-100 text-green-800" },
  almost: { label: "প্রায় রেডি", text: "text-amber-700", bar: "bg-amber-500", ring: "#d97706", chip: "bg-amber-100 text-amber-800" },
  needs_work: { label: "কাজ বাকি", text: "text-red-700", bar: "bg-red-500", ring: "#dc2626", chip: "bg-red-100 text-red-700" },
};

const bn = (n) => Number(n || 0).toLocaleString("bn-BD");

export function ScoreRing({ score, level, size = 64 }) {
  const l = LEVEL[level] || LEVEL.needs_work;
  const r = (size - 8) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} role="img" aria-label={`রেডিনেস স্কোর ${score}%, ${l.label}`}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#f3f4f6" strokeWidth="6" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={l.ring} strokeWidth="6" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(100, Math.max(0, score)) / 100)} />
      </svg>
      <span className={`absolute inset-0 flex items-center justify-center font-extrabold ${l.text} ${size >= 60 ? "text-base" : "text-xs"}`}>{bn(score)}%</span>
    </div>
  );
}
ScoreRing.propTypes = { score: PropTypes.number.isRequired, level: PropTypes.string, size: PropTypes.number };

export function ScoreParts({ parts, compact = false }) {
  return (
    <div className={`grid grid-cols-4 ${compact ? "gap-1.5" : "gap-2"}`}>
      {parts.map((p) => {
        const full = p.points >= p.max;
        return (
          <div key={p.key} title={`${SCORE_PARTS[p.key]?.label}: ${p.points}/${p.max}`}>
            <div className={`flex items-baseline justify-between ${compact ? "text-[10px]" : "text-[11px]"} text-gray-500`}>
              <span className="truncate">{SCORE_PARTS[p.key]?.label || p.key}</span>
              <span className={`font-bold ${full ? "text-green-700" : "text-gray-700"}`}>{bn(p.points)}/{bn(p.max)}</span>
            </div>
            <div className="mt-0.5 h-1.5 overflow-hidden rounded-full bg-gray-100">
              <div className={`h-full rounded-full ${full ? "bg-green-500" : p.points ? "bg-amber-500" : "bg-gray-200"}`} style={{ width: `${(p.points / p.max) * 100}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
ScoreParts.propTypes = { parts: PropTypes.array.isRequired, compact: PropTypes.bool };
