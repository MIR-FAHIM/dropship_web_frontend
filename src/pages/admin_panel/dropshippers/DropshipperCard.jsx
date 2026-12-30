/* eslint-disable react/prop-types */
import { Link } from "react-router-dom";
import { Eye, Mail, MapPin, Pencil, Phone, Trash2 } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import DropshipperLink from "../../../components/shared/DropshipperLink";
import VerifiedBadge from "../../../components/shared/VerifiedBadge";
import ProductClicksBadge from "../../../components/shared/ProductClicksBadge";
import { formatWhatsAppUrl } from "../../../utils/whatsapp.utils";
import ConvertToLeadButton from "./ConvertToLeadButton";
import DropshipperStatusToggle from "./DropshipperStatusToggle";
import LoginAsDropshipperButton from "./LoginAsDropshipperButton";

const taka = (v) => `${Number(v) < 0 ? "−" : ""}৳${Math.abs(Number(v || 0)).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
const action = "inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-lg px-2 text-xs font-semibold";

/** One dropshipper on phones and tablets: everything the table row shows, without scrolling sideways. */
export default function DropshipperCard({ user, statusLoading, onToggleStatus, onWhatsApp, onEdit, onRemove }) {
  const phone = user.phone || user.mobile || user.whatsapp;
  const balance = user.balance && typeof user.balance === "object" ? user.balance : null;
  const net = Number(balance ? balance.net_balance : user.wallet_balance ?? 0);
  const held = Number(balance?.pending_reserved || 0);
  const locked = Number(balance?.hire_locked || 0);
  const joined = user.created_at
    ? new Date(user.created_at).toLocaleDateString("bn-BD", { year: "numeric", month: "short", day: "numeric" })
    : null;

  return (
    <li className="flex min-w-0 flex-col rounded-xl border border-gray-200 bg-white p-3.5 shadow-xs">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-blue-600 to-indigo-500 text-xs font-bold uppercase text-white">
          {user.name ? user.name.slice(0, 2) : "DS"}
        </div>
        <div className="min-w-0 flex-1">
          <p className="break-words text-[15px] font-semibold leading-tight text-gray-900">
            <DropshipperLink id={user.id}>{user.name || "অজ্ঞাত নাম"}</DropshipperLink>{" "}
            <VerifiedBadge verified={user.is_verified} compact className="ml-0.5 align-[-2px]" />
          </p>
          {user.business_name && <p className="mt-0.5 break-words text-xs font-medium text-blue-700">{user.business_name}</p>}
          <p className="mt-0.5 text-xs text-gray-500">
            <span className="font-mono font-bold text-gray-700">#{user.id}</span>
            {joined && <> · {joined}</>}
          </p>
        </div>
        <div className="shrink-0">
          <DropshipperStatusToggle user={user} loading={statusLoading} onToggle={onToggleStatus} stacked />
        </div>
      </div>

      <dl className="mt-3 grid grid-cols-[1fr_1fr_1.5fr] divide-x divide-gray-200 rounded-lg bg-gray-50 py-2 text-center">
        <div className="min-w-0 px-1">
          <dt className="text-[11px] text-gray-500">মোট অর্ডার</dt>
          <dd className="text-sm font-bold tabular-nums text-gray-900">{user.total_order_count?.toLocaleString("en-IN") ?? "—"}</dd>
        </div>
        <div className="min-w-0 px-1">
          <dt className="text-[11px] text-gray-500">প্রোডাক্ট ক্লিক</dt>
          <dd><ProductClicksBadge count={user.product_clicks_count} lastClickAt={user.last_product_click_at} /></dd>
        </div>
        <div className="min-w-0 px-1">
          <dt className="text-[11px] text-gray-500">ব্যালেন্স</dt>
          <dd className={`whitespace-nowrap text-sm font-bold tabular-nums ${net < 0 ? "text-rose-700" : "text-gray-900"}`}>{taka(net)}</dd>
        </div>
      </dl>

      {balance && (
        <p className="mt-2 flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-gray-600">
          <span>উত্তোলনযোগ্য: <b className="text-emerald-700">{taka(balance.available_balance)}</b></span>
          {held > 0 && <span>উত্তোলনে আটকে: <b className="text-amber-700">{taka(held)}</b></span>}
          {locked > 0 && <span>অ্যাড জবে লক: <b className="text-amber-700">{taka(locked)}</b></span>}
          <span className="text-gray-500">ক্রেডিট {taka(balance.total_credit)} / ডেবিট {taka(balance.total_debit)}</span>
        </p>
      )}

      <div className="mt-2 space-y-0.5 text-sm text-gray-700">
        {user.phone && (
          <a href={`tel:${user.phone}`} className="flex items-center gap-2 py-1 font-medium"><Phone className="h-4 w-4 shrink-0 text-gray-400" /> {user.phone}</a>
        )}
        {user.email && (
          <a href={`mailto:${user.email}`} className="flex items-center gap-2 py-1 text-xs"><Mail className="h-4 w-4 shrink-0 text-gray-400" /> <span className="min-w-0 break-all">{user.email}</span></a>
        )}
        {user.address && (
          <p className="flex items-start gap-2 py-1 text-xs"><MapPin className="h-4 w-4 shrink-0 text-gray-400" /> <span className="line-clamp-2 min-w-0 break-words">{user.address}</span></p>
        )}
      </div>

      <div className="mt-auto grid grid-cols-2 gap-2 pt-3">
        <Link to={`/admin-panel/dropshippers/${user.id}`} className={`${action} bg-blue-600 text-white`}><Eye className="h-4 w-4" /> বিস্তারিত</Link>
        {formatWhatsAppUrl(phone) ? (
          <button type="button" onClick={() => onWhatsApp({ ...user, waPhone: phone })} className={`${action} bg-green-700 text-white`}>
            <FaWhatsapp size={16} /> WhatsApp
          </button>
        ) : (
          <span className={`${action} bg-gray-100 text-gray-500`}>WhatsApp নেই</span>
        )}
        <LoginAsDropshipperButton user={user} className="min-h-[42px] w-full justify-center" />
        <button type="button" onClick={() => onEdit(user)} className={`${action} border border-indigo-200 text-indigo-700`}><Pencil className="h-4 w-4" /> সম্পাদনা</button>
        <ConvertToLeadButton user={user} leadId={user.lead_id} leadStatus={user.lead_status} className="min-h-[42px] w-full justify-center" />
        <button type="button" onClick={() => onRemove(user)} className={`${action} border border-red-200 text-red-700`}><Trash2 className="h-4 w-4" /> মুছুন</button>
      </div>
    </li>
  );
}
