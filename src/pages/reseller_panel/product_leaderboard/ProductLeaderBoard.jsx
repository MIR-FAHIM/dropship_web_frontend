import { useMemo, useState } from "react";
import { AlertCircle, RefreshCw, Search, Trophy } from "lucide-react";
import { useGetProductClicksLeaderboardQuery } from "../../../redux/features/report";
import { buildLeaderboardRows, filterLeaderboardRows, formatLeaderboardRange, getLeaderboardDateRange, getPreviousDateRange, validateLeaderboardDates } from "../../../utils/productLeaderboard.utils";
import { track } from "../../../utils/activityTracker";
import { LeaderboardSkeleton, METRIC_LABEL, PodiumCard, RankRow } from "./LeaderboardParts";

const periods = [
  { id: "today", label: "Today" },
  { id: "week", label: "Last 7 Days" },
  { id: "month", label: "This Month" },
  { id: "all", label: "All Time" },
  { id: "custom", label: "Custom" },
];

const ProductLeaderBoard = () => {
  const [period, setPeriod] = useState("week");
  const [limit, setLimit] = useState(10);
  const [dateRange, setDateRange] = useState(() => getLeaderboardDateRange("week"));
  const [customDates, setCustomDates] = useState(() => getLeaderboardDateRange("week"));
  const [validation, setValidation] = useState("");
  const [search, setSearch] = useState("");
  const [view, setView] = useState("all");
  const { currentData, isFetching, isLoading, isError, error, refetch } = useGetProductClicksLeaderboardQuery(
    { limit, ...dateRange },
    { refetchOnMountOrArgChange: true }
  );
  // The equal-length period before this one, for the rank movement. The page works without it.
  const previousRange = getPreviousDateRange(dateRange);
  const { currentData: previousData } = useGetProductClicksLeaderboardQuery(
    { limit: 100, ...previousRange },
    { skip: !previousRange }
  );
  const loading = isLoading || isFetching;
  const apiError = currentData && (currentData.status !== "success" || !Array.isArray(currentData.data?.leaderboard));
  const items = currentData?.data?.leaderboard;
  const previousItems = previousRange ? previousData?.data?.leaderboard : null;
  const rows = useMemo(
    () => buildLeaderboardRows(Array.isArray(items) ? items : [], Array.isArray(previousItems) ? previousItems : null),
    [items, previousItems]
  );
  const views = [
    { id: "all", label: "All", count: rows.length },
    { id: "rising", label: "Rising", count: filterLeaderboardRows(rows, { view: "rising" }).length },
    { id: "new", label: "New", count: filterLeaderboardRows(rows, { view: "new" }).length },
  ];
  const compared = rows.some((row) => row.movement !== null);
  const activeView = compared ? view : "all";
  const shownRows = filterLeaderboardRows(rows, { search, view: activeView });
  const filtering = Boolean(search.trim()) || activeView !== "all";
  const podium = filtering ? [] : shownRows.slice(0, 3);
  const list = filtering ? shownRows : shownRows.slice(3);
  const errorMessage = error?.data?.message || (apiError && currentData.status !== "success" ? currentData.message : "") || "Unable to load the product leaderboard. Please try again.";

  const changePeriod = (nextPeriod) => {
    track("leaderboard.period_change", { value: nextPeriod });
    setPeriod(nextPeriod);
    setValidation("");
    if (nextPeriod === "custom") {
      setCustomDates(dateRange.start_date ? dateRange : getLeaderboardDateRange("week"));
    } else {
      setDateRange(getLeaderboardDateRange(nextPeriod));
    }
  };

  const applyCustomDates = (event) => {
    event.preventDefault();
    const message = validateLeaderboardDates(customDates);
    setValidation(message);
    if (message) return;
    track("leaderboard.custom_date", { value: `${customDates.start_date} - ${customDates.end_date}` });
    if (customDates.start_date === dateRange.start_date && customDates.end_date === dateRange.end_date) refetch();
    else setDateRange({ ...customDates });
  };

  return (
    <div className="p-4 sm:p-6">
      <header className="mb-5">
        <h1 className="flex items-center gap-2 text-xl font-bold text-gray-900"><Trophy className="h-5 w-5 shrink-0 text-[#085041]" aria-hidden="true" />Product Leaderboard</h1>
        <p className="mt-1.5 text-sm text-gray-500">Ranked by {METRIC_LABEL}. {formatLeaderboardRange(dateRange)}{dateRange.start_date ? " (Bangladesh time)" : ""}</p>
      </header>

      <div className="space-y-4 border-y border-gray-200 bg-gray-50/60 py-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <fieldset className="min-w-0">
            <legend className="mb-2 text-xs font-semibold text-gray-600">Period</legend>
            <div className="flex flex-wrap gap-1.5">
              {periods.map((option) => (
                <button key={option.id} type="button" aria-pressed={period === option.id} onClick={() => changePeriod(option.id)} className={`min-h-9 rounded-md border px-3 py-2 text-xs font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#158E72] ${period === option.id ? "border-[#085041] bg-[#085041] text-white" : "border-gray-200 bg-white text-gray-600 hover:border-[#9DDDC5] hover:text-[#085041]"}`}>
                  {option.label}
                </button>
              ))}
            </div>
          </fieldset>
          <div>
            <label className="mb-2 block text-xs font-semibold text-gray-600" htmlFor="leaderboard-limit">Results</label>
            <select id="leaderboard-limit" value={limit} onChange={(event) => setLimit(Number(event.target.value))} className="h-9 rounded-md border border-gray-300 bg-white px-3 text-sm text-gray-700 focus:border-[#158E72] focus:outline-none focus:ring-1 focus:ring-[#158E72]">
              {[10, 20, 50, 100].map((value) => <option key={value} value={value}>Top {value}</option>)}
            </select>
          </div>
        </div>

        {period === "custom" && (
          <form onSubmit={applyCustomDates} noValidate>
            <div className="flex flex-wrap items-end gap-3">
              <div className="min-w-0 flex-1 basis-36 sm:basis-auto sm:flex-none">
                <label htmlFor="leaderboard-start" className="mb-1.5 block text-xs font-semibold text-gray-600">Start date</label>
                <input id="leaderboard-start" type="date" value={customDates.start_date || ""} onChange={(event) => { setCustomDates((dates) => ({ ...dates, start_date: event.target.value })); setValidation(""); }} aria-invalid={Boolean(validation)} aria-describedby={validation ? "leaderboard-date-error" : undefined} className="h-10 w-full min-w-0 rounded-md border border-gray-300 bg-white px-2 text-sm focus:border-[#158E72] focus:outline-none focus:ring-1 focus:ring-[#158E72] sm:w-40" />
              </div>
              <div className="min-w-0 flex-1 basis-36 sm:basis-auto sm:flex-none">
                <label htmlFor="leaderboard-end" className="mb-1.5 block text-xs font-semibold text-gray-600">End date</label>
                <input id="leaderboard-end" type="date" value={customDates.end_date || ""} min={customDates.start_date || undefined} onChange={(event) => { setCustomDates((dates) => ({ ...dates, end_date: event.target.value })); setValidation(""); }} aria-invalid={Boolean(validation)} aria-describedby={validation ? "leaderboard-date-error" : undefined} className="h-10 w-full min-w-0 rounded-md border border-gray-300 bg-white px-2 text-sm focus:border-[#158E72] focus:outline-none focus:ring-1 focus:ring-[#158E72] sm:w-40" />
              </div>
              <button type="submit" className="h-10 w-full rounded-md bg-[#085041] px-4 text-sm font-semibold text-white hover:bg-[#0B6B54] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#158E72] sm:w-auto">Apply</button>
            </div>
            {validation && <p id="leaderboard-date-error" className="mt-2 text-sm text-red-700" role="alert">{validation}</p>}
          </form>
        )}
      </div>

      {!loading && !isError && rows.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          {compared && (
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by rank change since the previous period">
              {views.map((option) => (
                <button key={option.id} type="button" aria-pressed={activeView === option.id} onClick={() => setView(option.id)} className={`min-h-9 rounded-full border px-3 text-xs font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#158E72] ${activeView === option.id ? "border-[#158E72] bg-[#E1F5EE] text-[#085041]" : "border-gray-200 bg-white text-gray-600 hover:border-[#9DDDC5]"}`}>
                  {option.label} <span className="tabular-nums">{option.count}</span>
                </button>
              ))}
            </div>
          )}
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" aria-hidden="true" />
            <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name or SKU" aria-label="Search this leaderboard by product name or SKU" className="h-10 w-full rounded-md border border-gray-300 bg-white pl-9 pr-3 text-sm focus:border-[#158E72] focus:outline-none focus:ring-1 focus:ring-[#158E72]" />
          </div>
        </div>
      )}

      <div className="mt-4" aria-busy={loading}>
        {loading ? (
          <LeaderboardSkeleton />
        ) : isError || apiError ? (
          <div className="border-y border-red-100 bg-red-50 px-4 py-8 text-center" role="alert">
            <AlertCircle className="mx-auto h-6 w-6 text-red-600" aria-hidden="true" />
            <p className="mt-2 break-words text-sm text-red-700">{errorMessage}</p>
            <button type="button" onClick={refetch} className="mt-3 inline-flex min-h-9 items-center gap-2 rounded-md border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"><RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />Retry</button>
          </div>
        ) : rows.length === 0 ? (
          <div className="border-y border-gray-100 py-12 text-center"><Trophy className="mx-auto h-7 w-7 text-gray-300" aria-hidden="true" /><p className="mt-3 text-sm font-medium text-gray-600">No product clicks found for this period.</p></div>
        ) : (
          <>
            {podium.length > 0 && (
              <ol className="grid gap-3 sm:grid-cols-3">
                {podium.map((row) => <li key={`${row.id}-${row.rank}`} className="min-w-0"><PodiumCard row={row} /></li>)}
              </ol>
            )}
            {list.length > 0 && (
              <>
                <div className="mt-4 flex justify-between border-b border-gray-200 px-1 pb-2 text-xs font-semibold text-gray-500 sm:px-3" aria-hidden="true"><span>Product</span><span>{METRIC_LABEL}</span></div>
                <ol className="divide-y divide-gray-100">
                  {list.map((row) => <li key={`${row.id}-${row.rank}`}><RankRow row={row} /></li>)}
                </ol>
              </>
            )}
            {shownRows.length === 0 && (
              <div className="py-12 text-center">
                <p className="text-sm font-medium text-gray-600">No products in this list match.</p>
                <button type="button" onClick={() => { setSearch(""); setView("all"); }} className="mt-3 min-h-9 rounded-md border border-gray-300 bg-white px-3 text-xs font-semibold text-gray-700 hover:bg-gray-50">Clear filters</button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default ProductLeaderBoard;
