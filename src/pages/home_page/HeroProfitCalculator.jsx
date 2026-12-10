import { useId, useState } from "react";
import { Sparkles, TrendingUp } from "lucide-react";
import { JOURNEY_STATIONS } from "../reseller_panel/overview/ResellerJourney";
import { formatProductNumber } from "./homeProductUtils";

const DAYS_PER_MONTH = 30;
const MILESTONES = JOURNEY_STATIONS.filter((station) => !station.rest && station.at > 0);

// The highest journey station a reseller reaches with this many delivered orders.
function stationFor(orders) {
  return MILESTONES.filter((station) => station.at <= orders).at(-1) ?? MILESTONES[0];
}

export default function HeroProfitCalculator() {
  const id = useId();
  const [ordersPerDay, setOrdersPerDay] = useState(5);
  const [margin, setMargin] = useState(250);

  const monthlyOrders = ordersPerDay * DAYS_PER_MONTH;
  const monthlyIncome = monthlyOrders * margin;
  const station = stationFor(monthlyOrders);

  return (
    <div lang="bn" className="rounded-2xl border border-slate-200/90 bg-white p-5 text-left text-slate-900 shadow-xl shadow-black/20 sm:p-6">
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
            <TrendingUp className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900">AI প্রফিট ক্যালকুলেটর</h2>
            <p className="text-xs text-slate-500">প্রতিদিন কয়টি অর্ডার করলে কত আয়?</p>
          </div>
        </div>
        <span lang="en" className="shrink-0 rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700">Live Preview</span>
      </div>

      <div className="mt-5 space-y-4">
        <div>
          <div className="mb-1.5 flex justify-between text-xs font-semibold text-slate-700">
            <label htmlFor={`${id}-orders`}>দৈনিক ডেলিভারি অর্ডার</label>
            <span className="text-blue-600" aria-hidden="true">{formatProductNumber(ordersPerDay)} টি / দিন</span>
          </div>
          <input
            id={`${id}-orders`}
            type="range"
            min="1"
            max="30"
            value={ordersPerDay}
            aria-valuetext={`দিনে ${ordersPerDay}টি অর্ডার`}
            onChange={(event) => setOrdersPerDay(Number(event.target.value))}
            className="w-full cursor-pointer accent-blue-600"
          />
        </div>

        <div>
          <div className="mb-1.5 flex justify-between text-xs font-semibold text-slate-700">
            <label htmlFor={`${id}-margin`}>প্রতি অর্ডারে গড় লাভ</label>
            <span className="text-emerald-600" aria-hidden="true">৳{formatProductNumber(margin)}</span>
          </div>
          <input
            id={`${id}-margin`}
            type="range"
            min="100"
            max="600"
            step="50"
            value={margin}
            aria-valuetext={`${margin} টাকা`}
            onChange={(event) => setMargin(Number(event.target.value))}
            className="w-full cursor-pointer accent-emerald-600"
          />
        </div>

        <div className="rounded-xl bg-slate-900 p-4 text-white" aria-live="polite">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-slate-400">সম্ভাব্য মাসিক আয়</p>
              <p className="mt-0.5 text-2xl font-bold text-emerald-400">৳{formatProductNumber(monthlyIncome)}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-400">স্টেশন আনলক</p>
              <p className="mt-0.5 text-sm font-semibold text-blue-300">
                {formatProductNumber(station.at)}+ অর্ডার ({station.short})
              </p>
            </div>
          </div>
          <p className="mt-2 text-[11px] text-slate-400">মাসে {formatProductNumber(monthlyOrders)}টি ডেলিভারি ধরে হিসাব।</p>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2.5 rounded-xl bg-blue-50/70 px-3.5 py-2.5 text-xs text-slate-700">
        <Sparkles className="h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
        <span><strong>AI ইনসাইট:</strong> এই সপ্তাহে গ্যাজেট ও হোম-ডেকোর পণ্যে ৯৮% ডেলিভারি সাকসেস।</span>
      </div>
    </div>
  );
}
