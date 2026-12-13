/* eslint-disable react/prop-types */
import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDownRight, ArrowLeft, ArrowRight, ArrowUpRight, Loader2, Package, Star, Users } from "lucide-react";
import { useGetProductFocusBoardQuery } from "../../../redux/features/product";
import { CONTENT_ITEMS } from "./product_detail/ProductFocusCard";
import { LEVEL, NEXT_ACTIONS, ScoreParts, ScoreRing } from "./product_detail/ReadinessScore";

/**
 * Product command center, phase 4: the weekly focus board.
 * All pinned focus products, lowest readiness score first, with what to do next, stock,
 * campaign and this week's orders vs last week (week = Saturday–Friday).
 */

const bn = (n) => Number(n || 0).toLocaleString("bn-BD");
const day = (d) => new Date(`${d}T00:00:00`).toLocaleDateString("bn-BD", { day: "numeric", month: "short" });
const shiftWeek = (from, weeks) => {
  const d = new Date(`${from}T00:00:00`);
  d.setDate(d.getDate() + weeks * 7);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

function Trend({ now, before }) {
  if (!now && !before) return <span className="text-[11px] text-gray-400">—</span>;
  if (now === before) return <span className="text-[11px] text-gray-500">গত সপ্তাহের সমান</span>;
  const up = now > before;
  const Icon = up ? ArrowUpRight : ArrowDownRight;
  return (
    <span className={`inline-flex items-center gap-0.5 text-[11px] font-semibold ${up ? "text-green-700" : "text-red-600"}`}>
      <Icon className="h-3 w-3" />গত সপ্তাহে {bn(before)}
    </span>
  );
}

function Stat({ label, value, sub }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-3">
      <div className="text-[11px] font-semibold text-gray-500">{label}</div>
      <div className="mt-0.5 text-xl font-extrabold text-gray-900">{value}</div>
      {sub && <div className="mt-0.5">{sub}</div>}
    </div>
  );
}

export default function AdminProductFocusBoard() {
  const [date, setDate] = useState("");
  const { data, isLoading, isFetching, isError, refetch } = useGetProductFocusBoardQuery(date, { refetchOnMountOrArgChange: true });
  const b = data?.data;

  return (
    <div className="mx-auto max-w-7xl space-y-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link to="/admin-panel/products" className="inline-flex items-center gap-1 text-xs font-semibold text-gray-500 hover:text-gray-800">
            <ArrowLeft className="h-3.5 w-3.5" />প্রোডাক্ট লিস্ট
          </Link>
          <h1 className="mt-1 flex items-center gap-2 text-xl font-extrabold text-gray-900">
            <Star className="h-5 w-5 fill-amber-400 text-amber-400" />ফোকাস বোর্ড
          </h1>
          <p className="text-xs text-gray-500">যেসব প্রোডাক্ট এখন পুশ করা হচ্ছে — কম স্কোর আগে, যাতে কোথায় কাজ বাকি সহজে দেখা যায়।</p>
        </div>
        {b && (
          <div className="flex items-center gap-1 rounded-xl border border-gray-200 bg-white p-1">
            <button type="button" onClick={() => setDate(shiftWeek(b.week.from, -1))} aria-label="আগের সপ্তাহ" className="rounded-lg p-2 text-gray-600 hover:bg-gray-100"><ArrowLeft className="h-4 w-4" /></button>
            <span className="px-2 text-sm font-bold text-gray-800">
              {day(b.week.from)} – {day(b.week.to)}{b.week.is_current && <span className="ml-1 rounded bg-amber-100 px-1.5 text-[10px] text-amber-800">এই সপ্তাহ</span>}
            </span>
            <button type="button" disabled={b.week.is_current} onClick={() => setDate(shiftWeek(b.week.from, 1))} aria-label="পরের সপ্তাহ"
              className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 disabled:opacity-30"><ArrowRight className="h-4 w-4" /></button>
            {isFetching && <Loader2 className="mr-1 h-4 w-4 animate-spin text-gray-400" />}
          </div>
        )}
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-gray-400" /></div>
      ) : isError || !b ? (
        <div className="rounded-xl border border-gray-200 bg-white p-6 text-sm text-gray-500">বোর্ড লোড করা যায়নি। <button type="button" onClick={refetch} className="font-semibold text-red-600 hover:underline">আবার চেষ্টা করুন</button></div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
            <Stat label="ফোকাস প্রোডাক্ট" value={bn(b.summary.products)} sub={<span className="text-[11px] text-gray-500">{bn(b.summary.ready)}টি রেডি · {bn(b.summary.needs_work)}টিতে কাজ বাকি</span>} />
            <Stat label="গড় স্কোর" value={`${bn(b.summary.avg_score)}%`} />
            <Stat label="এই সপ্তাহের অর্ডার" value={bn(b.summary.orders_this_week)} sub={<Trend now={b.summary.orders_this_week} before={b.summary.orders_last_week} />} />
            <Stat label="অ্যাড চালাচ্ছে" value={`${bn(b.summary.running_dropshippers)} জন`} />
            <Stat label="বাকি কনটেন্ট" value={bn(b.summary.content_pending)} />
          </div>

          {b.products.length === 0 ? (
            <div className="rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center text-sm text-gray-500">
              এখনো কোনো ফোকাস প্রোডাক্ট নেই। প্রোডাক্ট লিস্টে ⭐ চাপুন বা প্রোডাক্ট পেজে “ফোকাস প্রোডাক্ট” চালু করুন।
            </div>
          ) : (
            <ul className="grid grid-cols-1 gap-3 lg:grid-cols-2">
              {b.products.map((p) => {
                const l = LEVEL[p.level] || LEVEL.needs_work;
                return (
                  <li key={p.id} className="rounded-xl border border-gray-200 bg-white p-4">
                    <div className="flex items-start gap-3">
                      {p.image
                        ? <img src={p.image} alt="" className="h-14 w-14 shrink-0 rounded-lg object-cover ring-1 ring-gray-200" />
                        : <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-gray-100"><Package className="h-6 w-6 text-gray-400" /></div>}
                      <div className="min-w-0 flex-1">
                        <Link to={`/admin-panel/products/${p.id}`} className="line-clamp-2 font-bold text-gray-900 hover:text-red-600">{p.name}</Link>
                        <div className="mt-0.5 text-[11px] text-gray-500">
                          #{p.id} · ৳{bn(p.admin_price)}{p.pinned_by ? ` · ${p.pinned_by}` : ""}
                        </div>
                        <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${l.chip}`}>{l.label}</span>
                      </div>
                      <ScoreRing score={p.score} level={p.level} size={56} />
                    </div>

                    <div className="mt-3"><ScoreParts parts={p.parts} compact /></div>

                    <div className="mt-3 grid grid-cols-3 gap-2 rounded-lg bg-gray-50 p-2 text-center">
                      <div>
                        <div className="text-sm font-extrabold text-gray-900">{bn(p.orders_this_week)}</div>
                        <div className="text-[10px] text-gray-500">এই সপ্তাহে অর্ডার</div>
                        <Trend now={p.orders_this_week} before={p.orders_last_week} />
                      </div>
                      <div>
                        <div className={`text-sm font-extrabold ${p.stock.current <= 0 ? "text-red-600" : p.stock.is_low || p.stock.shortfall ? "text-amber-700" : "text-gray-900"}`}>{bn(p.stock.current)}</div>
                        <div className="text-[10px] text-gray-500">স্টক</div>
                        {p.stock.shortfall > 0 && <div className="text-[10px] font-semibold text-amber-700">{bn(p.stock.shortfall)} পিস কম</div>}
                      </div>
                      <div>
                        <div className="inline-flex items-center gap-1 text-sm font-extrabold text-gray-900"><Users className="h-3.5 w-3.5 text-gray-400" />{bn(p.campaign.running)}/{bn(p.campaign.dropshippers)}</div>
                        <div className="text-[10px] text-gray-500">অ্যাড চালাচ্ছে</div>
                        {p.campaign.orders > 0 && <div className="text-[10px] font-semibold text-green-700">ক্যাম্পেইনে {bn(p.campaign.orders)}টি অর্ডার</div>}
                      </div>
                    </div>

                    {p.next.length > 0 && (
                      <ul className="mt-3 space-y-1">
                        {p.next.map((k) => (
                          <li key={k} className="text-xs text-gray-700">
                            → {NEXT_ACTIONS[k] || k}
                            {k === "content" && p.content_missing.length > 0 && (
                              <span className="text-gray-500"> ({p.content_missing.map((m) => CONTENT_ITEMS[m]?.label || m).join(", ")})</span>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                    <div className="mt-3 border-t border-gray-100 pt-2 text-right">
                      <Link to={`/admin-panel/products/${p.id}`} className="inline-flex items-center gap-1 text-xs font-bold text-red-600 hover:underline">প্রোডাক্ট খুলুন <ArrowRight className="h-3.5 w-3.5" /></Link>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
