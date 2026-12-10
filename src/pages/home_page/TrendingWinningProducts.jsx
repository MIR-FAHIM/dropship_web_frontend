import { useMemo, useState } from "react";
import { ArrowDown, ExternalLink } from "lucide-react";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import { useListHomeProductsQuery } from "../../redux/features/product";
import { useGetHomeProductLeaderboardQuery } from "../../redux/features/report";
import { HomeProductImage } from "./HomeProductCard";
import { formatProductNumber, productImageUrl } from "./homeProductUtils";

const SHOW = 8;
const MAX_TABS = 4;

/**
 * "Trending This Week": public home-visible products, without prices.
 * Ordered by the home click leaderboard first, newest after that.
 */
export default function TrendingWinningProducts({ onOpen }) {
  const [category, setCategory] = useState("all");
  const { data, isLoading, isError, refetch } = useListHomeProductsQuery({ page: 1, per_page: 40 });
  const { data: leaderboard } = useGetHomeProductLeaderboardQuery();

  const products = useMemo(() => {
    const ranks = new Map((leaderboard?.data?.leaderboard ?? []).map((row) => [row.product_id, row.rank]));
    return (data?.data?.data ?? [])
      .map((product, index) => ({ product, index, rank: ranks.get(product.id) ?? null }))
      .sort((a, b) => (a.rank ?? Infinity) - (b.rank ?? Infinity) || a.index - b.index)
      .map(({ product, rank }) => ({ product, rank }));
  }, [data, leaderboard]);

  const tabs = useMemo(() => {
    const counts = new Map();
    products.forEach(({ product }) => {
      if (!product.category?.id) return;
      const entry = counts.get(product.category.id) ?? { id: product.category.id, name: product.category.name, count: 0 };
      entry.count += 1;
      counts.set(product.category.id, entry);
    });
    return [...counts.values()].sort((a, b) => b.count - a.count).slice(0, MAX_TABS);
  }, [products]);

  const shown = (category === "all" ? products : products.filter(({ product }) => product.category?.id === category)).slice(0, SHOW);

  return (
    <section id="trending-winning-products" aria-labelledby="trending-winning-heading" className="scroll-mt-16 bg-white py-14 sm:py-16" lang="bn">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span lang="en" className="text-xs font-bold uppercase tracking-wider text-blue-600">Trending This Week</span>
            <h2 id="trending-winning-heading" className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">জনপ্রিয় উইনিং প্রোডাক্ট</h2>
            <p className="mt-1 text-sm text-slate-500">এই সপ্তাহে আমাদের সম্মানিত ড্রপশিপাররা এই পণ্যগুলো বিক্রি করে ভালো ফল পেয়েছেন।</p>
          </div>

          {tabs.length > 1 && (
            <div className="flex flex-wrap gap-2" role="group" aria-label="পণ্যের ক্যাটাগরি">
              {[{ id: "all", name: "সব পণ্য" }, ...tabs].map((tab) => {
                const selected = category === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setCategory(tab.id)}
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${selected ? "bg-slate-900 text-white" : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"}`}
                  >
                    {tab.name}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {isLoading ? (
          <p role="status" className="rounded-2xl bg-slate-50 p-6 text-sm text-slate-600">পণ্য লোড হচ্ছে…</p>
        ) : isError ? (
          <p role="status" className="rounded-2xl bg-slate-50 p-6 text-sm text-slate-600">
            পণ্যের তালিকা লোড করা যায়নি।{" "}
            <button type="button" onClick={refetch} className="font-semibold text-blue-700 underline">আবার চেষ্টা করুন</button>
          </p>
        ) : shown.length ? (
          <ul className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {shown.map(({ product, rank }) => (
              <li key={product.id} className="min-w-0">
                <TrendingCard product={product} rank={rank} onOpen={onOpen} />
              </li>
            ))}
          </ul>
        ) : (
          <p role="status" className="rounded-2xl bg-slate-50 p-6 text-sm text-slate-600">এই মুহূর্তে কোনো পণ্য দেখানো যাচ্ছে না।</p>
        )}

        <div className="mt-8 text-center">
          <a href="#product-catalog" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-blue-300 hover:text-blue-600">
            সম্পূর্ণ ক্যাটালগ দেখুন <ArrowDown className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}

function TrendingCard({ product, rank, onOpen }) {
  const detailUrl = `/products-detail-home/${product.id}`;

  return (
    <div className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:shadow-lg">
      <Link to={detailUrl} onClick={onOpen} className="relative block aspect-square bg-slate-50 p-2 sm:p-3" tabIndex={-1} aria-hidden="true">
        <HomeProductImage src={productImageUrl(product.primary_image?.file_name)} alt="" />
        {rank != null && (
          <span className="absolute left-2 top-2 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-bold text-slate-800 shadow-sm">
            🔥 #{formatProductNumber(rank)} জনপ্রিয়
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col justify-between p-3 sm:p-4">
        <h3 className="line-clamp-2 break-words text-sm font-bold leading-5 text-slate-900" title={product.name}>
          <Link to={detailUrl} onClick={onOpen} className="hover:text-blue-700">{product.name}</Link>
        </h3>
        <div className="mt-4 flex items-center gap-2">
          <Link to="/register" className="flex-1 rounded-xl bg-slate-900 py-2 text-center text-xs font-semibold text-white transition hover:bg-blue-600">
            বিক্রি শুরু করুন
          </Link>
          <Link
            to={detailUrl}
            onClick={onOpen}
            title="পণ্যের বিস্তারিত দেখুন"
            aria-label={`${product.name} — বিস্তারিত দেখুন`}
            className="inline-flex items-center justify-center rounded-xl border border-slate-200 p-2 text-slate-600 transition hover:border-blue-300 hover:text-blue-600"
          >
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}

TrendingWinningProducts.propTypes = { onOpen: PropTypes.func };

TrendingCard.propTypes = {
  product: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired,
    name: PropTypes.string.isRequired,
    primary_image: PropTypes.shape({ file_name: PropTypes.string }),
  }).isRequired,
  rank: PropTypes.number,
  onOpen: PropTypes.func,
};
