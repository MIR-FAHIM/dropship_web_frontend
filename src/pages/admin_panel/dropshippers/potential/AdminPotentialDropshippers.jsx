/* eslint-disable react/prop-types */
import { useMemo, useState } from "react";
import { Loader2, Plus, RefreshCw, Search } from "lucide-react";
import WaTemplateSendModal from "../../../../components/shared/WaTemplateSendModal";
import { useGetPotentialDropshippersQuery, useUpdatePotentialDropshipperMutation } from "../../../../redux/features/potentialDropshippers";
import AddDropshipperModal from "./AddDropshipperModal";
import InviteMarketingModal from "./InviteMarketingModal";
import PotentialPersonCard from "./PotentialPersonCard";
import RecommendProductModal from "./RecommendProductModal";
import { GROUPS, STAGES, STATUSES, TRACKS, isPutAway, matches } from "./potentialText";

const EMPTY = { stage: "", group: "", level: "", status: "", track: "", search: "" };

const Pick = ({ value, onChange, label, children }) => (
  <select value={value} onChange={(e) => onChange(e.target.value)} aria-label={label} className="rounded-lg border border-gray-300 bg-white py-1.5 pl-3 pr-8 text-xs">
    {children}
  </select>
);

const Rules = ({ rules: r }) => {
  const steps = (list) => [...list].reverse().map((s) => `${s.from}+ = ${s.points}`).join(", ");
  const rows = [
    ["Said they will run ads, need help, or the ad is running", r.answered],
    ["Opened Quick Order but did not order", r.quick_order],
    ["Days they opened products", steps(r.days_back)],
    ["Times they opened products", steps(r.opens)],
    ["Took photos, text or video", r.material],
    ["Made a landing page or sent the Take Care form", r.setup],
    ["Ordered before", r.ordered_before],
  ];
  return (
    <details className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-xs">
      <summary className="cursor-pointer font-semibold">How the points are counted</summary>
      <dl className="mt-3 max-w-xl divide-y divide-gray-100">
        {rows.map(([what, points]) => (
          <div key={what} className="flex justify-between gap-4 py-1.5"><dt>{what}</dt><dd className="shrink-0 font-semibold">{points}</dd></div>
        ))}
      </dl>
      <p className="mt-2 text-gray-500">
        Last {r.days} days. {r.hot} or more is Hot, {r.warm} to {r.hot - 1} is Warm. Logging in gives no points. People you contacted stay here even when their
        points go down. &quot;Not interested&quot; rests for {r.rest_days} days.
      </p>
    </details>
  );
};

/** Admin → Dropshippers → Potential Dropshippers. */
const AdminPotentialDropshippers = () => {
  const [filter, setFilter] = useState(EMPTY);
  const [messageTo, setMessageTo] = useState(null);
  const [campaignFor, setCampaignFor] = useState(null);
  const [marketingFor, setMarketingFor] = useState(null);
  const [adding, setAdding] = useState(false);
  const [save] = useUpdatePotentialDropshipperMutation();
  const { data, isLoading, isFetching, isError, refetch } = useGetPotentialDropshippersQuery(undefined, { refetchOnMountOrArgChange: true });

  const people = useMemo(() => data?.data?.people || [], [data]);
  const set = (key) => (value) => setFilter((f) => ({ ...f, [key]: value }));
  const open = people.filter((p) => !isPutAway(p));
  const rows = people.filter((p) => matches(p, filter));
  const count = (key, value) => open.filter((p) => p[key] === value).length;
  const due = open.filter((p) => p.due).length;

  return (
    <div className="space-y-4 p-4 text-sm text-gray-800">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold">Potential Dropshippers</h1>
          <p className="mt-0.5 text-xs text-gray-500">
            {data ? `${open.length} people · ${count("level", "hot")} hot · ${count("level", "warm")} warm${due ? ` · ${due} to follow up now` : ""}` : "Dropshippers to bring to a campaign or professional marketing"}
          </p>
        </div>
        <div className="flex gap-2">
        <button type="button" onClick={() => setAdding(true)} className="inline-flex items-center gap-1.5 rounded-lg bg-gray-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-gray-700">
          <Plus className="h-3.5 w-3.5" /> Add dropshipper
        </button>
        <button type="button" onClick={refetch} disabled={isFetching} className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium hover:bg-gray-50 disabled:opacity-60">
          <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`} /> Refresh
        </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
        {STAGES.map((g, i) => {
          const active = filter.stage === g.key;
          return (
            <button
              key={g.key}
              type="button"
              aria-pressed={active}
              onClick={() => set("stage")(active ? "" : g.key)}
              className={`rounded-xl border bg-white p-3 text-left ${active ? "border-red-600 ring-1 ring-red-600" : "border-gray-200 hover:border-gray-400"}`}
            >
              <span className="block text-2xl font-bold">{data ? count("stage", g.key) : "–"}</span>
              <span className="block text-xs font-semibold">{i + 1}. {g.label}</span>
              <span className="block text-xs text-gray-500">{g.help}</span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Pick value={filter.level} onChange={set("level")} label="Level">
          <option value="">All levels</option>
          <option value="hot">Hot</option>
          <option value="warm">Warm</option>
          <option value="low">Quiet now</option>
        </Pick>
        <Pick value={filter.status} onChange={set("status")} label="Status">
          <option value="">All open</option>
          {STATUSES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
        </Pick>
        <Pick value={filter.track} onChange={set("track")} label="Campaign or marketing">
          <option value="">Campaign and marketing</option>
          {Object.entries(TRACKS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </Pick>
        <Pick value={filter.group} onChange={set("group")} label="What they did">
          <option value="">Everything they did</option>
          {GROUPS.map((g) => <option key={g.key} value={g.key}>{g.label}</option>)}
        </Pick>
        <label className="flex min-w-[180px] flex-1 items-center gap-2 rounded-lg border border-gray-300 bg-white px-2.5 sm:max-w-xs">
          <Search className="h-3.5 w-3.5 text-gray-400" />
          <input value={filter.search} onChange={(e) => set("search")(e.target.value)} placeholder="Name, phone or ID" aria-label="Search" className="w-full border-0 bg-transparent py-1.5 text-xs outline-none focus:ring-0" />
        </label>
        {JSON.stringify(filter) !== JSON.stringify(EMPTY) && (
          <button type="button" onClick={() => setFilter(EMPTY)} className="text-xs font-medium text-red-700 hover:underline">Clear</button>
        )}
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        {isLoading ? (
          <p className="flex items-center justify-center gap-2 py-12 text-gray-500"><Loader2 className="h-4 w-4 animate-spin" /> Loading...</p>
        ) : isError ? (
          <p className="py-12 text-center text-red-600">Could not load the list. Press Refresh to try again.</p>
        ) : rows.length === 0 ? (
          <p className="py-12 text-center text-gray-500">{people.length ? "Nobody matches this filter." : "Nobody has enough points right now."}</p>
        ) : (
          <ul className="divide-y divide-gray-200">
            {rows.map((p) => (
              <PotentialPersonCard key={p.id} person={p} onWhatsApp={() => setMessageTo(p)} onCampaign={() => setCampaignFor(p)} onMarketing={() => setMarketingFor(p)} />
            ))}
          </ul>
        )}
      </div>

      {data && <Rules rules={data.data.rules} />}

      <WaTemplateSendModal
        open={Boolean(messageTo)}
        onClose={() => setMessageTo(null)}
        targetType="user"
        targetId={messageTo?.id}
        phone={messageTo?.phone}
        name={messageTo?.name}
        audiences={["dropshipper"]}
        // A new person becomes "Contacted" by itself once WhatsApp was used.
        onSent={() => messageTo?.status === "new" && save({ id: messageTo.id, status: "contacted" })}
      />
      {campaignFor && <RecommendProductModal person={campaignFor} onClose={() => setCampaignFor(null)} onDone={() => { setCampaignFor(null); refetch(); }} />}
      {marketingFor && <InviteMarketingModal person={marketingFor} onClose={() => setMarketingFor(null)} />}
      {adding && <AddDropshipperModal onListIds={new Set(people.filter((p) => !isPutAway(p)).map((p) => p.id))} onClose={() => setAdding(false)} />}
    </div>
  );
};

export default AdminPotentialDropshippers;
