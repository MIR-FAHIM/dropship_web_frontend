import { useMemo, useState } from "react";
import { useLinkParam } from "../../../hooks/useLinkParam";
import { Link } from "react-router-dom";
import { HeartHandshake, Loader2, Search } from "lucide-react";
import { useGetNursingCasesQuery, useGetNursingFunnelQuery } from "../../../redux/features/nursing";
import { FLAG_LABELS, SCORE_BANDS, STAGES } from "../../../components/takecare/takeCare.constants";
import { channelLabel } from "../../../utils/marketingSource";
import NursingCaseDrawer from "./NursingCaseDrawer";

const FUNNEL_COLUMNS = ["setup", "review", "initial_working", "first_order", "professional"];

const Stat = ({ label, value, sub }) => (
  <div className="rounded-xl border border-gray-200 bg-white p-3">
    <p className="text-xl font-black text-gray-900">{value ?? 0}</p>
    <p className="text-xs font-semibold text-gray-500">{label}</p>
    {sub && <p className="text-[11px] text-gray-400">{sub}</p>}
  </div>
);

const CaseCard = ({ c, onOpen }) => (
  <button type="button" onClick={() => onOpen(c.id)} className={`w-full rounded-lg border bg-white p-3 text-left shadow-sm transition hover:shadow ${c.stuck ? "border-red-300" : "border-gray-200"}`}>
    <div className="flex items-start justify-between gap-2">
      <div className="min-w-0">
        <p className="truncate text-sm font-bold text-gray-900">{c.user?.name || `#${c.id}`}</p>
        <p className="truncate font-mono text-[11px] text-gray-500">{c.user?.phone}</p>
      </div>
      {c.score != null ? (
        <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-black ${SCORE_BANDS[c.score_band]?.className || ""}`}>{c.score}</span>
      ) : (
        <span className="shrink-0 rounded-full border border-gray-200 px-2 py-0.5 text-[10px] text-gray-400">no form</span>
      )}
    </div>
    <div className="mt-2 flex flex-wrap gap-1">
      {(c.flags || []).map((f) => (
        <span key={f} className="rounded bg-red-50 px-1.5 py-0.5 text-[10px] font-semibold text-red-700">{FLAG_LABELS[f] || f}</span>
      ))}
      {c.has_facebook_page === false && <span className="rounded bg-sky-50 px-1.5 py-0.5 text-[10px] font-semibold text-sky-700">No FB page</span>}
    </div>
    <div className="mt-2 flex items-center justify-between text-[11px] text-gray-500">
      <span>Tasks {c.tasks_done}/{c.tasks_total}</span>
      <span className={c.stuck ? "font-bold text-red-600" : ""}>{c.days_in_stage ?? 0}d{c.stuck ? " ⚠" : ""}</span>
    </div>
    {c.assigned_to && <p className="mt-1 truncate text-[11px] text-indigo-700">👤 {c.assigned_to.name}</p>}
  </button>
);

/** How far people who opened the Take Care link got (last 30 days, one browser counts once). */
const TakeCareLinkFunnel = ({ link }) => {
  const lostAtLogin = link.opened_logged_out - link.logged_in_after_login_page;
  const steps = [
    { label: "Opened the link", value: link.opened, sub: `${link.opened_logged_out} had to log in` },
    { label: "Logged in", value: link.logged_in, sub: `${lostAtLogin} left at login` },
    { label: "Started the form", value: link.form_started, sub: `${link.already_submitted} had sent it before` },
    { label: "Sent the form", value: link.submitted },
  ];

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-3">
      <h2 className="text-xs font-bold text-gray-700">Take Care link (30d)</h2>
      <ol className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {steps.map((s) => (
          <li key={s.label}>
            <p className="text-xl font-black text-gray-900">
              {s.value}
              {link.opened > 0 && <span className="ml-1.5 text-xs font-semibold text-gray-500">{Math.round((s.value / link.opened) * 100)}%</span>}
            </p>
            <div className="my-1 h-1.5 overflow-hidden rounded-full bg-gray-100">
              <div className="h-full rounded-full bg-pink-600" style={{ width: `${link.opened ? (s.value / link.opened) * 100 : 0}%` }} />
            </div>
            <p className="text-xs font-semibold text-gray-700">{s.label}</p>
            {s.sub && <p className="text-[11px] text-gray-500">{s.sub}</p>}
          </li>
        ))}
      </ol>
      {link.by_channel?.length > 0 && (
        <ul className="mt-3 divide-y divide-gray-100 border-t border-gray-200 text-xs text-gray-700">
          {link.by_channel.map((c) => (
            <li key={c.channel} className="flex flex-wrap justify-between gap-x-4 py-1.5">
              <span className="font-semibold text-gray-900">{channelLabel(c.channel)}</span>
              <span>{c.opened} opened, {c.logged_in} logged in, {c.submitted} sent the form</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

/** Admin → Nursing: Take Care funnel board. */
const AdminNursing = () => {
  const [filters, setFilters] = useState({ band: "", has_page: "", flag: "", assigned_to: "", stuck: false, search: "" });
  const [searchInput, setSearchInput] = useState("");
  const [showClosed, setShowClosed] = useState(false);
  const [openId, setOpenId] = useState(null);
  useLinkParam("open", (id) => setOpenId(Number(id))); // from a notification

  const params = useMemo(() => {
    const p = {};
    Object.entries(filters).forEach(([k, v]) => {
      if (v !== "" && v !== false) p[k] = v === true ? 1 : v;
    });
    return p;
  }, [filters]);

  const { data, isLoading, isFetching, isError, error } = useGetNursingCasesQuery(params);
  const { data: funnelData } = useGetNursingFunnelQuery();
  const board = data?.data;
  const funnel = funnelData?.data;
  const cases = board?.cases || [];
  const columns = showClosed ? [...FUNNEL_COLUMNS, "paused", "dropped"] : FUNNEL_COLUMNS;

  const set = (k) => (e) => setFilters((f) => ({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

  return (
    <div className="space-y-5 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-bold text-gray-900">
            <HeartHandshake className="h-5 w-5 text-pink-600" /> Nursing (Take Care)
          </h1>
          <p className="text-xs text-gray-500">Coach inactive dropshippers from setup to their first order and to professional.</p>
        </div>
        <Link to="/admin-panel/leads/manage?source=auto_inactive" className="text-xs font-semibold text-indigo-700 hover:underline">
          Inactive dropshipper leads →
        </Link>
      </div>

      {funnel && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <Stat label="New inactive leads (30d)" value={funnel.inactive_leads.created} sub={`${funnel.inactive_leads.never_started_open} never started · ${funnel.inactive_leads.went_quiet_open} quiet open`} />
          <Stat label="Reactivated by themselves" value={funnel.inactive_leads.reactivated} />
          <Stat label="Joined nursing (30d)" value={funnel.entered_nursing} sub={`${funnel.entered_by_admin_tag} by admin · ${funnel.entered_by_form} by form`} />
          <Stat label="First order (30d)" value={funnel.reached_first_order} />
          <Stat label="Professional (30d)" value={funnel.reached_professional} />
          <Stat label="Avg days to first order" value={funnel.avg_days_to_first_order ?? "—"} />
        </div>
      )}

      {funnel?.link && <TakeCareLinkFunnel link={funnel.link} />}

      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-gray-200 bg-white p-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setFilters((f) => ({ ...f, search: searchInput.trim() }));
          }}
          className="relative"
        >
          <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
          <input value={searchInput} onChange={(e) => setSearchInput(e.target.value)} placeholder="Name, phone, shop" className="w-48 rounded-lg border border-gray-300 py-1.5 pl-8 pr-3 text-xs" />
        </form>
        <select value={filters.band} onChange={set("band")} className="rounded-lg border border-gray-300 px-2 py-1.5 text-xs">
          <option value="">All scores</option>
          <option value="ready">🌳 Ready (7–10)</option>
          <option value="growing">🌿 Growing (4–6.9)</option>
          <option value="beginner">🌱 Beginner (0–3.9)</option>
          <option value="none">Form not filled</option>
        </select>
        <select value={filters.has_page} onChange={set("has_page")} className="rounded-lg border border-gray-300 px-2 py-1.5 text-xs">
          <option value="">FB page: any</option>
          <option value="yes">Has FB page</option>
          <option value="no">No FB page</option>
        </select>
        <select value={filters.flag} onChange={set("flag")} className="rounded-lg border border-gray-300 px-2 py-1.5 text-xs">
          <option value="">Any flag</option>
          {Object.entries(FLAG_LABELS).map(([k, l]) => (
            <option key={k} value={k}>{l}</option>
          ))}
        </select>
        <select value={filters.assigned_to} onChange={set("assigned_to")} className="rounded-lg border border-gray-300 px-2 py-1.5 text-xs">
          <option value="">Any admin</option>
          {(board?.admins || []).map((a) => (
            <option key={a.id} value={a.id}>{a.name}</option>
          ))}
        </select>
        <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-600">
          <input type="checkbox" checked={filters.stuck} onChange={set("stuck")} className="accent-red-600" /> Stuck 7+ days
        </label>
        <label className="ml-auto flex items-center gap-1.5 text-xs font-semibold text-gray-600">
          <input type="checkbox" checked={showClosed} onChange={(e) => setShowClosed(e.target.checked)} /> Show paused / dropped
        </label>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16"><Loader2 className="h-7 w-7 animate-spin text-gray-400" /></div>
      ) : isError ? (
        <p className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error?.status === 403 ? "Admins only." : "Could not load the nursing board."}</p>
      ) : (
        <div className={`flex gap-3 overflow-x-auto pb-2 ${isFetching ? "opacity-60" : ""}`}>
          {columns.map((key) => {
            const stage = STAGES.find((s) => s.value === key);
            const items = cases.filter((c) => c.stage === key);
            return (
              <section key={key} className="w-64 shrink-0 rounded-xl bg-gray-50 p-2.5">
                <div className={`mb-2 rounded-lg border px-2.5 py-1.5 ${stage?.className}`}>
                  <p className="flex items-center justify-between text-xs font-bold">
                    {stage?.label} <span>{board?.counts?.[key] ?? items.length}</span>
                  </p>
                  <p className="text-[10px] opacity-80">{stage?.hint}</p>
                </div>
                <div className="space-y-2">
                  {items.length === 0 ? (
                    <p className="py-6 text-center text-[11px] text-gray-400">Nobody here</p>
                  ) : (
                    items.map((c) => <CaseCard key={c.id} c={c} onOpen={setOpenId} />)
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {openId && <NursingCaseDrawer caseId={openId} admins={board?.admins} onClose={() => setOpenId(null)} />}
    </div>
  );
};

export default AdminNursing;
