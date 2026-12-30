/* eslint-disable react/prop-types */
import { useMemo, useState } from "react";
import { Loader2, Table2 } from "lucide-react";
import { useGetActivityHoursQuery } from "../../../redux/features/report";
import { activityName, hourText, num } from "./activityReportText";

/**
 * One day hour by hour: when were people busy? Click an hour and the report below shows only that
 * hour; click it again for the whole day. The points of the hours add up to the points of the day.
 */

const top = (activities, count) => Object.entries(activities || {}).sort((a, b) => b[1] - a[1]).slice(0, count);

const HourlyActivity = ({ date, lang, hour, onSelect }) => {
  const bn = lang === "bn";
  const [hover, setHover] = useState(null);
  const [showTable, setShowTable] = useState(false);
  const { currentData: res, isFetching, isError, refetch } = useGetActivityHoursQuery({ date });
  const data = res?.data;
  const hours = useMemo(() => data?.hours || [], [data]);
  const best = useMemo(() => hours.reduce((b, h) => (h.points > (b?.points || 0) ? h : b), null), [hours]);
  const max = Math.max(1, best?.points || 0);
  const now = data?.current_hour ?? null;
  const later = (h) => now !== null && h > now; // has not happened yet
  const shown = hours[hover ?? hour ?? best?.hour];
  const pick = (h) => onSelect(h === hour ? null : h);

  const details = (h) =>
    bn
      ? `${num(h.people, lang)} জন সক্রিয় · ${num(h.orders, lang)}টি অর্ডার · ${num(h.registrations, lang)} জন রেজিস্ট্রেশন`
      : `${h.people} active · ${h.orders} ${h.orders === 1 ? "order" : "orders"} · ${h.registrations} registered`;

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-4 sm:p-5">
      <div className="mb-3 flex items-start justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-gray-900">{bn ? "ঘণ্টা অনুযায়ী" : "Hour by hour"}</h2>
          <p className="text-xs text-gray-500">{bn ? "কোনো ঘণ্টায় ক্লিক করলে নিচে শুধু সেই ঘণ্টার হিসাব দেখাবে।" : "Click an hour to see only that hour below."}</p>
        </div>
        <button type="button" onClick={() => setShowTable((v) => !v)} aria-pressed={showTable} className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs font-bold text-gray-700 hover:border-blue-400">
          <Table2 className="h-3.5 w-3.5" /> {showTable ? (bn ? "চার্ট" : "Chart") : bn ? "টেবিল" : "Table"}
        </button>
      </div>

      {isError ? (
        <p className="py-6 text-center text-sm text-rose-600">
          {bn ? "ঘণ্টার হিসাব আনা যায়নি।" : "Couldn't load the hours."}{" "}
          <button type="button" onClick={refetch} className="font-bold underline">{bn ? "আবার চেষ্টা করুন" : "Try again"}</button>
        </p>
      ) : !data ? (
        <div className="flex h-40 items-center gap-2 text-sm text-gray-500"><Loader2 className="h-4 w-4 animate-spin" /> {bn ? "লোড হচ্ছে…" : "Loading…"}</div>
      ) : (
        <div className={isFetching ? "opacity-60" : ""}>
          {showTable ? (
            <div className="max-h-96 overflow-auto rounded-lg border border-gray-200">
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-gray-50 text-left text-xs text-gray-500">
                  <tr>
                    <th className="px-2 py-2 sm:px-3">{bn ? "সময়" : "Time"}</th>
                    <th className="px-2 py-2 text-right">{bn ? "পয়েন্ট" : "Points"}</th>
                    <th className="px-2 py-2 text-right">{bn ? "সক্রিয়" : "Active"}</th>
                    <th className="px-2 py-2 text-right">{bn ? "অর্ডার" : "Orders"}</th>
                    <th className="hidden px-3 py-2 text-right sm:table-cell">{bn ? "রেজিস্ট্রেশন" : "Registered"}</th>
                    <th className="hidden px-3 py-2 sm:table-cell">{bn ? "বেশি পয়েন্ট এসেছে" : "Most points from"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {hours.filter((h) => !later(h.hour)).map((h) => (
                    <tr key={h.hour} className={h.hour === hour ? "bg-blue-50" : ""}>
                      <td className="px-2 py-2 sm:whitespace-nowrap sm:px-3">
                        <button type="button" onClick={() => pick(h.hour)} aria-pressed={h.hour === hour} className="text-left font-semibold text-blue-700 hover:underline">{hourText(h.hour, lang)}</button>
                      </td>
                      <td className="px-2 py-2 text-right font-bold tabular-nums text-gray-900">{num(h.points, lang)}</td>
                      <td className="px-2 py-2 text-right tabular-nums">{num(h.people, lang)}</td>
                      <td className="px-2 py-2 text-right tabular-nums">{num(h.orders, lang)}</td>
                      <td className="hidden px-3 py-2 text-right tabular-nums sm:table-cell">{num(h.registrations, lang)}</td>
                      <td className="hidden px-3 py-2 text-xs text-gray-600 sm:table-cell">{top(h.activities, 2).map(([k, p]) => `${activityName(k, lang)} ${num(p, lang)}`).join(", ") || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <>
              <div className="flex h-36 items-end gap-[2px] border-b border-gray-300" onMouseLeave={() => setHover(null)}>
                {hours.map((h) => (
                  <button
                    key={h.hour}
                    type="button"
                    disabled={later(h.hour)}
                    onClick={() => pick(h.hour)}
                    onMouseEnter={() => setHover(h.hour)}
                    onFocus={() => setHover(h.hour)}
                    onBlur={() => setHover(null)}
                    aria-pressed={h.hour === hour}
                    aria-label={`${hourText(h.hour, lang)}: ${num(h.points, lang)} ${bn ? "পয়েন্ট" : "points"}`}
                    className={`group flex h-full min-w-0 flex-1 flex-col items-center justify-end rounded-t ${h.hour === hour ? "bg-blue-50" : "enabled:hover:bg-gray-50"}`}
                  >
                    {h.hour === best?.hour && <span className="whitespace-nowrap text-[11px] font-bold leading-4 text-gray-800">{num(h.points, lang)}</span>}
                    <span
                      className={`block w-full max-w-7 rounded-t ${h.hour === hour ? "bg-blue-900" : h.hour === now ? "bg-blue-300 group-hover:bg-blue-400" : "bg-blue-600 group-hover:bg-blue-700"}`}
                      style={{ height: h.points ? `max(2px, ${(h.points / max) * 86}%)` : 0 }}
                    />
                  </button>
                ))}
              </div>
              <div className="mt-1 flex gap-[2px] text-[11px] text-gray-500" aria-hidden="true">
                {hours.map((h) => (
                  <span key={h.hour} className="relative h-4 min-w-0 flex-1">
                    {h.hour % 6 === 0 && <span className="absolute left-0 top-0 whitespace-nowrap">{hourText(h.hour, lang, true)}</span>}
                  </span>
                ))}
              </div>
              <div className="mt-3 min-h-[4.5rem] rounded-lg bg-gray-50 px-3 py-2 text-sm text-gray-700" aria-live="polite">
                {shown ? (
                  <>
                    <p>
                      <b className="text-gray-900">{hourText(shown.hour, lang)}: {num(shown.points, lang)} {bn ? "পয়েন্ট" : "points"}</b>
                      {shown.hour === now ? (bn ? " · এখন চলছে" : " · running now") : shown.hour === best?.hour ? (bn ? " · সবচেয়ে ব্যস্ত" : " · busiest") : ""}
                    </p>
                    <p className="text-xs text-gray-600">{details(shown)}</p>
                    <p className="text-xs text-gray-600">{top(shown.activities, 4).map(([k, p]) => `${activityName(k, lang)} ${num(p, lang)}`).join(" · ")}</p>
                  </>
                ) : (
                  <p>{bn ? "এই দিনে কোনো পয়েন্ট নেই।" : "No points on this day."}</p>
                )}
              </div>
            </>
          )}
          {data.panel_without_hour && (
            <p className="mt-2 text-xs text-gray-500">
              {bn
                ? "৯০ দিনের বেশি পুরনো দিনে প্যানেলের বাটন ক্লিকের সময় রাখা হয় না, তাই সেগুলো ঘণ্টার হিসাবে নেই।"
                : "For days older than 90 days the time of panel button clicks is not kept, so the hours leave them out."}
            </p>
          )}
        </div>
      )}
    </section>
  );
};

export default HourlyActivity;
