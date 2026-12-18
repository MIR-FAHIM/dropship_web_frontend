import { useEffect, useMemo, useRef, useState } from "react";
import PropTypes from "prop-types";
import { Link, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import {
  AlertTriangle, ArrowLeft, Check, CheckCheck, Clock, Download, ExternalLink, FileText, Loader2, Lock,
  MessageCircle, Paperclip, Search, Send, Smartphone, StickyNote, X,
} from "lucide-react";
import { baseUrl } from "../../../../config";
import { getFromLocalstorage } from "../../../utils/localstorage.utils";
import {
  useAddWaNoteMutation, useGetWaConversationQuery, useGetWaConversationsQuery, useGetWaStatusQuery,
  useLazyGetWaConversationQuery, useLinkWaUserMutation, useSearchWaUsersQuery, useSendWaMessageMutation,
  useUpdateWaConversationMutation,
} from "../../../redux/features/whatsappCrm";
import { useRecordWaTemplateUseMutation } from "../../../redux/features/waTemplates";
import WaTemplateSendModal from "../../../components/shared/WaTemplateSendModal";

/**
 * Admin panel → WhatsApp CRM (phase 1).
 * Chats with resellers, marketers and suppliers on the company WhatsApp number. Messages typed
 * on the phone's WhatsApp Business app show here too (coexistence), marked "Phone app".
 */

const TYPES = [
  ["", "All"], ["reseller", "Resellers"], ["marketer", "Marketers"], ["supplier", "Suppliers"], ["unknown", "Unknown"],
];
const TYPE_TAG = {
  reseller: "bg-indigo-100 text-indigo-800", marketer: "bg-teal-100 text-teal-800", supplier: "bg-amber-100 text-amber-800",
  team: "bg-gray-200 text-gray-700", unknown: "bg-gray-100 text-gray-500",
};
const TYPE_LABEL = { reseller: "Reseller", marketer: "Marketer", supplier: "Supplier", team: "Team", unknown: "Unknown" };

const fmtPhone = (p) => (p ? `+${p}` : "");
const nameOf = (c) => c?.user?.name || c?.profile_name || fmtPhone(c?.phone);
const time = (v) => (v ? new Date(v).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) : "");
const dayLabel = (v) => {
  const d = new Date(v);
  const today = new Date();
  const y = new Date(); y.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return "Today";
  if (d.toDateString() === y.toDateString()) return "Yesterday";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
};
const listTime = (v) => {
  if (!v) return "";
  const d = new Date(v);
  return d.toDateString() === new Date().toDateString() ? time(v) : d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
};
const hoursLeft = (iso) => Math.max(0, Math.round((new Date(iso) - Date.now()) / 36e5));

/** Media needs the admin token, so it is fetched as a blob instead of a plain <img src>. */
function MediaView({ message }) {
  const [url, setUrl] = useState(null);
  const [failed, setFailed] = useState(false);
  const isDoc = message.type === "document";

  useEffect(() => {
    if (isDoc) return undefined;
    let revoke;
    let alive = true;
    fetch(`${baseUrl}/api/admin/whatsapp/messages/${message.id}/media`, {
      headers: { Authorization: `Bearer ${getFromLocalstorage("token")}` },
    })
      .then((r) => (r.ok ? r.blob() : Promise.reject()))
      .then((b) => { if (alive) { revoke = URL.createObjectURL(b); setUrl(revoke); } })
      .catch(() => alive && setFailed(true));
    return () => { alive = false; if (revoke) URL.revokeObjectURL(revoke); };
  }, [message.id, isDoc]);

  const download = async () => {
    try {
      const r = await fetch(`${baseUrl}/api/admin/whatsapp/messages/${message.id}/media`, { headers: { Authorization: `Bearer ${getFromLocalstorage("token")}` } });
      if (!r.ok) throw new Error();
      const href = URL.createObjectURL(await r.blob());
      const a = Object.assign(document.createElement("a"), { href, download: message.media_filename || "file" });
      a.click();
      setTimeout(() => URL.revokeObjectURL(href), 2000);
    } catch {
      toast.error("File is no longer available from WhatsApp.");
    }
  };

  if (isDoc) {
    return (
      <button type="button" onClick={download} className="mb-1 flex w-full items-center gap-2 rounded-lg bg-black/5 px-3 py-2 text-left text-xs font-semibold hover:bg-black/10">
        <FileText className="h-5 w-5 shrink-0 text-rose-600" />
        <span className="min-w-0 flex-1 truncate">{message.media_filename || "Document"}</span>
        <Download className="h-4 w-4 shrink-0" />
      </button>
    );
  }
  if (failed) return <p className="mb-1 text-xs italic text-gray-500">[{message.type} not available]</p>;
  if (!url) return <div className="mb-1 flex h-24 w-40 items-center justify-center rounded-lg bg-black/5"><Loader2 className="h-4 w-4 animate-spin text-gray-400" /></div>;
  if (message.type === "audio") return <audio controls src={url} className="mb-1 h-10 w-60 max-w-full" />;
  if (message.type === "video") return <video controls src={url} className="mb-1 max-h-72 rounded-lg" />;
  return (
    <a href={url} target="_blank" rel="noreferrer">
      <img src={url} alt={message.body || "photo"} className={`mb-1 rounded-lg object-cover ${message.type === "sticker" ? "h-28 w-28" : "max-h-72 max-w-full"}`} />
    </a>
  );
}
MediaView.propTypes = { message: PropTypes.object.isRequired };

function Ticks({ status }) {
  if (status === "sending") return <Clock className="h-3 w-3" />;
  if (status === "failed") return <AlertTriangle className="h-3 w-3 text-rose-600" />;
  if (status === "read") return <CheckCheck className="h-3.5 w-3.5 text-sky-500" />;
  if (status === "delivered") return <CheckCheck className="h-3.5 w-3.5" />;
  return <Check className="h-3.5 w-3.5" />;
}
Ticks.propTypes = { status: PropTypes.string };

function Bubble({ m }) {
  const out = m.direction === "out";
  const by = m.source === "phone_app" ? "📱 Phone app" : m.source === "history" ? "Old chat" : out ? m.sender?.name : null;
  return (
    <div className={`flex ${out ? "justify-end" : "justify-start"}`}>
      <div className={`max-w-[85%] rounded-2xl px-3 py-2 text-[13.5px] shadow-sm sm:max-w-[70%] ${out ? "rounded-br-sm bg-[#d9fdd3] text-gray-900" : "rounded-bl-sm bg-white text-gray-900"}`}>
        {m.has_media && <MediaView message={m} />}
        {m.body && <p className="whitespace-pre-wrap break-words">{m.body}</p>}
        <div className="mt-0.5 flex items-center justify-end gap-1 text-[10.5px] text-gray-500">
          {by && <span className="mr-1 font-semibold">{by}</span>}
          <span>{time(m.sent_at || m.created_at)}</span>
          {out && <Ticks status={m.status} />}
        </div>
        {m.status === "failed" && m.error && <p className="mt-1 text-[11px] font-semibold text-rose-700">Not sent: {m.error}</p>}
      </div>
    </div>
  );
}
Bubble.propTypes = { m: PropTypes.object.isRequired };

function Composer({ conv, disabled }) {
  const [body, setBody] = useState("");
  const [file, setFile] = useState(null);
  const fileRef = useRef(null);
  const [send, { isLoading }] = useSendWaMessageMutation();
  const [recordTemplateUse] = useRecordWaTemplateUseMutation();
  const [tplOpen, setTplOpen] = useState(false);
  const [tplId, setTplId] = useState(null); // template the current text came from

  const templateModal = (
    <WaTemplateSendModal
      open={tplOpen}
      onClose={() => setTplOpen(false)}
      targetType="wa_conversation"
      targetId={conv.id}
      phone={conv.phone}
      name={conv.user?.name || conv.profile_name}
      // Window open: the text goes into the message box. Closed: open it in the WhatsApp app instead.
      onUseText={conv.window_open ? (text, id) => { setBody(text); setTplId(id); } : undefined}
    />
  );

  const submit = async () => {
    if (!body.trim() && !file) return;
    try {
      await send({ id: conv.id, body: body.trim(), file }).unwrap();
      if (tplId) {
        recordTemplateUse({ template_id: tplId, target_type: "wa_conversation", target_id: conv.id, phone: conv.phone, channel: "crm", body: body.trim() });
      }
      setBody("");
      setTplId(null);
      setFile(null);
      if (fileRef.current) fileRef.current.value = "";
    } catch (err) {
      toast.error(err?.data?.message || "Message not sent.");
    }
  };

  if (!conv.window_open) {
    return (
      <div className="flex items-start gap-2 border-t border-gray-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
        <Lock className="mt-0.5 h-4 w-4 shrink-0" />
        <div>
          <p>
            WhatsApp allows a free reply only within <b>24 hours</b> of their last message. Reply from the phone app, or wait for them to write.
          </p>
          <button type="button" onClick={() => setTplOpen(true)} className="mt-2 inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-white px-2.5 py-1 font-semibold text-amber-900 hover:bg-amber-100">
            <FileText className="h-3.5 w-3.5" /> টেমপ্লেট দিয়ে WhatsApp অ্যাপে পাঠান
          </button>
        </div>
        {templateModal}
      </div>
    );
  }

  return (
    <div className="border-t border-gray-200 bg-[#f0f2f5] px-3 py-2">
      {file && (
        <div className="mb-2 flex items-center gap-2 rounded-lg bg-white px-3 py-1.5 text-xs">
          <Paperclip className="h-3.5 w-3.5" /><span className="min-w-0 flex-1 truncate">{file.name}</span>
          <button type="button" onClick={() => { setFile(null); if (fileRef.current) fileRef.current.value = ""; }} aria-label="Remove file"><X className="h-3.5 w-3.5" /></button>
        </div>
      )}
      <div className="flex items-end gap-2">
        <input ref={fileRef} type="file" className="hidden" accept="image/jpeg,image/png,.pdf,.doc,.docx,.xls,.xlsx,.csv,.txt,.ppt,.pptx,.zip"
          onChange={(e) => setFile(e.target.files?.[0] || null)} />
        <button type="button" onClick={() => fileRef.current?.click()} disabled={disabled || isLoading} className="rounded-full p-2 text-gray-600 hover:bg-gray-200" aria-label="Attach photo or file">
          <Paperclip className="h-5 w-5" />
        </button>
        <button type="button" onClick={() => setTplOpen(true)} disabled={disabled || isLoading} className="rounded-full p-2 text-gray-600 hover:bg-gray-200" aria-label="Message templates" title="মেসেজ টেমপ্লেট">
          <FileText className="h-5 w-5" />
        </button>
        <textarea
          value={body}
          onChange={(e) => { setBody(e.target.value); if (!e.target.value) setTplId(null); }}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(); } }}
          rows={1}
          maxLength={4096}
          disabled={disabled}
          placeholder={disabled ? "WhatsApp is not connected yet" : file ? "Add a caption (optional)" : "Type a message — Enter to send, Shift+Enter for a new line"}
          className="max-h-32 min-h-[40px] flex-1 resize-y rounded-xl border-0 bg-white px-3 py-2.5 text-sm focus:ring-2 focus:ring-emerald-200"
        />
        <button type="button" onClick={submit} disabled={disabled || isLoading || (!body.trim() && !file)}
          className="rounded-full bg-emerald-600 p-2.5 text-white hover:bg-emerald-700 disabled:opacity-40" aria-label="Send">
          {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
        </button>
      </div>
      <p className="mt-1 text-[10.5px] text-gray-500">
        Reply window: about {hoursLeft(conv.window_closes_at)}h left ·{" "}
        <Link to="/admin-panel/whatsapp/templates" className="font-semibold text-emerald-700 hover:underline">টেমপ্লেট সাজান</Link>
      </p>
      {templateModal}
    </div>
  );
}
Composer.propTypes = { conv: PropTypes.object.isRequired, disabled: PropTypes.bool };

/** Link this chat to a ResellerBrain account by hand (search by name, phone, email or ID), or unlink it. */
function LinkAccount({ conv, linked }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  useEffect(() => { const t = setTimeout(() => setQ(search.trim()), 300); return () => clearTimeout(t); }, [search]);
  const { data, isFetching } = useSearchWaUsersQuery(q, { skip: !open || q.length < 2 });
  const results = data?.data || [];
  const [link, { isLoading }] = useLinkWaUserMutation();

  const run = async (body, done) => {
    try {
      await link({ id: conv.id, ...body }).unwrap();
      toast.success(done);
      setOpen(false);
      setSearch("");
    } catch (err) {
      toast.error(err?.data?.message || "Could not save.");
    }
  };

  return (
    <div className="text-xs">
      {!open ? (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <button type="button" onClick={() => setOpen(true)} className="font-semibold text-emerald-700 hover:underline">
            {linked ? "Change linked account" : "Link to an account"}
          </button>
          {linked && (
            <button type="button" disabled={isLoading} onClick={() => window.confirm("Unlink this chat from the account?") && run({ user_id: null }, "Chat unlinked")}
              className="font-semibold text-gray-500 hover:text-red-600 hover:underline">Unlink</button>
          )}
          {conv.user_link_locked && (
            <button type="button" disabled={isLoading} onClick={() => run({ user_id: null, auto: true }, "Back to automatic match")}
              className="font-semibold text-gray-500 hover:underline">Use automatic match</button>
          )}
          {conv.user_link_locked && <span className="w-full text-[10.5px] text-gray-400">Set by hand{conv.user_linked_at ? ` · ${new Date(conv.user_linked_at).toLocaleDateString("en-GB")}` : ""}</span>}
        </div>
      ) : (
        <div className="space-y-2 rounded-xl border border-emerald-200 bg-emerald-50/40 p-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase text-gray-600">Link to account</span>
            <button type="button" onClick={() => setOpen(false)} aria-label="Cancel linking"><X className="h-3.5 w-3.5 text-gray-400" /></button>
          </div>
          <div className="relative">
            <Search className="absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
            <input autoFocus value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search accounts"
              placeholder="Name, phone, email or ID" className="w-full rounded-lg border border-gray-300 py-1.5 pl-7 pr-2 text-xs" />
          </div>
          {q.length >= 2 && (
            <ul className="max-h-56 overflow-y-auto rounded-lg border border-gray-200 bg-white">
              {isFetching && !results.length ? (
                <li className="flex justify-center py-3"><Loader2 className="h-4 w-4 animate-spin text-gray-400" /></li>
              ) : !results.length ? (
                <li className="px-3 py-3 text-center text-gray-500">No account found</li>
              ) : results.map((u) => (
                <li key={u.id}>
                  <button type="button" disabled={isLoading || u.id === conv.user_id}
                    onClick={() => run({ user_id: u.id }, `Linked to ${u.name}`)}
                    className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left hover:bg-emerald-50 disabled:opacity-50">
                    <span className="min-w-0">
                      <span className="block truncate font-semibold text-gray-900">{u.name} <span className="font-normal text-gray-400">#{u.id}</span></span>
                      <span className="block truncate text-[11px] text-gray-500">{u.phone || u.email || "—"}</span>
                    </span>
                    <span className="shrink-0 rounded bg-gray-100 px-1.5 py-0.5 text-[10px] font-bold text-gray-600">{u.user_type}{u.banned ? " · inactive" : ""}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
LinkAccount.propTypes = { conv: PropTypes.object.isRequired, linked: PropTypes.bool };

function ContactPanel({ data, onClose }) {
  const conv = data.conversation;
  const contact = data.contact;
  const [note, setNote] = useState("");
  const [update, { isLoading: saving }] = useUpdateWaConversationMutation();
  const [addNote, { isLoading: noting }] = useAddWaNoteMutation();

  const change = async (patch, done) => {
    try {
      await update({ id: conv.id, ...patch }).unwrap();
      if (done) toast.success(done);
    } catch (err) {
      toast.error(err?.data?.message || "Could not save.");
    }
  };
  const saveNote = async () => {
    if (note.trim().length < 2) return;
    try {
      await addNote({ id: conv.id, body: note.trim() }).unwrap();
      setNote("");
    } catch (err) {
      toast.error(err?.data?.message || "Note not saved.");
    }
  };

  return (
    <aside className="flex h-full flex-col overflow-y-auto border-l border-gray-200 bg-white">
      <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
        <p className="text-sm font-bold text-gray-900">Contact</p>
        {onClose && <button type="button" onClick={onClose} aria-label="Close contact panel"><X className="h-4 w-4" /></button>}
      </div>
      <div className="space-y-4 p-4 text-sm">
        <div>
          <p className="text-base font-bold text-gray-900">{nameOf(conv)}</p>
          <p className="text-xs text-gray-500">{fmtPhone(conv.phone)}{conv.profile_name && conv.user?.name && conv.profile_name !== conv.user.name ? ` · WhatsApp: ${conv.profile_name}` : ""}</p>
          <a href={`https://wa.me/${conv.phone}`} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline">
            Open in WhatsApp <ExternalLink className="h-3 w-3" />
          </a>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <label className="text-[11px] font-semibold uppercase text-gray-500">Type
            <select value={conv.contact_type} disabled={saving} onChange={(e) => change({ contact_type: e.target.value })}
              className="mt-1 w-full rounded-lg border border-gray-300 px-2 py-1.5 text-xs font-medium normal-case text-gray-800">
              {Object.entries(TYPE_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </label>
          <div className="text-[11px] font-semibold uppercase text-gray-500">Status
            <button type="button" disabled={saving}
              onClick={() => change({ status: conv.status === "open" ? "closed" : "open" }, conv.status === "open" ? "Chat closed" : "Chat reopened")}
              className={`mt-1 w-full rounded-lg px-2 py-1.5 text-xs font-bold normal-case ${conv.status === "open" ? "bg-emerald-600 text-white hover:bg-emerald-700" : "border border-gray-300 text-gray-700 hover:bg-gray-50"}`}>
              {conv.status === "open" ? "Mark done (close)" : "Reopen"}
            </button>
          </div>
        </div>

        {contact ? (
          <div className="rounded-xl border border-gray-100 bg-gray-50 p-3 text-xs text-gray-700">
            <p className="mb-1 text-[11px] font-bold uppercase text-gray-500">In ResellerBrain</p>
            <p className="font-semibold text-gray-900">{contact.name}{contact.business_name ? ` · ${contact.business_name}` : ""}</p>
            <p>{contact.user_type} · ID {contact.user_id}{contact.banned ? " · inactive" : ""}</p>
            {contact.email && <p className="truncate">{contact.email}</p>}
            {contact.joined_at && <p>Joined {new Date(contact.joined_at).toLocaleDateString("en-GB")}</p>}
            {contact.user_type === "dropshipper" && (
              <p className="mt-1">
                Orders: <b>{contact.orders.total}</b> · delivered <b>{contact.orders.delivered}</b> · returned <b>{contact.orders.returned}</b>
                {contact.orders.last_at && <span className="block text-gray-500">Last order {new Date(contact.orders.last_at).toLocaleDateString("en-GB")}</span>}
              </p>
            )}
            <div className="mt-2 border-t border-gray-200 pt-2"><LinkAccount conv={conv} linked /></div>
          </div>
        ) : (
          <div className="space-y-2 rounded-xl border border-dashed border-gray-200 p-3 text-xs text-gray-500">
            <p>{conv.user_link_locked ? "Unlinked by hand — new messages won't match an account automatically." : "This number doesn't match any ResellerBrain account."}</p>
            <LinkAccount conv={conv} linked={false} />
          </div>
        )}

        <div>
          <p className="mb-1 flex items-center gap-1 text-[11px] font-bold uppercase text-gray-500"><StickyNote className="h-3 w-3" /> Team notes (not sent)</p>
          <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} maxLength={3000} placeholder="e.g. Asked about payout, told Thursday"
            className="w-full rounded-lg border border-gray-300 px-2.5 py-2 text-xs" />
          <button type="button" onClick={saveNote} disabled={noting || note.trim().length < 2}
            className="mt-1 rounded-lg bg-gray-900 px-3 py-1.5 text-xs font-bold text-white disabled:opacity-40">Save note</button>
          <ul className="mt-2 space-y-2">
            {(data.notes || []).map((n) => (
              <li key={n.id} className="rounded-lg bg-amber-50 px-2.5 py-2 text-xs text-gray-800">
                <p className="whitespace-pre-wrap">{n.body}</p>
                <p className="mt-0.5 text-[10.5px] text-gray-500">{n.user?.name || "Admin"} · {new Date(n.created_at).toLocaleString("en-GB")}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </aside>
  );
}
ContactPanel.propTypes = { data: PropTypes.object.isRequired, onClose: PropTypes.func };

function ChatView({ id, configured, onBack }) {
  const { data, isLoading, isError } = useGetWaConversationQuery({ id }, { pollingInterval: 8000 });
  const [loadOlder, { isFetching: loadingOlder }] = useLazyGetWaConversationQuery();
  const [older, setOlder] = useState([]);
  const [olderMore, setOlderMore] = useState(null);
  const [showContact, setShowContact] = useState(false);
  const scrollRef = useRef(null);
  const lastIdRef = useRef(null);
  const payload = data?.data;

  useEffect(() => { setOlder([]); setOlderMore(null); lastIdRef.current = null; }, [id]);

  const messages = useMemo(() => [...older, ...(payload?.messages || [])], [older, payload?.messages]);
  const hasMore = olderMore ?? payload?.has_more;

  // Keep the view at the bottom when a new message arrives.
  useEffect(() => {
    const last = payload?.messages?.[payload.messages.length - 1]?.id;
    if (last && last !== lastIdRef.current) {
      lastIdRef.current = last;
      const toBottom = () => { if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight; };
      requestAnimationFrame(toBottom);
      // Photos load a moment later and push the last message down: follow them.
      const t1 = setTimeout(toBottom, 500);
      const t2 = setTimeout(toBottom, 1500);
      return () => { clearTimeout(t1); clearTimeout(t2); };
    }
    return undefined;
  }, [payload?.messages]);

  const fetchOlder = async () => {
    const first = messages[0]?.id;
    if (!first) return;
    const el = scrollRef.current;
    const before = el ? el.scrollHeight : 0;
    try {
      const res = await loadOlder({ id, before_id: first }).unwrap();
      setOlder((prev) => [...(res?.data?.messages || []), ...prev]);
      setOlderMore(Boolean(res?.data?.has_more));
      requestAnimationFrame(() => { if (el) el.scrollTop = el.scrollHeight - before; });
    } catch {
      toast.error("Could not load older messages.");
    }
  };

  if (isLoading) return <div className="flex h-full items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-gray-400" /></div>;
  if (isError || !payload) return <div className="flex h-full items-center justify-center text-sm text-gray-500">Conversation not found.</div>;
  const conv = payload.conversation;

  let lastDay = "";
  return (
    <div className="flex h-full min-w-0">
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-3 border-b border-gray-200 bg-[#f0f2f5] px-3 py-2.5">
          <button type="button" onClick={onBack} className="rounded-full p-1.5 hover:bg-gray-200 lg:hidden" aria-label="Back to chats"><ArrowLeft className="h-5 w-5" /></button>
          <button type="button" onClick={() => setShowContact((v) => !v)} className="min-w-0 flex-1 text-left">
            <p className="flex items-center gap-2 truncate text-sm font-bold text-gray-900">
              {nameOf(conv)}
              <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${TYPE_TAG[conv.contact_type] || TYPE_TAG.unknown}`}>{TYPE_LABEL[conv.contact_type] || "Unknown"}</span>
              {conv.status === "closed" && <span className="rounded bg-gray-200 px-1.5 py-0.5 text-[10px] font-bold text-gray-600">Closed</span>}
            </p>
            <p className="truncate text-xs text-gray-500">{fmtPhone(conv.phone)} · tap for contact & notes</p>
          </button>
        </header>

        <div ref={scrollRef} className="flex-1 space-y-1.5 overflow-y-auto bg-[#efeae2] px-3 py-3 sm:px-6">
          {hasMore && (
            <div className="pb-2 text-center">
              <button type="button" onClick={fetchOlder} disabled={loadingOlder} className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-gray-700 shadow-sm">
                {loadingOlder ? "Loading…" : "Load older messages"}
              </button>
            </div>
          )}
          {messages.length === 0 && <p className="py-10 text-center text-xs text-gray-500">No messages yet.</p>}
          {messages.map((m) => {
            const day = dayLabel(m.sent_at || m.created_at);
            const sep = day !== lastDay;
            lastDay = day;
            return (
              <div key={m.id}>
                {sep && <p className="my-2 text-center"><span className="rounded-md bg-white/90 px-2 py-0.5 text-[11px] font-semibold text-gray-600 shadow-sm">{day}</span></p>}
                <Bubble m={m} />
              </div>
            );
          })}
        </div>

        <Composer conv={conv} disabled={!configured} />
      </div>

      <div className={`${showContact ? "fixed inset-0 z-40 bg-black/30 xl:static xl:z-auto xl:bg-transparent" : "hidden"} xl:block xl:w-80 xl:shrink-0`}>
        <div className="ml-auto h-full w-80 max-w-full">
          <ContactPanel data={payload} onClose={showContact ? () => setShowContact(false) : undefined} />
        </div>
      </div>
    </div>
  );
}
ChatView.propTypes = { id: PropTypes.number.isRequired, configured: PropTypes.bool, onBack: PropTypes.func.isRequired };

function SetupBanner() {
  const { data } = useGetWaStatusQuery();
  const s = data?.data;
  if (!s || s.configured) return null;
  const item = (ok, label) => <li className={ok ? "text-emerald-700" : "text-amber-900"}>{ok ? "✓" : "○"} {label}</li>;
  return (
    <div className="border-b border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
      <p className="font-bold">WhatsApp is not connected yet — chats will appear once the server settings are added.</p>
      <ul className="mt-1 grid gap-x-4 sm:grid-cols-2">
        {item(s.enabled, "WHATSAPP_ENABLED=true")}
        {item(s.has_token, "WHATSAPP_ACCESS_TOKEN (permanent system-user token)")}
        {item(s.has_phone_number_id, "WHATSAPP_PHONE_NUMBER_ID")}
        {item(s.has_verify_token, "WHATSAPP_WEBHOOK_VERIFY_TOKEN")}
        {item(s.has_app_secret, "WHATSAPP_APP_SECRET (recommended)")}
      </ul>
      <p className="mt-1">Webhook URL for Meta: <code className="rounded bg-white px-1">{s.webhook_url}</code> — subscribe to <b>messages</b>, <b>smb_message_echoes</b>, <b>history</b>, <b>smb_app_state_sync</b>.</p>
    </div>
  );
}

export default function AdminWhatsAppCrm() {
  const [params, setParams] = useSearchParams();
  const openId = Number(params.get("chat")) || null;
  const [status, setStatus] = useState("open");
  const [type, setType] = useState("");
  const [unread, setUnread] = useState(false);
  const [q, setQ] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => { const t = setTimeout(() => setSearch(q.trim()), 350); return () => clearTimeout(t); }, [q]);

  const { data, isLoading } = useGetWaConversationsQuery(
    { status, type: type || undefined, q: search || undefined, unread: unread ? 1 : undefined, per_page: 50 },
    { pollingInterval: 15000 },
  );
  const rows = data?.data?.conversations?.data || [];
  const counts = data?.data?.counts || {};
  const configured = Boolean(data?.data?.configured);
  const open = (id) => setParams(id ? { chat: String(id) } : {});

  return (
    <div className="flex h-[calc(100vh-4rem)] min-h-[520px] flex-col overflow-hidden rounded-xl border border-gray-200 bg-white">
      <SetupBanner />
      <div className="flex min-h-0 flex-1">
        <section className={`${openId ? "hidden lg:flex" : "flex"} w-full flex-col border-r border-gray-200 lg:w-[360px] lg:shrink-0`}>
          <div className="space-y-2 border-b border-gray-100 p-3">
            <div className="flex items-center justify-between">
              <h1 className="flex items-center gap-2 text-base font-bold text-gray-900"><MessageCircle className="h-5 w-5 text-emerald-600" /> WhatsApp CRM</h1>
              <span className="inline-flex items-center gap-1 text-[11px] text-gray-500"><Smartphone className="h-3 w-3" /> synced with phone app</span>
            </div>
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, phone or email"
                className="w-full rounded-lg bg-gray-100 py-2 pl-8 pr-3 text-sm focus:bg-white focus:ring-2 focus:ring-emerald-200" />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[["open", `Open · ${counts.open ?? 0}`], ["closed", `Closed · ${counts.closed ?? 0}`], ["all", "All"]].map(([v, l]) => (
                <button key={v} type="button" onClick={() => setStatus(v)}
                  className={`rounded-full px-3 py-1 text-xs font-bold ${status === v ? "bg-emerald-600 text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"}`}>{l}</button>
              ))}
              <button type="button" onClick={() => setUnread((v) => !v)}
                className={`rounded-full px-3 py-1 text-xs font-bold ${unread ? "bg-rose-600 text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"}`}>Unread · {counts.unread ?? 0}</button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {TYPES.map(([v, l]) => (
                <button key={v || "all"} type="button" onClick={() => setType(v)}
                  className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${type === v ? "bg-gray-900 text-white" : "border border-gray-200 text-gray-600 hover:bg-gray-50"}`}>
                  {l}{v && counts.by_type?.[v] ? ` ${counts.by_type[v]}` : ""}
                </button>
              ))}
            </div>
          </div>

          <ul className="min-h-0 flex-1 overflow-y-auto">
            {isLoading && <li className="py-10 text-center"><Loader2 className="mx-auto h-5 w-5 animate-spin text-gray-400" /></li>}
            {!isLoading && rows.length === 0 && <li className="px-4 py-10 text-center text-xs text-gray-500">No chats here yet.</li>}
            {rows.map((c) => (
              <li key={c.id}>
                <button type="button" onClick={() => open(c.id)}
                  className={`flex w-full items-start gap-3 border-b border-gray-50 px-3 py-2.5 text-left hover:bg-gray-50 ${openId === c.id ? "bg-emerald-50" : ""}`}>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-800">
                    {(nameOf(c) || "?").replace(/^\+/, "").slice(0, 1).toUpperCase()}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-semibold text-gray-900">{nameOf(c)}</span>
                      <span className={`shrink-0 text-[11px] ${c.unread_count ? "font-bold text-emerald-600" : "text-gray-400"}`}>{listTime(c.last_message_at)}</span>
                    </span>
                    <span className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs text-gray-500">{c.last_direction === "out" ? "You: " : ""}{c.last_message_preview}</span>
                      {c.unread_count > 0 && <span className="shrink-0 rounded-full bg-emerald-500 px-1.5 text-[11px] font-bold text-white">{c.unread_count}</span>}
                    </span>
                    <span className={`mt-0.5 inline-block rounded px-1.5 text-[10px] font-bold ${TYPE_TAG[c.contact_type] || TYPE_TAG.unknown}`}>{TYPE_LABEL[c.contact_type] || "Unknown"}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className={`${openId ? "flex" : "hidden lg:flex"} min-w-0 flex-1 flex-col`}>
          {openId ? (
            <ChatView key={openId} id={openId} configured={configured} onBack={() => open(null)} />
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center bg-[#f0f2f5] text-center text-sm text-gray-500">
              <MessageCircle className="mb-2 h-10 w-10 text-emerald-500" />
              <p className="font-semibold text-gray-700">Select a chat</p>
              <p className="mt-1 max-w-xs text-xs">Messages from resellers, marketers and suppliers arrive here. Replies typed on the phone show too.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
