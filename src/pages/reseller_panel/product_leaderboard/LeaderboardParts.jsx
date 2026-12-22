import { useState } from "react";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import { ArrowDown, ArrowUp, Minus, Package, Sparkles } from "lucide-react";
import { productImageUrl } from "../../home_page/homeProductUtils";

export const METRIC_LABEL = "Total Sales";

const formatCount = (value) => value.toLocaleString("en-BD");
const focusRing = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#158E72]";

const podiumStyles = {
  1: { card: "border-amber-300 bg-amber-50/60", badge: "bg-amber-400 text-amber-950" },
  2: { card: "border-slate-300 bg-slate-50", badge: "bg-slate-300 text-slate-800" },
  3: { card: "border-orange-200 bg-orange-50/60", badge: "bg-orange-300 text-orange-950" },
};

const imageSource = (product) => {
  const external = product?.primary_image?.external_link;
  return /^https?:\/\//i.test(external || "") ? external : productImageUrl(product?.primary_image?.file_name);
};

const ProductImage = ({ product, className }) => {
  const [failedSrc, setFailedSrc] = useState(null);
  const src = imageSource(product);
  return (
    <span className={`grid shrink-0 place-items-center overflow-hidden bg-white ${className}`}>
      {src && src !== failedSrc
        ? <img src={src} alt="" loading="lazy" decoding="async" onError={() => setFailedSrc(src)} className="h-full w-full object-contain" />
        : <Package className="h-6 w-6 text-gray-300" aria-hidden="true" />}
    </span>
  );
};

const Movement = ({ value }) => {
  if (value === null) return null;
  if (value === "new") {
    return <span title="Not ranked in the previous period" className="inline-flex items-center gap-0.5 rounded-full bg-violet-50 px-1.5 py-0.5 text-[11px] font-bold text-violet-700"><Sparkles className="h-3 w-3" aria-hidden="true" />New</span>;
  }
  if (value === 0) {
    return <span title="Same rank as the previous period" className="inline-flex text-gray-400"><Minus className="h-3.5 w-3.5" aria-hidden="true" /><span className="sr-only">Same rank</span></span>;
  }
  const up = value > 0;
  const Icon = up ? ArrowUp : ArrowDown;
  return (
    <span title={`${up ? "Up" : "Down"} ${Math.abs(value)} from the previous period`} className={`inline-flex items-center text-xs font-bold tabular-nums ${up ? "text-emerald-700" : "text-red-600"}`}>
      <Icon className="h-3 w-3" aria-hidden="true" /><span className="sr-only">{up ? "Up" : "Down"}</span>{Math.abs(value)}
    </span>
  );
};

// Deleted products still have a rank but no page to open.
const RowLink = ({ row, className, children }) => row.product && row.id != null
  ? <Link to={`/app/productdetails/${row.id}`} className={`group ${className} ${focusRing}`}>{children}</Link>
  : <div className={className}>{children}</div>;

const productName = (row) => row.product ? row.product.name || `Product #${row.id}` : "Unavailable product";
const productCode = (row) => row.product ? row.product.sku || "-" : `ID: ${row.id ?? "-"}`;

export const PodiumCard = ({ row }) => {
  const style = podiumStyles[row.rank] || podiumStyles[3];
  return (
    <RowLink row={row} className={`flex h-full min-w-0 items-center gap-3 rounded-xl border p-3 transition hover:shadow-md sm:flex-col sm:items-stretch ${style.card}`}>
      <span className="relative block shrink-0">
        <ProductImage product={row.product} className="h-24 w-24 rounded-lg sm:h-40 sm:w-full" />
        <span className={`absolute left-1.5 top-1.5 grid h-7 w-7 place-items-center rounded-full text-sm font-black tabular-nums shadow-sm ${style.badge}`}>{row.rank}</span>
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="line-clamp-2 break-words text-sm font-bold text-gray-900 group-hover:text-[#08745C]">{productName(row)}</span>
        <span className="mt-0.5 truncate text-xs text-gray-500">{productCode(row)}</span>
        <span className="mt-auto flex items-end justify-between gap-2 pt-2">
          <span><span className="text-xl font-black tabular-nums text-[#085041]">{formatCount(row.total)}</span> <span className="text-xs text-gray-600">{METRIC_LABEL}</span></span>
          <Movement value={row.movement} />
        </span>
      </span>
    </RowLink>
  );
};

export const RankRow = ({ row }) => (
  <RowLink row={row} className="flex items-center gap-3 rounded-lg px-1 py-2.5 transition hover:bg-gray-50 sm:px-3">
    <span className="flex w-10 shrink-0 flex-col items-center gap-0.5">
      <span className="text-sm font-bold tabular-nums text-gray-700">{row.rank}</span>
      <Movement value={row.movement} />
    </span>
    <ProductImage product={row.product} className="h-14 w-14 rounded-lg border border-gray-200" />
    <span className="min-w-0 flex-1">
      <span className="line-clamp-2 break-words text-sm font-semibold text-gray-800 group-hover:text-[#08745C]">{productName(row)}</span>
      <span className="mt-0.5 block truncate text-xs text-gray-500">{productCode(row)}</span>
      <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-gray-100" aria-hidden="true"><span className="block h-full rounded-full bg-[#158E72]" style={{ width: `${row.percent}%` }} /></span>
    </span>
    <span className="w-16 shrink-0 text-right text-base font-bold tabular-nums text-gray-900">{formatCount(row.total)}<span className="sr-only"> {METRIC_LABEL}</span></span>
  </RowLink>
);

export const LeaderboardSkeleton = () => (
  <div role="status">
    <span className="sr-only">Loading leaderboard...</span>
    <div className="grid animate-pulse gap-3 sm:grid-cols-3" aria-hidden="true">{[1, 2, 3].map((key) => <div key={key} className="h-32 rounded-xl bg-gray-100 sm:h-64" />)}</div>
    <div className="mt-4 animate-pulse space-y-2" aria-hidden="true">{[1, 2, 3, 4].map((key) => <div key={key} className="h-16 rounded-lg bg-gray-100" />)}</div>
  </div>
);

const productShape = PropTypes.shape({
  name: PropTypes.string,
  sku: PropTypes.string,
  primary_image: PropTypes.shape({ file_name: PropTypes.string, external_link: PropTypes.string }),
});
const rowShape = PropTypes.shape({
  id: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  rank: PropTypes.number.isRequired,
  total: PropTypes.number.isRequired,
  percent: PropTypes.number.isRequired,
  movement: PropTypes.oneOfType([PropTypes.number, PropTypes.oneOf(["new"])]),
  product: productShape,
});

ProductImage.propTypes = { product: productShape, className: PropTypes.string };
Movement.propTypes = { value: PropTypes.oneOfType([PropTypes.number, PropTypes.oneOf(["new"])]) };
RowLink.propTypes = { row: rowShape.isRequired, className: PropTypes.string, children: PropTypes.node };
PodiumCard.propTypes = { row: rowShape.isRequired };
RankRow.propTypes = { row: rowShape.isRequired };
