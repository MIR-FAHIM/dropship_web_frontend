import { useState } from "react";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import { AlertTriangle, Loader2, Package } from "lucide-react";
import { useGetCampaignMapQuery } from "../../../redux/features/marketerSafety";
import { PLATFORMS, pick, usd } from "../../../components/freelance/adExpert";
import { CAMPAIGNS } from "../../../components/freelance/hireForm";
import { StatusPill, imageUrl } from "../../../components/freelance/freelanceData";
import SafeAccessButton from "./SafeAccessButton";

/** Who runs which campaign, for which dropshipper and product. marketerId: only this marketer. short: for the dashboard. */
const field = "mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-normal text-gray-900";
const day = (iso) => (iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—");

function Campaign({ c, one, access }) {
  const image = c.product?.image;
  return (
    <li className="flex flex-wrap items-start gap-3 py-3">
      <span className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-lg border border-gray-200 bg-gray-50 text-gray-400">{image ? <img src={imageUrl(image)} alt="" loading="lazy" className="h-full w-full object-cover" /> : <Package className="h-5 w-5" />}</span>
      <div className="min-w-0 flex-1 basis-56 space-y-1 text-xs text-gray-700">
        <p className="flex flex-wrap items-center gap-2"><Link to={`/admin-panel/freelance?open=${c.id}`} className="break-words text-sm font-bold text-gray-900 hover:underline">{c.product?.name || c.product_name || c.title}</Link><StatusPill status={c.status} />
          {c.missing_days > 0 && <span className="inline-flex items-center gap-1 rounded bg-rose-100 px-1.5 py-0.5 text-[11px] font-bold text-rose-800"><AlertTriangle className="h-3 w-3" />{c.missing_days} day{c.missing_days > 1 && "s"} without results</span>}</p>
        <p className="break-words">{!one && <>Marketer: <Link to={`/admin-panel/marketers/${c.marketer.id}`} className="font-semibold text-teal-700 hover:underline">{c.marketer.name}</Link> · </>}Dropshipper: <Link to={`/admin-panel/dropshippers/${c.dropshipper.id}`} className="font-semibold text-teal-700 hover:underline">{c.dropshipper.name}</Link> #{c.dropshipper.id}{c.product?.id && ` · product #${c.product.id}`}</p>
        <p className="text-gray-600">{[c.campaign && pick(CAMPAIGNS, c.campaign, "en"), c.platform && pick(PLATFORMS, c.platform, "en"), c.daily_budget_usd != null && `${usd(c.daily_budget_usd, "en")} × ${c.days} days = ${usd(c.total_usd, "en")}`, `since ${day(c.started_at || c.created_at)}`].filter(Boolean).join(" · ")}</p>
      </div>
      {access && <SafeAccessButton small marketerId={c.marketer.id} name={c.marketer.name} path={`/marketer-panel/freelance?open=${c.id}`} />}
    </li>
  );
}
Campaign.propTypes = { c: PropTypes.object.isRequired, one: PropTypes.bool, access: PropTypes.bool };

export default function CampaignMap({ marketerId, short = false }) {
  const [f, setF] = useState({ marketer_id: "", dropshipper_id: "", product_id: "", status: "active" });
  const [page, setPage] = useState(1);
  const chosen = Object.fromEntries(Object.entries({ ...f, marketer_id: marketerId || f.marketer_id }).filter(([, v]) => v));
  const { data, isLoading, isFetching, isError, refetch } = useGetCampaignMapQuery({ ...chosen, page, per_page: short ? 5 : 20 });
  const d = data?.data;
  const set = (k) => (e) => { const v = e.target.value; setF((x) => ({ ...x, [k]: v })); setPage(1); };
  const choose = (k, name, list) => <label className="text-xs font-semibold text-gray-700">{name}<select value={f[k]} onChange={set(k)} className={field}><option value="">All</option>{(list || []).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>;
  const last = d?.campaigns.last_page || 1;

  return (
    <div className="space-y-3">
      <div className={`grid grid-cols-1 gap-3 sm:grid-cols-2 ${marketerId ? "" : "lg:grid-cols-4"}`}>
        {!marketerId && choose("marketer_id", "Marketer", d?.marketers)}
        {!marketerId && choose("dropshipper_id", "Dropshipper", d?.dropshippers)}
        {!marketerId && choose("product_id", "Product", d?.products)}
        <label className="text-xs font-semibold text-gray-700">Status<select value={f.status} onChange={set("status")} className={field}><option value="active">Running now</option><option value="open">Running or starting</option><option value="closed">Finished</option><option value="all">All</option></select></label>
      </div>
      {isLoading ? <p className="py-8 text-center"><Loader2 className="mx-auto h-6 w-6 animate-spin text-gray-400" /></p>
        : isError || !d ? <p className="py-6 text-center text-sm text-gray-700">Could not load. <button type="button" onClick={refetch} className="font-bold text-teal-700 underline">Try again</button></p>
          : d.campaigns.data.length === 0 ? <p className="py-8 text-center text-sm text-gray-600">{f.status === "active" ? "No campaign is running." : "No campaign here."}</p> : (
            <ul className={`divide-y divide-gray-100 ${isFetching ? "opacity-60" : ""}`}>{d.campaigns.data.map((c) => <Campaign key={c.id} c={c} one={!!marketerId} access={!short} />)}</ul>
          )}
      {short ? d?.campaigns.total > 5 && <Link to="/admin-panel/campaigns" className="block rounded-lg bg-gray-100 px-4 py-2.5 text-center text-sm font-semibold text-gray-800 hover:bg-gray-200">See all {d.campaigns.total}</Link>
        : last > 1 && (
          <div className="flex items-center justify-between text-xs text-gray-700">
            <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)} className="rounded-lg border border-gray-300 px-3 py-1.5 font-semibold disabled:opacity-40">Previous</button>{page} / {last}
            <button type="button" disabled={page >= last} onClick={() => setPage(page + 1)} className="rounded-lg border border-gray-300 px-3 py-1.5 font-semibold disabled:opacity-40">Next</button>
          </div>
        )}
    </div>
  );
}
CampaignMap.propTypes = { marketerId: PropTypes.number, short: PropTypes.bool };
