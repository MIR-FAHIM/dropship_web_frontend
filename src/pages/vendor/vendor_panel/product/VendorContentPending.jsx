import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import { AlertCircle, CheckCircle2, ChevronDown, ChevronRight } from "lucide-react";

/**
 * Vendor product list: which marketing content each product still needs (same checklist as the admin
 * command center, without pricing). Each item opens the product page on the tab where it is added.
 */
const CONTENT_ITEMS = {
  photos: { label: "কমপক্ষে ৩টি ছবি", tab: "media" },
  video: { label: "প্রোডাক্ট ভিডিও", tab: "media" },
  description: { label: "বিস্তারিত বিবরণ (১০০+ অক্ষর)", tab: "basic" },
  facebook_content: { label: "Facebook পোস্ট কনটেন্ট", tab: "social_content" },
  product_qa: { label: "কমপক্ষে ৩টি প্রশ্ন-উত্তর (Q&A)", tab: "qa_assistant" },
  winning_profile: { label: "Winning Product হুক ও অ্যাঙ্গেল", tab: "winning" },
};

const bn = (n) => String(n ?? 0).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[d]);
const tabLink = (productId, key) => `/vendor-panel/products/${productId}?tab=${CONTENT_ITEMS[key]?.tab || "basic"}`;

/** Short section above the table: how many products need content and what is missing most. */
export function ContentPendingSummary({ summary }) {
  if (!summary || !summary.products) return null;
  if (!summary.products_pending) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
        <CheckCircle2 className="h-4 w-4 shrink-0" /> সব পণ্যের কনটেন্ট সম্পূর্ণ। দারুণ!
      </div>
    );
  }
  const rows = Object.entries(summary.by_item || {}).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);

  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3">
      <p className="flex items-center gap-2 text-sm font-bold text-amber-900">
        <AlertCircle className="h-4 w-4 shrink-0" />
        {bn(summary.products)}টি পণ্যের মধ্যে {bn(summary.products_pending)}টিতে মোট {bn(summary.items_pending)}টি কনটেন্ট বাকি
      </p>
      <p className="mt-0.5 text-xs text-amber-800">কনটেন্ট সম্পূর্ণ থাকলে মার্কেটার ও ড্রপশিপাররা সহজে বিক্রি করতে পারেন। নিচে পণ্যের পাশে “বাকি” তে চাপ দিয়ে দেখুন কী লাগবে।</p>
      <ul className="mt-2 flex flex-wrap gap-1.5">
        {rows.map(([key, n]) => (
          <li key={key} className="rounded-full border border-amber-200 bg-white px-2.5 py-1 text-xs text-gray-700">
            {CONTENT_ITEMS[key]?.label || key}: <b className="text-amber-800">{bn(n)}টি পণ্যে বাকি</b>
          </li>
        ))}
      </ul>
    </div>
  );
}
ContentPendingSummary.propTypes = { summary: PropTypes.object };

/** Badge under the product name: "৩টি কনটেন্ট বাকি" (toggles the details row) or "কনটেন্ট সম্পূর্ণ". */
export function ContentPendingBadge({ product, open, onToggle }) {
  if (product.content_pending == null) return null;
  if (product.content_pending === 0) {
    return <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700"><CheckCircle2 className="h-3 w-3" /> কনটেন্ট সম্পূর্ণ</span>;
  }
  const Icon = open ? ChevronDown : ChevronRight;
  return (
    <button type="button" onClick={onToggle} aria-expanded={open}
      className="mt-1 inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800 hover:bg-amber-200">
      <Icon className="h-3 w-3" /> {bn(product.content_pending)}টি কনটেন্ট বাকি
    </button>
  );
}
ContentPendingBadge.propTypes = { product: PropTypes.object.isRequired, open: PropTypes.bool, onToggle: PropTypes.func };

/** The details row: each missing item, linking to the tab where it is added. */
export function ContentPendingDetails({ product, colSpan }) {
  return (
    <tr className="border-b bg-amber-50/50">
      <td colSpan={colSpan} className="px-3 py-2.5">
        <p className="mb-1.5 text-xs font-semibold text-gray-700">“{product.name}” — যা বাকি আছে:</p>
        <ul className="flex flex-wrap gap-1.5">
          {(product.content_missing || []).map((key) => (
            <li key={key}>
              <Link to={tabLink(product.id, key)}
                className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-white px-2.5 py-1 text-xs font-medium text-gray-800 hover:border-amber-400 hover:text-amber-800">
                {CONTENT_ITEMS[key]?.label || key} <span className="text-amber-600">যোগ করুন →</span>
              </Link>
            </li>
          ))}
        </ul>
      </td>
    </tr>
  );
}
ContentPendingDetails.propTypes = { product: PropTypes.object.isRequired, colSpan: PropTypes.number.isRequired };
