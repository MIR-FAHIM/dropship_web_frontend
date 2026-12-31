import { useSearchParams } from "react-router-dom";
import { useGetHireReportsQuery } from "../../../redux/features/marketerSafety";
import Tabs from "../../../components/marketer/Tabs";
import CampaignMap from "./CampaignMap";
import ReportsPanel, { MissingReports } from "./ReportsPanel";

/** Admin → Marketers → Ad campaigns: who runs what for whom, the daily results to check and the ones that are missing. */
export default function AdminCampaigns() {
  const [params, setParams] = useSearchParams();
  const tab = ["reports", "missing"].includes(params.get("tab")) ? params.get("tab") : "map";
  const { data } = useGetHireReportsQuery({ status: "pending", page: 1, per_page: 20 });
  const d = data?.data;
  return (
    <div className="space-y-4">
      <div><h1 className="text-2xl font-bold text-gray-900">Ad campaigns</h1><p className="mt-1 text-sm text-gray-600">Which marketer runs ads for which dropshipper and product.</p></div>
      <Tabs items={[["map", "Campaigns"], ["reports", "Daily results", d?.waiting], ["missing", "Missing results", d?.missing.length]]} value={tab} onChange={(k) => setParams(k === "map" ? {} : { tab: k })} />
      <div className="rounded-xl border border-gray-200 bg-white p-4">
        {tab === "map" ? <CampaignMap /> : tab === "reports" ? <ReportsPanel /> : <MissingReports rows={d?.missing || []} />}
      </div>
    </div>
  );
}
