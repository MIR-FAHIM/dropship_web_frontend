/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Briefcase, Megaphone, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import DropshipperLink from "../../../../components/shared/DropshipperLink";
import { useUpdatePotentialDropshipperMutation } from "../../../../redux/features/potentialDropshippers";
import { ANSWERS, LEVELS, STAGES, STATUSES, TRACKS, hireText, nextStep, reasonText } from "./potentialText";

const day = (v) => (v ? new Date(v).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Asia/Dhaka" }) : null);

/** One person: why they are here, what they look at, and the team's work with them. */
const PotentialPersonCard = ({ person: p, onWhatsApp, onCampaign, onMarketing }) => {
  const [save, { isLoading }] = useUpdatePotentialDropshipperMutation();
  const [note, setNote] = useState(p.note || "");
  useEffect(() => setNote(p.note || ""), [p.note]);

  const level = LEVELS[p.level];
  const stage = STAGES.find((s) => s.key === p.stage);
  const status = STATUSES.find((s) => s.key === p.status);
  const update = (body) =>
    save({ id: p.id, ...body })
      .unwrap()
      .then(() => toast.success("Saved"))
      .catch((e) => toast.error(e?.data?.message || "Could not save."));

  return (
    <li className="grid gap-4 px-4 py-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_260px]">
      <div className="min-w-0">
        <div className="flex items-start gap-3">
          <span className={`shrink-0 rounded-lg px-2.5 py-1 text-center ${level.chip}`}>
            <span className="block text-lg font-bold leading-6">{p.score}</span>
            <span className="block text-[11px] leading-4">{level.label}</span>
          </span>
          <div className="min-w-0">
            <p className="break-words font-semibold"><DropshipperLink id={p.id}>{p.name || `#${p.id}`}</DropshipperLink></p>
            <p className="text-xs text-gray-500">{[p.phone || "No phone", `ID ${p.id}`, p.joined_at && `joined ${day(p.joined_at)}`].filter(Boolean).join(" · ")}</p>
            <p className="mt-1 text-xs">
              {p.orders ? `${p.orders} ${p.orders === 1 ? "order" : "orders"}, ${p.orders_completed} completed, last ${day(p.last_order_at)}` : "No order yet"}
              {p.last_open_at && ` · last opened a product ${day(p.last_open_at)}`}
            </p>
          </div>
        </div>
        <p className="mt-2 text-xs">
          <span className={`rounded-full px-2 py-0.5 font-medium ${p.stage === "running" ? "bg-emerald-600 text-white" : "bg-gray-900 text-white"}`}>
            {[TRACKS[p.track], stage?.label].filter(Boolean).join(": ")}
          </span>
        </p>
        <p className="mt-1.5 text-xs font-medium text-red-700">Next: {nextStep(p)}</p>
      </div>

      <div className="min-w-0 space-y-2">
        <ul className="flex flex-wrap gap-1.5">
          {p.reasons.map((r) => (
            <li key={r.key} className="rounded-full border border-gray-200 bg-gray-50 px-2 py-0.5 text-xs">
              {reasonText(r)} <b className="font-semibold text-gray-500">+{r.points}</b>
            </li>
          ))}
          {p.reasons.length === 0 && <li className="text-xs text-gray-500">{p.added ? "Added by the team, no points in the last 14 days" : "Nothing in the last 14 days"}</li>}
        </ul>
        {p.products.length > 0 && (
          <div className="text-xs">
            <p className="font-medium text-gray-500">Opens most</p>
            {p.products.map((x) => (
              <p key={x.id} className="flex gap-1">
                <Link to={`/admin-panel/products/${x.id}`} title={x.name} className="truncate hover:text-blue-700 hover:underline">{x.name}</Link>
                <span className="shrink-0 text-gray-500">· {x.opens}×{x.is_orderable ? "" : " · cannot be ordered now"}</span>
              </p>
            ))}
          </div>
        )}
        {p.recommended.length > 0 && (
          <div className="text-xs">
            <p className="font-medium text-gray-500">Campaign products</p>
            {p.recommended.map((x) => (
              <p key={x.product_id} className="flex gap-1"><span className="truncate" title={x.name}>{x.name}</span><span className="shrink-0 text-gray-500">· {ANSWERS[x.answer] || "No answer yet"}</span></p>
            ))}
          </div>
        )}
        {(p.hire || p.marketing_invited_at) && (
          <div className="text-xs">
            <p className="font-medium text-gray-500">Professional marketing</p>
            {p.hire ? (
              <p className="flex gap-1">
                <Link to={`/admin-panel/freelance?status=all&open=${p.hire.id}`} title={p.hire.title} className="truncate hover:text-blue-700 hover:underline">{p.hire.title}</Link>
                <span className="shrink-0 text-gray-500">· {hireText(p.hire)}</span>
              </p>
            ) : (
              <p>Invited {day(p.marketing_invited_at)}<span className="text-gray-500"> · No request yet</span></p>
            )}
          </div>
        )}
      </div>

      <div className="space-y-2">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onCampaign}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-red-600 px-2 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
          >
            <Megaphone className="h-3.5 w-3.5" /> Campaign
          </button>
          <button
            type="button"
            onClick={onMarketing}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-gray-900 px-2 py-1.5 text-xs font-semibold text-white hover:bg-gray-700"
          >
            <Briefcase className="h-3.5 w-3.5" /> Pro marketing
          </button>
          <button
            type="button"
            onClick={onWhatsApp}
            disabled={!p.phone}
            className="col-span-2 inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-2 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-40"
          >
            <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
          </button>
        </div>
        <select
          value={p.status}
          disabled={isLoading}
          onChange={(e) => update({ status: e.target.value })}
          aria-label={`Status of ${p.name}`}
          className={`w-full rounded-lg border border-gray-300 py-1.5 pl-3 pr-8 text-xs font-medium ${status?.chip || ""}`}
        >
          {STATUSES.filter((s) => s.key !== "ordered" || p.status === "ordered").map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
        </select>
        {p.status === "follow_up" && (
          <label className={`flex items-center justify-between gap-2 text-xs ${p.due ? "font-semibold text-red-700" : "text-gray-600"}`}>
            {p.due ? "Follow up now" : "Follow up on"}
            <input
              type="date"
              value={p.follow_up_on || ""}
              disabled={isLoading}
              onChange={(e) => update({ follow_up_on: e.target.value || null })}
              className="rounded-lg border border-gray-300 px-2 py-1 text-xs"
            />
          </label>
        )}
        <textarea
          rows={2}
          maxLength={2000}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Note"
          aria-label={`Note about ${p.name}`}
          className="w-full rounded-lg border border-gray-300 px-2.5 py-1.5 text-xs"
        />
        <div className="flex items-center justify-between gap-2 text-[11px] text-gray-500">
          <span>{[p.contacted_at && `Contacted ${day(p.contacted_at)}`, p.updated_by].filter(Boolean).join(", ")}</span>
          {note.trim() !== (p.note || "") && (
            <button type="button" disabled={isLoading} onClick={() => update({ note })} className="rounded-lg bg-gray-900 px-3 py-1 font-semibold text-white disabled:opacity-50">
              Save note
            </button>
          )}
        </div>
      </div>
    </li>
  );
};

export default PotentialPersonCard;
