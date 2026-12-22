export const getLeaderboardDateRange = (period, now = new Date()) => {
  if (period === "all") return {};

  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now).map(({ type, value }) => [type, value]));
  const today = `${parts.year}-${parts.month}-${parts.day}`;
  let start = today;

  if (period === "week") {
    // Use calendar-day arithmetic after resolving the business-local date.
    const date = new Date(`${today}T00:00:00Z`);
    date.setUTCDate(date.getUTCDate() - 6);
    start = date.toISOString().slice(0, 10);
  } else if (period === "month") {
    start = `${parts.year}-${parts.month}-01`;
  }

  return { start_date: start, end_date: today };
};

export const validateLeaderboardDates = ({ start_date, end_date }) => {
  if (!start_date || !end_date) return "Select both a start date and an end date.";
  const validDates = [start_date, end_date].every((value) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
  });
  if (!validDates) return "Enter valid dates in YYYY-MM-DD format.";
  if (end_date < start_date) return "End date must be on or after the start date.";
  return "";
};

const DAY_MS = 86400000;
const toUtc = (date) => Date.parse(`${date}T00:00:00Z`);
const toDate = (ms) => new Date(ms).toISOString().slice(0, 10);

// The same number of days directly before the range. null for All Time.
export const getPreviousDateRange = ({ start_date, end_date }) => {
  if (!start_date || !end_date) return null;
  const start = toUtc(start_date);
  const end = toUtc(end_date);
  return { start_date: toDate(start - (end - start) - DAY_MS), end_date: toDate(start - DAY_MS) };
};

export const formatLeaderboardRange = ({ start_date, end_date }) => {
  if (!start_date || !end_date) return "All Time";
  const format = (date) => new Date(toUtc(date)).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  return start_date === end_date ? format(start_date) : `${format(start_date)} – ${format(end_date)}`;
};

// Flat rows for the page. movement: places gained (+) or lost (-) since the
// previous period, "new" when the product was not ranked there, and null when
// there is nothing to compare with.
export const buildLeaderboardRows = (items, previousItems = null) => {
  const previousRanks = previousItems?.length
    ? new Map(previousItems.map((item, index) => [String(item.product_id), item.rank ?? index + 1]))
    : null;
  const top = Math.max(1, ...items.map((item) => Number(item.total_clicks) || 0));

  return items.map((item, index) => {
    const id = item.product_id ?? item.product?.id ?? null;
    const rank = item.rank ?? index + 1;
    const total = Number(item.total_clicks) || 0;
    const previousRank = previousRanks?.get(String(id));
    return {
      id,
      rank,
      total,
      product: item.product ?? null,
      percent: Math.round((total / top) * 100),
      movement: !previousRanks ? null : previousRank === undefined ? "new" : previousRank - rank,
    };
  });
};

export const filterLeaderboardRows = (rows, { search = "", view = "all" } = {}) => {
  const term = search.trim().toLowerCase();
  return rows.filter(({ product, movement }) => {
    if (view === "rising" && !(typeof movement === "number" && movement > 0)) return false;
    if (view === "new" && movement !== "new") return false;
    return !term || [product?.name, product?.sku].some((value) => String(value ?? "").toLowerCase().includes(term));
  });
};
