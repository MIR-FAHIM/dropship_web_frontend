import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Activity, ChevronDown, ChevronLeft, ChevronRight, Copy, Check, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useGetActivityHoursQuery, useGetActivityReportQuery, useGetActivityReportUsersQuery } from "../../../redux/features/report";
import DropshipperLink from "../../../components/shared/DropshipperLink";
import DailyPoints from "./DailyPoints";
import HourlyActivity from "./HourlyActivity";

import { bdToday, hourText, shiftDate, periodStart, fmtDateTime, PERIODS, TYPE_ORDER, TYPE_LABEL, SECTIONS, num, sentence, periodTitle, HighlightedSentence } from "./activityReportText";

// ---------- who did it ----------
const TypeBadge = ({ type, lang }) => {
  const label = lang === "bn" ? TYPE_LABEL.bn[type] : (Array.isArray(TYPE_LABEL.en[type]) ? TYPE_LABEL.en[type][0] : TYPE_LABEL.en[type]);
  return <span className="inline-block rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-semibold text-gray-600">{label || type}</span>;
};

const LEAD_KEYS = ["dropshipper_leads", "supplier_leads"];

const PeoplePanel = ({ line, period, date, hour, lang }) => {
  const isLead = LEAD_KEYS.includes(line.key);
  const types = [...TYPE_ORDER, "guest"].filter((t) => (line.by_type?.[t]?.events || 0) > 0);
  const [userType, setUserType] = useState("");
  const { data, isFetching, isError } = useGetActivityReportUsersQuery({ key: line.key, period, date, ...(hour === null ? {} : { hour }), ...(userType ? { user_type: userType } : {}) });
  const rows = data?.data?.rows || [];
  const bn = lang === "bn";

  return (
    <div className="mt-2 rounded-lg border border-gray-200 bg-gray-50 p-3">
      {line.points_each > 0 && (
        <p className="mb-2 text-xs text-gray-500">
          {bn
            ? `প্রতিবার ${num(line.points_each, lang)} পয়েন্ট${line.daily_limit ? `, একজনের দিনে সর্বোচ্চ ${num(line.daily_limit, lang)} বার গোনা হয়` : ""}। টিম মেম্বাররা পয়েন্ট পান না।`
            : `${line.points_each} ${line.points_each === 1 ? "point" : "points"} each time${line.daily_limit ? `, at most ${line.daily_limit} per person per day` : ""}. Team members give no points.`}
        </p>
      )}
      {types.length > 1 && (
        <div className="mb-2 flex flex-wrap gap-1.5">
          {["", ...types].map((t) => (
            <button
              key={t || "all"}
              type="button"
              onClick={() => setUserType(t)}
              className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${userType === t ? "border-blue-600 bg-blue-600 text-white" : "border-gray-300 bg-white text-gray-600 hover:border-blue-400"}`}
            >
              {t ? (bn ? TYPE_LABEL.bn[t] : Array.isArray(TYPE_LABEL.en[t]) ? TYPE_LABEL.en[t][1] : TYPE_LABEL.en[t]) : bn ? "সবাই" : "All"}
            </button>
          ))}
        </div>
      )}

      {isFetching ? (
        <div className="flex items-center gap-2 py-3 text-sm text-gray-500"><Loader2 className="h-4 w-4 animate-spin" /> {bn ? "লোড হচ্ছে…" : "Loading…"}</div>
      ) : isError ? (
        <p className="py-3 text-sm text-rose-600">{bn ? "তালিকা আনা যায়নি" : "Couldn't load the list"}</p>
      ) : !rows.length ? (
        <p className="py-3 text-sm text-gray-500">{bn ? "কেউ নেই" : "No one"}</p>
      ) : (
        <ul className="divide-y divide-gray-200">
          {rows.map((r, i) => (
            <li key={`${r.user_id ?? "g"}-${i}`} className="flex flex-col gap-0.5 py-2 sm:flex-row sm:items-center sm:gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-gray-900">
                    {r.user_id ? (
                      <DropshipperLink id={r.user_id} userType={r.user_type}>{r.name || `#${r.user_id}`}</DropshipperLink>
                    ) : (
                      r.detail || (bn ? "লগইন ছাড়া" : "Without login")
                    )}
                  </span>
                  {r.user_id || !isLead ? <TypeBadge type={r.user_type} lang={lang} /> : <span className="inline-block rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">{bn ? "লিড" : "lead"}</span>}
                </div>
                <p className="truncate text-xs text-gray-500">{[r.phone, r.email].filter(Boolean).join(" · ")}</p>
                {r.user_id && r.detail ? <p className="mt-0.5 break-words text-xs text-gray-400">{r.detail}</p> : null}
              </div>
              <div className="flex shrink-0 items-center gap-3 text-xs text-gray-500">
                <span className="font-bold text-gray-800">{num(r.times, lang)} {bn ? "বার" : r.times === 1 ? "time" : "times"}</span>
                <span>{fmtDateTime(r.last_at, lang)}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
      {data?.data?.truncated && <p className="mt-1 text-[11px] text-gray-400">{bn ? "প্রথম ২০০ জন দেখানো হচ্ছে" : "Showing the first 200"}</p>}
    </div>
  );
};

const ReportLine = ({ line, period, date, hour, lang }) => {
  const [open, setOpen] = useState(false);
  const bn = lang === "bn";
  const zero = !line.events;
  return (
    <li className="py-2">
      <button
        type="button"
        disabled={zero}
        onClick={() => setOpen((v) => !v)}
        className={`flex w-full items-start gap-2 text-left ${zero ? "cursor-default" : "group"}`}
        aria-expanded={open}
      >
        <span className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${zero ? "bg-gray-300" : "bg-blue-600"}`} />
        <span className={`flex-1 text-[15px] leading-relaxed ${zero ? "text-gray-400" : "text-gray-800 group-hover:underline decoration-gray-300 underline-offset-4"}`}><HighlightedSentence line={line} lang={lang} /></span>
        {line.points > 0 && (
          <span className="mt-0.5 shrink-0 rounded-md bg-gray-100 px-2 py-0.5 text-xs font-bold tabular-nums text-gray-800">
            +{num(line.points, lang)} {bn ? "পয়েন্ট" : "pts"}
          </span>
        )}
        {!zero && <ChevronDown className={`mt-1 h-4 w-4 shrink-0 text-gray-400 transition-transform ${open ? "rotate-180" : ""}`} />}
      </button>
      {open && !zero && <PeoplePanel line={line} period={period} date={date} hour={hour} lang={lang} />}
    </li>
  );
};

// ---------- page ----------
const ActivityReport = () => {
  const today = bdToday();
  const [searchParams] = useSearchParams();
  const [period, setPeriod] = useState(() => (["day", "week", "month"].includes(searchParams.get("period")) ? searchParams.get("period") : "day"));
  const [date, setDate] = useState(today);
  const [lang, setLang] = useState("bn");
  const [picked, setPicked] = useState(null); // { date, hour }: one hour of that day
  const hour = period === "day" && picked?.date === date ? picked.hour : null;
  const [hideZero, setHideZero] = useState(false);
  const [copied, setCopied] = useState(false);
  const bn = lang === "bn";

  const { data: res, isFetching, isError, refetch } = useGetActivityReportQuery({ period, date, ...(hour === null ? {} : { hour }) });
  const { currentData: hoursRes } = useGetActivityHoursQuery({ date }, { skip: period !== "day" });
  const data = res?.data;
  const lines = useMemo(() => data?.lines || [], [data]);

  const nextDate = shiftDate(date, period, 1);
  // Only move forward while the next period has started.
  const canGoNext = periodStart(nextDate, period) <= today;

  const plainText = useMemo(() => {
    if (!data) return "";
    const out = [`ResellerBrain — ${bn ? "অ্যাক্টিভিটি রিপোর্ট" : "Activity report"}`, periodTitle(data, lang), `${bn ? "মোট পয়েন্ট" : "Total points"}: ${num(data.points, lang)}`, ""];
    SECTIONS.forEach((s) => {
      const sl = lines.filter((l) => l.section === s.key && (!hideZero || l.events));
      if (!sl.length) return;
      out.push(`${s[lang]}:`);
      sl.forEach((l) => out.push(`- ${sentence(l, lang)}`));
      out.push("");
    });
    const busy = hour === null && data.period === "day" ? (hoursRes?.data?.hours || []).filter((h) => h.points) : [];
    if (busy.length) {
      out.push(bn ? "ঘণ্টা অনুযায়ী:" : "Hour by hour:");
      busy.forEach((h) => out.push(`- ${hourText(h.hour, lang)}: ${num(h.points, lang)} ${bn ? "পয়েন্ট" : "points"}, ${num(h.people, lang)} ${bn ? "জন সক্রিয়" : "active"}${h.orders ? `, ${num(h.orders, lang)}${bn ? "টি অর্ডার" : h.orders === 1 ? " order" : " orders"}` : ""}`));
    }
    return out.join("\n").trim();
  }, [data, lines, lang, bn, hideZero, hour, hoursRes]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(plainText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error(bn ? "কপি করা যায়নি" : "Couldn't copy");
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-4 p-3 sm:p-6">
      {/* header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white"><Activity className="h-5 w-5" /></div>
          <div>
            <h1 className="text-xl font-black text-gray-900">{bn ? "অ্যাক্টিভিটি রিপোর্ট" : "Activity report"}</h1>
            <p className="text-sm text-gray-500">{bn ? "কে কী করছে — দিন, সপ্তাহ ও মাস অনুযায়ী। যেকোনো লাইনে ক্লিক করে কারা করেছে দেখুন।" : "Who is doing what, by day, week and month. Click any line to see who did it."}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-lg border border-gray-200 bg-white p-0.5 text-xs font-bold">
            {["bn", "en"].map((l) => (
              <button key={l} type="button" onClick={() => setLang(l)} className={`rounded-md px-2.5 py-1 ${lang === l ? "bg-gray-900 text-white" : "text-gray-600"}`}>
                {l === "bn" ? "বাংলা" : "English"}
              </button>
            ))}
          </div>
          <button type="button" onClick={copy} disabled={!data} className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-bold text-gray-700 hover:border-blue-400 disabled:opacity-50">
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? (bn ? "কপি হয়েছে" : "Copied") : bn ? "টেক্সট কপি" : "Copy text"}
          </button>
        </div>
      </div>

      <DailyPoints
        lang={lang}
        selected={period === "day" ? date : null}
        onSelect={(day) => {
          setPeriod("day");
          setDate(day);
        }}
      />

      {/* period controls */}
      <div className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="grid grid-cols-3 rounded-lg bg-gray-100 p-1 sm:w-72">
          {PERIODS.map((p) => (
            <button
              key={p.key}
              type="button"
              onClick={() => setPeriod(p.key)}
              className={`rounded-md py-1.5 text-sm font-bold ${period === p.key ? "bg-white text-blue-700 shadow-sm" : "text-gray-600"}`}
            >
              {p[lang]}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button type="button" aria-label={bn ? "আগের" : "Previous"} onClick={() => setDate(shiftDate(date, period, -1))} className="rounded-lg border border-gray-200 p-1.5 hover:bg-gray-50"><ChevronLeft className="h-4 w-4" /></button>
          <input type="date" value={date} max={today} onChange={(e) => e.target.value && setDate(e.target.value)} className="rounded-lg border border-gray-200 px-2 py-1 text-sm" />
          <button type="button" aria-label={bn ? "পরের" : "Next"} disabled={!canGoNext} onClick={() => setDate(nextDate > today ? today : nextDate)} className="rounded-lg border border-gray-200 p-1.5 hover:bg-gray-50 disabled:opacity-40"><ChevronRight className="h-4 w-4" /></button>
          {date !== today && (
            <button type="button" onClick={() => setDate(today)} className="rounded-lg px-2 py-1 text-xs font-bold text-blue-700 hover:bg-blue-50">{bn ? "আজ" : "Today"}</button>
          )}
        </div>
      </div>

      {period === "day" && <HourlyActivity date={date} lang={lang} hour={hour} onSelect={(h) => setPicked(h === null ? null : { date, hour: h })} />}

      {/* report */}
      <div className="rounded-xl border border-gray-200 bg-white p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-3">
          <h2 className="text-base font-bold text-gray-900">{periodTitle(data, lang) || (bn ? "রিপোর্ট" : "Report")}</h2>
          {hour !== null && (
            <button type="button" onClick={() => setPicked(null)} className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700 hover:bg-blue-100">{bn ? "সারা দিন দেখুন" : "Show whole day"}</button>
          )}
          {data && <span className="text-sm font-bold text-gray-900">{bn ? "মোট" : "Total"} {num(data.points, lang)} {bn ? "পয়েন্ট" : "points"}</span>}
          <label className="flex items-center gap-1.5 text-xs text-gray-500">
            <input type="checkbox" checked={hideZero} onChange={(e) => setHideZero(e.target.checked)} />
            {bn ? "শূন্য লাইন লুকান" : "Hide zero lines"}
          </label>
        </div>

        {isFetching && !data ? (
          <div className="flex items-center gap-2 py-10 text-sm text-gray-500"><Loader2 className="h-4 w-4 animate-spin" /> {bn ? "রিপোর্ট তৈরি হচ্ছে…" : "Building report…"}</div>
        ) : isError ? (
          <div className="py-10 text-center text-sm text-rose-600">
            {bn ? "রিপোর্ট আনা যায়নি।" : "Couldn't load the report."}{" "}
            <button type="button" onClick={refetch} className="font-bold underline">{bn ? "আবার চেষ্টা করুন" : "Try again"}</button>
          </div>
        ) : (
          <div className={`space-y-5 ${isFetching ? "opacity-60" : ""}`}>
            {SECTIONS.map((s) => {
              const sl = lines.filter((l) => l.section === s.key && (!hideZero || l.events));
              if (!sl.length) return null;
              const Icon = s.icon;
              return (
                <section key={s.key}>
                  <h3 className="mb-1 flex items-center gap-2 text-sm font-bold text-gray-700">
                    <span className={`flex h-6 w-6 items-center justify-center rounded-md ${s.tone}`}><Icon className="h-3.5 w-3.5" /></span>
                    {s[lang]}
                  </h3>
                  <ul className="divide-y divide-gray-50">
                    {sl.map((l) => <ReportLine key={`${l.key}-${period}-${date}-${hour}`} line={l} period={period} date={date} hour={hour} lang={lang} />)}
                  </ul>
                </section>
              );
            })}
          </div>
        )}
      </div>

      <p className="px-1 text-xs leading-relaxed text-gray-400">
        {bn
          ? "সময় বাংলাদেশ সময় অনুযায়ী; সপ্তাহ শনিবার থেকে শুরু। \"অ্যাপ ব্যবহার\" ও \"যোগাযোগ\" লাইনের পুরনো হিসাব এই রিপোর্ট চালুর দিন থেকে শুরু; বাকি সব আগের ডেটা থেকেও গোনা হয়।"
          : "Times are Bangladesh time; weeks start on Saturday. \"Used the app\" and \"contacted\" are recorded from the day this report went live; everything else also counts older data."}
      </p>
    </div>
  );
};

export default ActivityReport;
