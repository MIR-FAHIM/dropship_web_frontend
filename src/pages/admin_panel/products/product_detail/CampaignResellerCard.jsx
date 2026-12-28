/* eslint-disable react-refresh/only-export-components */
import { useState } from "react";
import PropTypes from "prop-types";
import {
  Check, CheckCheck, Eye, HandHelping, Megaphone, MessageCircle, Package, Pencil, Phone, Send, ShoppingCart, StickyNote, ThumbsUp, Trash2, X,
} from "lucide-react";

/**
 * One dropshipper of a product campaign: who they are, how far they got (sent → seen → agreed → ad → order),
 * and the one thing the team should do next.
 */

export const STATUS = {
  invited: { label: "ইনভাইট করা", cls: "bg-slate-100 text-slate-700", avatar: "bg-slate-100 text-slate-700" },
  agreed: { label: "রাজি হয়েছে", cls: "bg-sky-100 text-sky-800", avatar: "bg-sky-100 text-sky-800" },
  running: { label: "অ্যাড চলছে", cls: "bg-green-100 text-green-800", avatar: "bg-green-100 text-green-800" },
  stopped: { label: "বন্ধ", cls: "bg-gray-200 text-gray-700", avatar: "bg-gray-200 text-gray-600" },
};

export const bn = (n) => Number(n || 0).toLocaleString("bn-BD");
const when = (iso) => (iso ? new Date(String(iso).replace(" ", "T")).toLocaleDateString("bn-BD", { day: "numeric", month: "short" }) : "");

const waLink = (phone, text) => {
  const d = String(phone || "").replace(/\D/g, "");
  if (!d) return null;
  const num = d.startsWith("880") ? d : d.startsWith("0") ? `88${d}` : d;
  return `https://wa.me/${num}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
};

const initials = (name) => {
  const words = String(name || "?").replace(/[^\p{L}\p{M}\s]/gu, " ").trim().split(/\s+/).filter(Boolean);
  // First "letter" with its Bangla vowel signs, so মো stays readable.
  const first = (w) => w?.match(/^\p{L}\p{M}*/u)?.[0] || "";
  const one = first(words[0]);
  // Bangla letters are wide: one fits the circle, two do not.
  const two = words.length > 1 && /^[A-Za-z]/.test(one) ? first(words[words.length - 1]) : "";
  return (one + two).toUpperCase() || "?";
};

/** Same rule as the API total "need_help". */
export const needsHelp = (r) => r.answer === "help" && r.status !== "stopped";
export const hasOrders = (r) => r.orders.since_added > 0;
/** Saw it on the dashboard but did not answer, and nobody moved the status on. */
export const isWaiting = (r) => r.status === "invited" && !!r.seen_at && !r.answer;

/** What to do next with this dropshipper. Lower rank = look at it first. */
export const nextStep = (r) => {
  if (r.status === "stopped") {
    return { rank: 9, tone: "gray", icon: X, text: r.answer === "no" ? `আগ্রহী না · ${when(r.answered_at)}` : "ক্যাম্পেইন বন্ধ" };
  }
  if (needsHelp(r)) return { rank: 0, tone: "red", icon: HandHelping, text: `সাহায্য চেয়েছেন (${when(r.answered_at)}) — যোগাযোগ করুন` };
  if (r.status === "agreed") return { rank: 1, tone: "sky", icon: ThumbsUp, text: "অ্যাড চালাতে রাজি — শুরু করতে সাহায্য করুন" };
  if (r.status === "running") {
    return hasOrders(r)
      ? { rank: 2, tone: "green", icon: ShoppingCart, text: "অ্যাড চলছে, অর্ডারও আসছে 🎉" }
      : { rank: 3, tone: "green", icon: Megaphone, text: "অ্যাড চলছে — এখনো অর্ডার আসেনি" };
  }
  if (isWaiting(r)) return { rank: 4, tone: "amber", icon: Eye, text: "দেখেছেন, উত্তর দেননি — ফলো-আপ করুন" };
  if (r.sent_count > 0) return { rank: 6, tone: "gray", icon: Send, text: "পাঠানো হয়েছে, এখনো দেখেননি — WhatsApp করুন" };
  return { rank: 5, tone: "gray", icon: Send, text: "এখনো পাঠানো হয়নি — অ্যাপে পাঠান" };
};

const TONE = {
  red: "bg-red-50 text-red-800",
  sky: "bg-sky-50 text-sky-900",
  green: "bg-green-50 text-green-900",
  amber: "bg-amber-50 text-amber-900",
  gray: "bg-gray-50 text-gray-700",
};

function Journey({ r }) {
  const running = r.status === "running";
  const steps = [
    { key: "sent", label: "পাঠানো", done: r.sent_count > 0, title: r.sent_count > 0 ? `${bn(r.sent_count)} বার পাঠানো, শেষ ${when(r.last_sent_at)}` : "এখনো পাঠানো হয়নি" },
    { key: "seen", label: "দেখেছেন", done: !!r.seen_at, title: r.seen_at ? `ড্যাশবোর্ডে দেখেছেন ${when(r.seen_at)}` : "ড্যাশবোর্ডে এখনো দেখেননি" },
    { key: "agreed", label: "রাজি", done: r.status === "agreed" || running, title: "অ্যাড চালাতে রাজি" },
    { key: "running", label: "অ্যাড", done: running, title: "অ্যাড চলছে" },
    { key: "order", label: "অর্ডার", done: hasOrders(r), title: "যোগ করার পর অর্ডার" },
  ];
  return (
    <ol className="grid grid-cols-5" aria-label="অগ্রগতি">
      {steps.map((s, i) => (
        <li key={s.key} title={s.title} className="relative flex flex-col items-center gap-1">
          {i > 0 && <span aria-hidden="true" className={`absolute right-1/2 top-[9px] h-0.5 w-full ${s.done && steps[i - 1].done ? "bg-green-500" : "bg-gray-200"}`} />}
          <span className={`relative z-[1] flex h-5 w-5 items-center justify-center rounded-full ring-2 ring-white ${s.done ? "bg-green-600 text-white" : "border-2 border-gray-300 bg-white"}`}>
            {s.done && <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />}
          </span>
          <span className={`text-[11px] leading-tight ${s.done ? "font-semibold text-gray-800" : "text-gray-500"}`}>
            {s.label}<span className="sr-only">{s.done ? " — হয়েছে" : " — হয়নি"}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}
Journey.propTypes = { r: PropTypes.object.isRequired };

const iconBtn = "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-gray-500 transition hover:bg-gray-100 hover:text-gray-800 disabled:opacity-50";

export default function CampaignResellerCard({ r, message, act, busy, selected, onSelect }) {
  const [editing, setEditing] = useState(false);
  const [note, setNote] = useState(r.note || "");
  const o = r.orders;
  const wa = waLink(r.phone, message);
  const step = nextStep(r);
  const StepIcon = step.icon;
  const status = STATUS[r.status] || STATUS.invited;
  const inactive = r.status === "stopped";

  const saveNote = async (e) => {
    e.preventDefault();
    if (await act("update", { rowId: r.id, note: note.trim() || null }, "নোট সেভ হয়েছে")) setEditing(false);
  };

  return (
    <li className={`flex flex-col rounded-2xl border bg-white p-4 transition hover:shadow-md ${
      selected ? "border-red-500 ring-1 ring-red-500" : needsHelp(r) ? "border-red-200" : "border-gray-200"
    }`}>
      {/* who */}
      <div className="flex items-start gap-3">
        <label className="relative shrink-0 cursor-pointer" title="বেছে নিন">
          <input type="checkbox" checked={selected} onChange={onSelect} aria-label={`${r.name} বেছে নিন`} className="peer sr-only" />
          <span aria-hidden="true" className={`flex h-11 w-11 items-center justify-center rounded-full text-sm font-bold peer-focus-visible:ring-2 peer-focus-visible:ring-red-500 peer-focus-visible:ring-offset-2 ${selected ? "bg-red-600 text-white" : status.avatar}`}>
            {selected ? <Check className="h-5 w-5" strokeWidth={3} /> : initials(r.name)}
          </span>
          {!selected && <span aria-hidden="true" className="absolute -bottom-0.5 -right-0.5 h-4 w-4 rounded border-2 border-gray-300 bg-white" />}
        </label>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-gray-900" title={r.name}>{r.name}</p>
          <p className="flex flex-wrap items-center gap-x-2 text-xs text-gray-500">
            <span>#{r.user_id}</span>
            {r.phone && <a href={`tel:${r.phone}`} className="inline-flex items-center gap-1 hover:text-gray-900 hover:underline"><Phone className="h-3 w-3" aria-hidden="true" />{r.phone}</a>}
            {r.is_banned && <span className="rounded bg-red-50 px-1.5 text-[11px] font-bold text-red-700">ব্যানড</span>}
          </p>
        </div>
        <select aria-label={`${r.name} — স্ট্যাটাস`} value={r.status} disabled={busy}
          onChange={(e) => act("update", { rowId: r.id, status: e.target.value }, `স্ট্যাটাস: ${STATUS[e.target.value].label}`)}
          className={`shrink-0 cursor-pointer rounded-full border-0 py-1 pl-2.5 pr-1.5 text-xs font-bold focus:ring-2 focus:ring-red-500/40 ${status.cls}`}>
          {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
      </div>

      {/* next step */}
      <p className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold ${TONE[step.tone]}`}>
        <StepIcon className="h-4 w-4 shrink-0" aria-hidden="true" />{step.text}
      </p>

      {!inactive && <div className="mt-3"><Journey r={r} /></div>}

      {/* orders: numbers only when there is something to count */}
      {hasOrders(r) ? (
        <dl className="mt-3 grid grid-cols-4 divide-x divide-gray-200 rounded-lg bg-gray-50 py-2 text-center">
          {[["অর্ডার", o.since_added, "text-gray-900"], ["পিস", o.qty, "text-gray-900"], ["ডেলিভারড", o.delivered, "text-green-700"], ["বাতিল/রিটার্ন", o.failed, o.failed ? "text-red-700" : "text-gray-900"]].map(([label, value, cls]) => (
            <div key={label} className="flex flex-col-reverse px-1">
              <dt className="text-[11px] text-gray-600">{label}</dt>
              <dd className={`text-base font-bold leading-tight ${cls}`}>{bn(value)}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {(o.all_time > o.since_added || o.last_order_at) && (
        <p className="mt-2 flex items-center gap-1.5 text-xs text-gray-600">
          <Package className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          এই প্রোডাক্টে মোট {bn(o.all_time)}টি অর্ডার{o.last_order_at ? ` · শেষ ${when(o.last_order_at)}` : ""}
        </p>
      )}

      {editing ? (
        <form onSubmit={saveNote} className="mt-3 flex gap-1.5">
          <input aria-label="নোট" autoFocus value={note} maxLength={2000} onChange={(e) => setNote(e.target.value)} placeholder="যেমন: দিনে ৫০০ টাকা বুস্ট করছে"
            className="min-w-0 flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20" />
          <button type="submit" disabled={busy} aria-label="নোট সেভ করুন" className="rounded-lg bg-red-600 px-3 text-white hover:bg-red-700 disabled:opacity-60"><Check className="h-4 w-4" /></button>
          <button type="button" onClick={() => { setNote(r.note || ""); setEditing(false); }} aria-label="বাতিল" className="rounded-lg border border-gray-300 px-3 text-gray-600 hover:bg-gray-50"><X className="h-4 w-4" /></button>
        </form>
      ) : r.note && (
        <button type="button" onClick={() => setEditing(true)} className="mt-3 flex w-full items-start gap-2 rounded-lg bg-amber-50 px-3 py-2 text-left text-xs text-gray-800 hover:bg-amber-100">
          <StickyNote className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" aria-hidden="true" /><span className="min-w-0 break-words">{r.note}</span>
        </button>
      )}

      {/* actions */}
      <div className="mt-auto flex items-center gap-1.5 pt-4">
        {wa && (
          <a href={wa} target="_blank" rel="noreferrer" className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-green-700 px-2 text-xs font-bold text-white hover:bg-green-800">
            <MessageCircle className="h-4 w-4" aria-hidden="true" />WhatsApp
          </a>
        )}
        <button type="button" disabled={busy} onClick={() => act("send", { ids: [r.id], message })}
          className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-gray-300 px-2 text-xs font-bold text-gray-800 hover:bg-gray-50 disabled:opacity-50">
          {r.sent_count > 0 ? <CheckCheck className="h-4 w-4 text-green-700" aria-hidden="true" /> : <Send className="h-4 w-4" aria-hidden="true" />}
          {r.sent_count > 0 ? "আবার পাঠান" : "অ্যাপে পাঠান"}
        </button>
        {!editing && <button type="button" onClick={() => setEditing(true)} aria-label={`${r.name} — নোট`} title="নোট" className={iconBtn}><Pencil className="h-4 w-4" /></button>}
        <button type="button" disabled={busy} aria-label={`${r.name}-কে সরান`} title="সরান"
          onClick={() => window.confirm(`${r.name}-কে ক্যাম্পেইন থেকে সরাবেন?`) && act("remove", { rowId: r.id }, "সরানো হয়েছে")}
          className={`${iconBtn} hover:!bg-red-50 hover:!text-red-700`}><Trash2 className="h-4 w-4" /></button>
      </div>
    </li>
  );
}

CampaignResellerCard.propTypes = {
  r: PropTypes.object.isRequired,
  message: PropTypes.string,
  act: PropTypes.func.isRequired,
  busy: PropTypes.bool,
  selected: PropTypes.bool,
  onSelect: PropTypes.func.isRequired,
};
