import PropTypes from "prop-types";
import { Loader2, Star } from "lucide-react";
import { toast } from "sonner";
import { useSetProductStarRatingMutation } from "../../../../redux/features/product";
import ProductStarBadge, { STAR_MEANING } from "../../../../components/shared/ProductStarBadge";

// Admin product page: pick the star sellers see on the card and details page.
const OPTIONS = [
  { value: 5, label: "5 ★" },
  { value: 4, label: "4 ★" },
  { value: 3, label: "3 ★" },
  { value: 2, label: "2 ★" },
  { value: 1, label: "৳ লো-বাজেট" },
  { value: 0, label: "অটো" },
];

const SOURCE_TEXT = {
  admin: "অ্যাডমিন সেট করেছেন",
  reviews: "রিভিউয়ের গড় থেকে (অ্যাডমিন সেট করেননি)",
  default: "ডিফল্ট ৪ স্টার (রিভিউ নেই, অ্যাডমিন সেট করেননি)",
};

export default function StarRatingControl({ product }) {
  const [setStar, { isLoading, originalArgs }] = useSetProductStarRatingMutation();
  const current = Math.round(Number(product?.rating) || 0);
  const selected = current >= 1 && current <= 5 ? current : 0;

  const pick = async (value) => {
    if (value === selected) return;
    try {
      await setStar({ id: product.id, rating: value }).unwrap();
      toast.success("প্রোডাক্ট স্টার আপডেট হয়েছে");
    } catch (e) {
      toast.error(e?.data?.message || "স্টার আপডেট করা যায়নি");
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-sm font-bold text-gray-800">
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" /> প্রোডাক্ট স্টার (সেলাররা যা দেখবে)
          </h2>
          <p className="mt-1 text-xs text-gray-500">
            এখন দেখাচ্ছে: <ProductStarBadge product={product} /> · {SOURCE_TEXT[product?.star_rating_source] || SOURCE_TEXT.default}
          </p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {OPTIONS.map((o) => {
          const active = o.value === selected;
          const busy = isLoading && originalArgs?.rating === o.value;
          return (
            <button
              key={o.value}
              type="button"
              disabled={isLoading}
              onClick={() => pick(o.value)}
              title={o.value ? STAR_MEANING[o.value] : "রিভিউ থাকলে রিভিউয়ের গড়, না থাকলে ৪ স্টার"}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-semibold transition disabled:opacity-60 ${
                active ? "border-amber-500 bg-amber-500 text-white" : "border-gray-300 bg-white text-gray-700 hover:border-amber-400"
              }`}
            >
              {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {o.label}
            </button>
          );
        })}
      </div>
      <p className="mt-2 text-xs text-gray-500">{selected ? STAR_MEANING[selected] : "অটো: রিভিউ থাকলে রিভিউয়ের গড়, না থাকলে ৪ স্টার।"}</p>
    </div>
  );
}

StarRatingControl.propTypes = {
  product: PropTypes.object.isRequired,
};
