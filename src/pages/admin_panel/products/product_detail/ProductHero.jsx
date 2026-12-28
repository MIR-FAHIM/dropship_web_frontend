import PropTypes from "prop-types";
import { ArrowLeft, Copy, Eye, ExternalLink, Package } from "lucide-react";
import { toast } from "sonner";
import Switch from "@mui/material/Switch";
import { imgBaseUrl } from "../../../../../config";
import { getAdminBasePrice, getVendorPrice, toNumber } from "../../../../utils/pricing.utils";
import { Badge } from "./shared";

/** Top of the admin product page: what it is, whether it is live, and the money and stock at a glance. */

const bn = (n) => Number(n || 0).toLocaleString("bn-BD");
const money = (n) => `৳${bn(n)}`;

function Stat({ label, value, hint, valueClass = "text-gray-900" }) {
  return (
    <div className="bg-white px-4 py-3">
      <dt className="text-xs text-gray-600">{label}</dt>
      <dd className={`mt-0.5 text-xl font-bold leading-tight ${valueClass}`}>{value}</dd>
      {hint && <dd className="mt-0.5 text-xs text-gray-600">{hint}</dd>}
    </div>
  );
}
Stat.propTypes = { label: PropTypes.string.isRequired, value: PropTypes.node, hint: PropTypes.node, valueClass: PropTypes.string };

export default function ProductHero({ product, approved, approving, onApprove, onBack }) {
  const vendorPrice = getVendorPrice(product);
  const basePrice = getAdminBasePrice(product);
  const maxPrice = toNumber(product.max_resell_price, 0);
  const margin = Math.round((basePrice - vendorPrice) * 100) / 100;
  const resellerProfit = Math.round((maxPrice - basePrice) * 100) / 100;
  const stock = product.current_stock ?? 0;
  const clicks = product.product_clicks?.clicks_count || 0;

  const copySku = async () => {
    try {
      await navigator.clipboard.writeText(product.sku);
      toast.success("কোড কপি হয়েছে");
    } catch {
      toast.error("কপি করা যায়নি");
    }
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
      <div className="flex flex-wrap gap-3 p-4 sm:flex-nowrap sm:gap-4 sm:p-5">
        <div className="flex items-start gap-1 sm:gap-3">
          <button type="button" onClick={onBack} aria-label="পণ্য তালিকায় ফিরুন" title="পণ্য তালিকায় ফিরুন" className="-ml-2 rounded-lg p-1.5 text-gray-600 sm:p-2 hover:bg-gray-100">
            <ArrowLeft className="h-5 w-5" />
          </button>
          {product.primary_image?.file_name ? (
            <img src={`${imgBaseUrl}/${product.primary_image.file_name}`} alt="" className="h-20 w-20 shrink-0 rounded-xl border border-gray-200 object-cover sm:h-28 sm:w-28" />
          ) : (
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-gray-100 sm:h-28 sm:w-28"><Package className="h-10 w-10 text-gray-300" /></div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge active={!!product.published} trueLabel="পাবলিশড" falseLabel="ড্রাফট" />
            <Badge active={approved} trueLabel="অনুমোদিত" falseLabel="অপেক্ষমান" />
          </div>
          <h1 className="mt-1.5 break-words text-base font-bold leading-snug text-gray-900 sm:text-xl">{product.name}</h1>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-600">
            <span>ID {product.id}</span>
            {product.sku && (
              <button type="button" onClick={copySku} title="কোড কপি করুন" className="inline-flex items-center gap-1 rounded bg-gray-100 px-1.5 py-0.5 font-semibold text-gray-800 hover:bg-gray-200">
                {product.sku}<Copy className="h-3 w-3" aria-hidden="true" />
              </button>
            )}
            {product.category?.name && <span>{product.category.name}</span>}
            <span>তৈরি {new Date(product.created_at).toLocaleDateString("bn-BD", { day: "numeric", month: "short", year: "numeric" })}</span>
          </p>
        </div>

        <div className="flex w-full shrink-0 items-center justify-between gap-3 sm:w-auto sm:flex-col sm:items-end sm:justify-start">
          <label className="inline-flex cursor-pointer items-center text-sm font-semibold text-gray-800">
            Approve
            <Switch checked={approved} onChange={onApprove} color="success" disabled={approving} inputProps={{ "aria-label": "Approve Product" }} />
          </label>
          <a href={`/products-detail-home/${product.id}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 px-3 py-2 text-xs font-bold text-gray-800 hover:bg-gray-50">
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />সেলাররা যা দেখেন
          </a>
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-px border-t border-gray-200 bg-gray-200 md:grid-cols-3 xl:grid-cols-6">
        <Stat label="ভেন্ডর প্রাইস" value={money(vendorPrice)} />
        <Stat label="অ্যাডমিন/বেস প্রাইস" value={money(basePrice)} hint={margin > 0 ? `আমাদের লাভ ${money(margin)}` : null} />
        <Stat label="সর্বোচ্চ বিক্রয় মূল্য" value={maxPrice > 0 ? money(maxPrice) : "—"} hint={resellerProfit > 0 ? `ড্রপশিপারের লাভ ${money(resellerProfit)} পর্যন্ত` : null} />
        <Stat label="স্টক" value={bn(stock)} valueClass={stock > 0 ? "text-green-700" : "text-red-700"} hint={stock > 0 ? null : "স্টক শেষ"} />
        <Stat label="বিক্রি" value={bn(product.num_of_sale)} />
        <Stat label="ক্লিক" value={<span className="inline-flex items-center gap-1.5"><Eye className="h-4 w-4 text-gray-400" aria-hidden="true" />{bn(clicks)}</span>} />
      </dl>
    </section>
  );
}

ProductHero.propTypes = {
  product: PropTypes.object.isRequired,
  approved: PropTypes.bool,
  approving: PropTypes.bool,
  onApprove: PropTypes.func.isRequired,
  onBack: PropTypes.func.isRequired,
};
