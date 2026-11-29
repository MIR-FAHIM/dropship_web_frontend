import PropTypes from "prop-types";
import { Star } from "lucide-react";
import { Link } from "react-router-dom";

/**
 * Product star shown to sellers, e.g. "4 ★". Set by admin (Admin → product → Product star);
 * if admin hasn't set one: average of reviews, otherwise 4. 1 = low-budget product (৳).
 * Meaning of each star: /app/sale-guide-line.
 */
export const STAR_MEANING = {
  5: "ফাইভ স্টার — বিশেষ মানের পণ্য, নিশ্চিন্তে বিক্রি করুন",
  4: "ফোর স্টার — ভালো মানের পণ্য",
  3: "থ্রি স্টার — দাম অনুযায়ী ভালো, সাজেস্টেড দামে বিক্রি করুন",
  2: "টু স্টার — নিজ দায়িত্বে বিক্রি করুন, কাস্টমারকে আগে জানান",
  1: "লো-বাজেটের পণ্য — কাজ করার পরামর্শ দিই না",
};

export const productStar = (product) => {
  const n = Math.round(Number(product?.star_rating));
  return n >= 1 && n <= 5 ? n : 4;
};

export default function ProductStarBadge({ product, size = "sm", showGuideLink = false }) {
  const star = productStar(product);
  const big = size === "lg";
  const base = `inline-flex items-center gap-1 rounded-full font-bold ${big ? "px-3 py-1 text-sm" : "px-2 py-0.5 text-[11px]"}`;

  const badge =
    star === 1 ? (
      <span className={`${base} bg-rose-50 text-rose-700 ring-1 ring-rose-200`} title={STAR_MEANING[1]}>
        ৳ লো-বাজেট
      </span>
    ) : (
      <span className={`${base} bg-amber-50 text-amber-800 ring-1 ring-amber-200`} title={STAR_MEANING[star]}>
        {star}
        <Star className={`${big ? "h-4 w-4" : "h-3 w-3"} fill-amber-400 text-amber-400`} aria-hidden="true" />
        <span className="sr-only">স্টার</span>
      </span>
    );

  if (!showGuideLink) return badge;

  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      {badge}
      <span className="text-xs text-slate-600">{STAR_MEANING[star]}</span>
      <Link to="/app/sale-guide-line" className="text-xs font-semibold text-blue-700 hover:underline">
        রেটিং মানে কী?
      </Link>
    </span>
  );
}

ProductStarBadge.propTypes = {
  product: PropTypes.object,
  size: PropTypes.oneOf(["sm", "lg"]),
  showGuideLink: PropTypes.bool,
};
