/* eslint-disable react/prop-types */
import { useMemo, useState } from "react";
import { Loader2, SlidersHorizontal, Table2, Trophy } from "lucide-react";
import { toast } from "sonner";
import { useGetActivityPointsQuery, useSaveActivityPointsMutation } from "../../../redux/features/report";
import { SECTIONS, activityName, bdToday, fmtDate, num, shiftDate } from "./activityReportText";

/**
 * Which day was better? Every activity gives points (an order 5, a product opened 1 ...) and each
 * day gets one total. Click a day to open it in the report below. The points can be changed here;
 * all days are counted again with the new points.
 */

const RANGES = [14, 30, 90];

const dayText = (day, lang, opts = { day: "numeric", month: "short" }) => fmtDate(`${day}T12:00:00+06:00`, lang, opts);

const topActivities = (activities, count) => Object.entries(activities || {}).sort((a, b) => b[1] - a[1]).slice(0, count);

const Tile = ({ label, value, note, icon: Icon }) => (
  <div className="rounded-lg border border-gray-200 px-3 py-2">
    <p className="flex items-center gap-1 text-xs text-gray-500">{Icon ? <Icon className="h-3.5 w-3.5" /> : null}{label}</p>
    <p className="text-xl font-black text-gray-900">{value}</p>
    <p className="text-xs text-gray-500">{note}</p>
  </div>
);

const PointsEditor = ({ table, lang, onClose }) => {
  const bn = lang === "bn";
  const rows = table.filter((r) => r.editable);
  const [values, setValues] = useState(() => Object.fromEntries(rows.map((r) => [r.key, String(r.points)])));
  const [save, { isLoading }] = useSaveActivityPointsMutation();
  const bad = rows.some((r) => !/^\d{1,3}$/.test(values[r.key]) || Number(values[r.key]) > 100);

  const submit = async (e) => {
    e.preventDefault();
    try {
      await save({ points: Object.fromEntries(rows.map((r) => [r.key, Number(values[r.key])])) }).unwrap();
      toast.success(bn ? "পয়েন্ট সেভ হয়েছে, সব দিন নতুন করে গোনা হলো" : "Points saved. Every day is counted again.");
      onClose();
    } catch (err) {
      toast.error(err?.status === 403 ? (bn ? "শুধু অ্যাডমিন পয়েন্ট বদলাতে পারবেন" : "Only an admin can change the points") : bn ? "সেভ হয়নি" : "Couldn't save");
    }
  };

  return (
    <form onSubmit={submit} className="mt-4 rounded-lg border border-gray-200 bg-gray-50 p-3">
      <p className="text-sm font-bold text-gray-900">{bn ? "কোন কাজে কত পয়েন্ট" : "Points for each activity"}</p>
      <p className="mb-3 text-xs text-gray-500">
        {bn
          ? "০ দিলে সেই কাজের পয়েন্ট নেই। বদলালে আগের দিনগুলোও নতুন পয়েন্টে গোনা হবে। টিম মেম্বাররা পয়েন্ট পান না।"
          : "0 means no points. After a change, past days are counted with the new points too. Team members give no points."}
      </p>
      {SECTIONS.map((s) => (
        <div key={s.key} className="mb-3">
          <p className="mb-1 text-xs font-bold text-gray-700">{s[lang]}</p>
          <div className="grid grid-cols-1 gap-x-6 gap-y-1 sm:grid-cols-2">
            {rows.filter((r) => r.section === s.key).map((r) => (
              <label key={r.key} className="flex items-center justify-between gap-2 text-sm text-gray-800">
                <span className="min-w-0">
                  {activityName(r.key, lang)}
                  {r.daily_limit ? <span className="text-xs text-gray-500"> · {bn ? `একজনের দিনে সর্বোচ্চ ${num(r.daily_limit, lang)} বার` : `max ${r.daily_limit} per person a day`}</span> : null}
                </span>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={values[r.key]}
                  onChange={(e) => setValues((v) => ({ ...v, [r.key]: e.target.value }))}
                  className="w-16 shrink-0 rounded-md border border-gray-300 bg-white px-2 py-1 text-right text-sm tabular-nums"
                />
              </label>
            ))}
          </div>
        </div>
      ))}
      <div className="flex flex-wrap items-center gap-2">
        <button type="submit" disabled={isLoading || bad} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-50">
          {isLoading ? (bn ? "সেভ হচ্ছে…" : "Saving…") : bn ? "সেভ করুন" : "Save"}
        </button>
        <button type="button" onClick={() => setValues(Object.fromEntries(rows.map((r) => [r.key, String(r.default)])))} className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-semibold text-gray-700">
          {bn ? "শুরুর পয়েন্ট" : "Starting points"}
        </button>
        <button type="button" onClick={onClose} className="px-2 py-2 text-sm font-semibold text-gray-600">{bn ? "বাতিল" : "Cancel"}</button>
        {bad && <span className="text-xs text-rose-600">{bn ? "০ থেকে ১০০-এর মধ্যে সংখ্যা দিন" : "Use whole numbers from 0 to 100"}</span>}
      </div>
    </form>
  );
};

const DailyPoints = ({ lang, selected, onSelect }) => {
  const bn = lang === "bn";
  const [range, setRange] = useState(30);
  const [hover, setHover] = useState(null);
  const [showTable, setShowTable] = useState(false);
  const [editing, setEditing] = useState(false);
  const today = bdToday();
  const from = new Date(new Date(`${today}T00:00:00Z`).getTime() - (range - 1) * 864e5).toISOString().slice(0, 10);
  const { data: res, isFetching, isError, refetch } = useGetActivityPointsQuery({ from, to: today });
  const data = res?.data;
  const days = useMemo(() => data?.days || [], [data]);

  const { best, average, max, yesterday } = useMemo(() => {
    const full = days.filter((d) => d.day !== data?.today); // today is not over yet
    const top = days.reduce((b, d) => (d.points > (b?.points || 0) ? d : b), null);
    return {
      best: top,
      average: full.length ? Math.round(full.reduce((s, d) => s + d.points, 0) / full.length) : 0,
      max: Math.max(1, top?.points || 0),
      yesterday: days.find((d) => d.day === shiftDate(data?.today || bdToday(), "day", -1)),
    };
  }, [days, data]);

  const now = days.find((d) => d.day === data?.today);
  const shown = days.find((d) => d.day === (hover || selected)) || now;
  const compare = (d) => {
    if (!d || !average) return "";
    const diff = Math.round(((d.points - average) / average) * 100);
    if (!diff) return bn ? "গড়ের সমান" : "same as the average";
    return bn ? `গড়ের চেয়ে ${num(Math.abs(diff), lang)}% ${diff > 0 ? "বেশি" : "কম"}` : `${Math.abs(diff)}% ${diff > 0 ? "above" : "below"} the average`;
  };
  const labelStep = Math.ceil(days.length / 6);

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-gray-900">{bn ? "প্রতিদিনের মোট পয়েন্ট" : "Total points per day"}</h2>
          <p className="text-xs text-gray-500">{bn ? "পয়েন্ট যত বেশি, দিনটা তত ভালো। কোনো দিনে ক্লিক করলে নিচে সেই দিনের হিসাব দেখাবে।" : "More points, better day. Click a day to see it below."}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-lg bg-gray-100 p-0.5">
            {RANGES.map((r) => (
              <button key={r} type="button" onClick={() => setRange(r)} aria-pressed={range === r} className={`rounded-md px-2.5 py-1 text-xs font-bold ${range === r ? "bg-white text-blue-700 shadow-sm" : "text-gray-600"}`}>
                {num(r, lang)} {bn ? "দিন" : "days"}
              </button>
            ))}
          </div>
          <button type="button" onClick={() => setShowTable((v) => !v)} aria-pressed={showTable} className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs font-bold text-gray-700 hover:border-blue-400">
            <Table2 className="h-3.5 w-3.5" /> {showTable ? (bn ? "চার্ট" : "Chart") : bn ? "টেবিল" : "Table"}
          </button>
          <button type="button" onClick={() => setEditing((v) => !v)} disabled={!data} aria-expanded={editing} className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs font-bold text-gray-700 hover:border-blue-400 disabled:opacity-50">
            <SlidersHorizontal className="h-3.5 w-3.5" /> {bn ? "পয়েন্ট ঠিক করুন" : "Set points"}
          </button>
        </div>
      </div>

      {isError ? (
        <p className="py-8 text-center text-sm text-rose-600">
          {bn ? "পয়েন্ট আনা যায়নি।" : "Couldn't load the points."}{" "}
          <button type="button" onClick={refetch} className="font-bold underline">{bn ? "আবার চেষ্টা করুন" : "Try again"}</button>
        </p>
      ) : !data ? (
        <div className="flex items-center gap-2 py-10 text-sm text-gray-500"><Loader2 className="h-4 w-4 animate-spin" /> {bn ? "লোড হচ্ছে…" : "Loading…"}</div>
      ) : (
        <div className={isFetching ? "opacity-60" : ""}>
          <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Tile label={bn ? "আজ (এখন পর্যন্ত)" : "Today so far"} value={num(now?.points, lang)} note={bn ? `${num(now?.people, lang)} জন সক্রিয়` : `${num(now?.people, lang)} people active`} />
            <Tile label={bn ? "গতকাল" : "Yesterday"} value={num(yesterday?.points, lang)} note={compare(yesterday)} />
            <Tile label={bn ? "সেরা দিন" : "Best day"} icon={Trophy} value={num(best?.points, lang)} note={best ? dayText(best.day, lang, { weekday: "short", day: "numeric", month: "short" }) : "—"} />
            <Tile label={bn ? "দিনে গড়" : "Average per day"} value={num(average, lang)} note={bn ? "চার্টের ড্যাশ লাইন, আজ বাদে" : "dashed line, without today"} />
          </div>

          {showTable ? (
            <div className="max-h-96 overflow-auto rounded-lg border border-gray-200">
              <table className="w-full min-w-[560px] text-sm">
                <thead className="sticky top-0 bg-gray-50 text-left text-xs text-gray-500">
                  <tr>
                    <th className="px-3 py-2">{bn ? "দিন" : "Day"}</th>
                    <th className="px-3 py-2 text-right">{bn ? "পয়েন্ট" : "Points"}</th>
                    <th className="px-3 py-2 text-right">{bn ? "সক্রিয়" : "Active"}</th>
                    <th className="px-3 py-2 text-right">{bn ? "অর্ডার" : "Orders"}</th>
                    <th className="px-3 py-2 text-right">{bn ? "রেজিস্ট্রেশন" : "Registered"}</th>
                    <th className="px-3 py-2">{bn ? "বেশি পয়েন্ট এসেছে" : "Most points from"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {[...days].reverse().map((d) => (
                    <tr key={d.day} className={d.day === selected ? "bg-blue-50" : ""}>
                      <td className="whitespace-nowrap px-3 py-2">
                        <button type="button" onClick={() => onSelect(d.day)} className="font-semibold text-blue-700 hover:underline">{dayText(d.day, lang, { weekday: "short", day: "numeric", month: "short" })}</button>
                      </td>
                      <td className="px-3 py-2 text-right font-bold tabular-nums text-gray-900">{num(d.points, lang)}</td>
                      <td className="px-3 py-2 text-right tabular-nums">{num(d.people, lang)}</td>
                      <td className="px-3 py-2 text-right tabular-nums">{num(d.orders, lang)}</td>
                      <td className="px-3 py-2 text-right tabular-nums">{num(d.registrations, lang)}</td>
                      <td className="px-3 py-2 text-xs text-gray-600">{topActivities(d.activities, 2).map(([k, p]) => `${activityName(k, lang)} ${num(p, lang)}`).join(", ") || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <>
              <div className="relative h-40 border-b border-gray-300" onMouseLeave={() => setHover(null)}>
                {average > 0 && (
                  <div className="pointer-events-none absolute inset-x-0 z-10 border-t border-dashed border-gray-400" style={{ bottom: `${(average / max) * 90}%` }} />
                )}
                <div className="flex h-full items-end gap-[2px]">
                  {days.map((d) => (
                    <button
                      key={d.day}
                      type="button"
                      onClick={() => onSelect(d.day)}
                      onMouseEnter={() => setHover(d.day)}
                      onFocus={() => setHover(d.day)}
                      onBlur={() => setHover(null)}
                      aria-label={`${dayText(d.day, lang)}: ${num(d.points, lang)} ${bn ? "পয়েন্ট" : "points"}`}
                      className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end"
                    >
                      {d.day === best?.day && <span className="text-[11px] font-bold leading-4 text-gray-800">{num(d.points, lang)}</span>}
                      <span
                        className={`block w-full max-w-6 rounded-t ${d.day === selected ? "bg-blue-900" : d.day === data.today ? "bg-blue-300 group-hover:bg-blue-400" : "bg-blue-600 group-hover:bg-blue-700"}`}
                        style={{ height: d.points ? `max(2px, ${(d.points / max) * 90}%)` : 0 }}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-1 flex gap-[2px] text-[11px] text-gray-500" aria-hidden="true">
                {days.map((d, i) => (
                  <span key={d.day} className="relative h-4 min-w-0 flex-1">
                    {(days.length - 1 - i) % labelStep === 0 && (
                      <span className={`absolute top-0 whitespace-nowrap ${i === days.length - 1 ? "right-0" : i === 0 ? "left-0" : "left-1/2 -translate-x-1/2"}`}>{dayText(d.day, lang)}</span>
                    )}
                  </span>
                ))}
              </div>
              {/* What the pointed (or chosen) day is made of. A fixed place instead of a floating box: works on phones too. */}
              {shown && (
                <div className="mt-3 min-h-[4.5rem] rounded-lg bg-gray-50 px-3 py-2 text-sm text-gray-700" aria-live="polite">
                  <p>
                    <b className="text-gray-900">{dayText(shown.day, lang, { weekday: "long", day: "numeric", month: "long" })}: {num(shown.points, lang)} {bn ? "পয়েন্ট" : "points"}</b>
                    {shown.day !== data.today && compare(shown) ? ` · ${compare(shown)}` : ""}
                  </p>
                  <p className="text-xs text-gray-600">
                    {bn
                      ? `${num(shown.people, lang)} জন সক্রিয় · ${num(shown.orders, lang)}টি অর্ডার · ${num(shown.registrations, lang)} জন রেজিস্ট্রেশন`
                      : `${shown.people} active · ${shown.orders} orders · ${shown.registrations} registered`}
                  </p>
                  <p className="text-xs text-gray-600">{topActivities(shown.activities, 4).map(([k, p]) => `${activityName(k, lang)} ${num(p, lang)}`).join(" · ")}</p>
                </div>
              )}
            </>
          )}

          {data.visits_since && data.visits_since > from && (
            <p className="mt-2 text-xs text-gray-500">
              {bn
                ? `ওয়েবসাইট ভিজিটর ও কার্টের পুরো হিসাব ${dayText(data.visits_since, lang)} থেকে শুরু, তাই তার আগের দিনে পয়েন্ট কিছুটা কম দেখাবে।`
                : `Website visitors and all cart adds are recorded from ${dayText(data.visits_since, lang)}, so earlier days show a little fewer points.`}
            </p>
          )}
        </div>
      )}

      {editing && data && <PointsEditor key={data.table.map((r) => r.points).join()} table={data.table} lang={lang} onClose={() => setEditing(false)} />}
    </section>
  );
};

export default DailyPoints;
