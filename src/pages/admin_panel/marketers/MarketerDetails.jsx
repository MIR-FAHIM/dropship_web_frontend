import { useState } from "react";
import PropTypes from "prop-types";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useGetMarketerAuditQuery, useGetMarketerMoneyQuery, useGetMarketerOverviewForAdminQuery } from "../../../redux/features/marketerSafety";
import { useApprovePartnerMutation } from "../../../redux/features/partnerProfile";
import { TrustBadges, taka } from "../../../components/freelance/adExpert";
import { Avatar } from "../../../components/freelance/freelanceData";
import Documents from "../../../components/marketer/Documents";
import PayoutList from "../../../components/marketer/PayoutList";
import Tabs from "../../../components/marketer/Tabs";
import ExpertEditor from "../freelance/ExpertEditor";
import { ExpertSheet } from "../freelance/ExpertReview";
import CampaignMap from "./CampaignMap";
import ReportsPanel from "./ReportsPanel";
import SafeAccessButton from "./SafeAccessButton";

/** Admin → Marketers → one marketer: campaigns, daily results, papers, prices, money and what admins did in their panel. */
const box = "rounded-xl border border-gray-200 bg-white p-4";
const when = (iso) => (iso ? new Date(iso).toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—");
const Loading = () => <p className="py-10 text-center"><Loader2 className="mx-auto h-6 w-6 animate-spin text-gray-400" /></p>;
const DEPOSIT = { approved: "bg-emerald-100 text-emerald-800", pending: "bg-amber-100 text-amber-900", rejected: "bg-gray-200 text-gray-700" };

function Money({ id }) {
  const { data, isLoading, isError } = useGetMarketerMoneyQuery(id);
  const m = data?.data;
  if (isLoading) return <Loading />;
  if (isError || !m) return <p className="py-6 text-center text-sm text-gray-700">Could not load the money.</p>;
  const tk = (n) => taka(n, "en");
  return (
    <div className="space-y-4">
      <section className={box}>
        <div className="flex flex-wrap items-baseline justify-between gap-2"><h3 className="text-sm font-bold text-gray-900">Paid to the marketer</h3><p className="text-xs text-gray-700">Received in total <b className="text-base text-gray-900">{tk(m.received)}</b></p></div>
        <p className="mt-1 break-words text-xs text-gray-700">Pay to: {m.pay_to.length ? m.pay_to.map((a) => <b key={a.id} className="mr-3 inline-block break-all text-gray-900">{[a.method_label, a.bank_name !== a.method_label && a.bank_name, a.account_no, a.acc_name, a.branch, a.route && `routing ${a.route}`].filter(Boolean).join(" · ")}</b>) : "no account given yet"}</p>
        <PayoutList rows={m.payouts} admin />
        <p className="text-xs text-gray-600">A payment for an ad job is recorded on the job page, commission under Marketer Commissions. You can pay at any time.</p>
      </section>
      <section className={box}>
        <h3 className="text-sm font-bold text-gray-900">Recharges for this marketer&apos;s jobs</h3>
        <p className="text-xs text-gray-600">Only accounts admins see this. Into wallets: <b className="text-gray-900">{tk(m.deposit_total)}</b> · payment charges: <b className="text-gray-900">{tk(m.charge_total)}</b></p>
        {m.deposits.length === 0 ? <p className="py-6 text-center text-sm text-gray-600">No recharge is linked to these jobs yet.</p> : (
          <ul className="divide-y divide-gray-100">{m.deposits.map((d) => (
            <li key={d.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-2.5 text-xs text-gray-700">
              <p className="min-w-0 flex-1 basis-56 break-words"><b className="text-gray-900">{d.dropshipper}</b> · <Link to={`/admin-panel/freelance?open=${d.hire_id}`} className="font-semibold text-teal-700 hover:underline">{d.title}</Link><span className="block text-gray-600">{when(d.approved_at || d.created_at)} · {d.payment_method}{d.collected_outside && " (outside the website)"} · {d.trx_id}</span></p>
              <p className="text-right"><b className="text-sm text-gray-900">{tk(d.amount)}</b><span className="block">charge {tk(d.charge)}{d.charge_rule && ` (${d.charge_rule})`}</span></p>
              <span className={`rounded px-2 py-0.5 text-[11px] font-bold ${DEPOSIT[d.status] || DEPOSIT.rejected}`}>{d.status}</span>
            </li>
          ))}</ul>
        )}
      </section>
    </div>
  );
}
Money.propTypes = { id: PropTypes.number.isRequired };

function Audit({ id }) {
  const [page, setPage] = useState(1);
  const { data, isLoading, isError } = useGetMarketerAuditQuery({ id, page });
  const d = data?.data;
  if (isLoading) return <Loading />;
  if (isError || !d) return <p className="py-6 text-center text-sm text-gray-700">Could not load the history.</p>;
  return (
    <section className={box}>
      <h3 className="text-sm font-bold text-gray-900">What admins did</h3>
      <p className="text-xs text-gray-600">Every time an admin opened this panel or a document, and every change made as this marketer.</p>
      {d.data.length === 0 ? <p className="py-6 text-center text-sm text-gray-600">Nothing yet.</p> : (
        <ul className="divide-y divide-gray-100">{d.data.map((l) => (
          <li key={l.id} className="py-2.5 text-xs text-gray-700">
            <p className="break-words"><b className="text-gray-900">{l.by || "Admin"}</b> {l.action}{l.hire_id && <> · <Link to={`/admin-panel/freelance?open=${l.hire_id}`} className="font-semibold text-teal-700 hover:underline">job #{l.hire_id}</Link></>} <span className="text-gray-500">· {when(l.created_at)}</span></p>
            {l.data && Object.keys(l.data).length > 0 && <p className="mt-0.5 break-words text-gray-600">{Object.entries(l.data).map(([k, v]) => `${k}: ${typeof v === "object" ? JSON.stringify(v) : v}`).join(" · ")}</p>}
          </li>
        ))}</ul>
      )}
      {d.last_page > 1 && (
        <div className="flex items-center justify-between pt-3 text-xs text-gray-700">
          <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)} className="rounded-lg border border-gray-300 px-3 py-1.5 font-semibold disabled:opacity-40">Previous</button>{page} / {d.last_page}
          <button type="button" disabled={page >= d.last_page} onClick={() => setPage(page + 1)} className="rounded-lg border border-gray-300 px-3 py-1.5 font-semibold disabled:opacity-40">Next</button>
        </div>
      )}
    </section>
  );
}
Audit.propTypes = { id: PropTypes.number.isRequired };

const TABS = ["campaigns", "reports", "documents", "profile", "money", "history"];

export default function MarketerDetails() {
  const id = Number(useParams().id);
  const [params, setParams] = useSearchParams();
  const tab = TABS.includes(params.get("tab")) ? params.get("tab") : "campaigns";
  const { data, isLoading, isError, error } = useGetMarketerOverviewForAdminQuery(id);
  const [approve, { isLoading: approving }] = useApprovePartnerMutation();
  const [editing, setEditing] = useState(null);
  const m = data?.data;
  const back = <Link to="/admin-panel/marketers" className="text-xs font-bold text-teal-700 hover:underline">← All marketers</Link>;
  if (isLoading) return <Loading />;
  if (isError || !m) return <div className="space-y-3">{back}<p className="rounded-xl border border-gray-200 bg-white py-14 text-center text-sm text-gray-700">{error?.data?.message || "Could not load the marketer."}</p></div>;
  const ok = async () => {
    try { await approve(id).unwrap(); toast.success("Approved. They got an email."); } catch (err) { toast.error(err?.data?.message || "Could not approve."); }
  };
  const c = m.counts;
  const state = m.application_status === "pending" ? ["Waiting for approval", "bg-amber-100 text-amber-900"] : m.application_status === "rejected" ? ["Not approved", "bg-gray-200 text-gray-700"] : m.banned ? ["Inactive", "bg-rose-100 text-rose-800"] : ["Active", "bg-emerald-100 text-emerald-800"];

  return (
    <div className="space-y-4">
      {back}
      <header className={`${box} flex flex-wrap items-center gap-4`}>
        <Avatar src={m.avatar} name={m.name} />
        <div className="min-w-0 flex-1 basis-60">
          <h1 className="flex flex-wrap items-center gap-2 text-lg font-bold text-gray-900">{m.business_name || m.name}<span className={`rounded px-2 py-0.5 text-[11px] font-bold ${state[1]}`}>{state[0]}</span></h1>
          <p className="break-words text-xs text-gray-700">{[m.business_name && m.name, m.phone, m.email, `#${m.id}`].filter(Boolean).join(" · ")}</p>
          <p className="text-xs text-gray-600">Dropshippers see: {m.mask_identity ? `only the first name${m.display_name ? ` (${m.display_name})` : ""}` : `${m.display_name || "first name"} and the full name`}</p>
          <div className="mt-1"><TrustBadges badges={m.badges} lang="en" /></div>
        </div>
        <div className="flex flex-wrap gap-2">
          {m.application_status === "pending" && <button type="button" disabled={approving} onClick={ok} className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-bold text-white hover:bg-teal-700 disabled:opacity-50">Approve</button>}
          {m.application_status === "approved" && !m.banned && <SafeAccessButton marketerId={id} name={m.name} />}
        </div>
      </header>
      <Tabs value={tab} onChange={(k) => setParams(k === "campaigns" ? {} : { tab: k })}
        items={[["campaigns", `Campaigns (${c.active})`], ["reports", "Daily results", c.reports_waiting + c.reports_missing], ["documents", "Security and NID", c.documents_waiting], ["profile", "Profile and rates"], ["money", "Money"], ["history", "Safe access log"]]} />
      {tab === "campaigns" && <div className={box}><CampaignMap marketerId={id} /></div>}
      {tab === "reports" && <div className={box}><ReportsPanel marketerId={id} start="all" /></div>}
      {tab === "documents" && <Documents marketerId={id} />}
      {tab === "profile" && <ExpertSheet id={id} onEdit={setEditing} />}
      {tab === "money" && <Money id={id} />}
      {tab === "history" && <Audit id={id} />}
      {editing && <ExpertEditor expert={editing} onClose={() => setEditing(null)} />}
    </div>
  );
}
