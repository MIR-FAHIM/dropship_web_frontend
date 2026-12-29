/* eslint-disable react/prop-types */
import React, { useEffect, useMemo, useState } from "react";
import { Copy, FileText, Loader2, MessageCircle, Search, Send, X } from "lucide-react";
import { toast } from "sonner";
import {
  useGetWaTemplateSendsQuery,
  useGetWaTemplatesQuery,
  useRecordWaTemplateUseMutation,
  useRenderWaTemplateMutation,
} from "../../redux/features/waTemplates";
import { needsPassword, withoutPassword } from "./loginHelpMessages";

export const AUDIENCE_LABELS = {
  general: "সবার জন্য",
  lead: "লিড",
  ecommerce_lead: "ইকমার্স লিড",
  dropshipper: "ড্রপশিপার",
  supplier: "সাপ্লায়ার",
  marketer: "মার্কেটার",
  nursing: "Nursing (Take Care)",
};

/** 01XXXXXXXXX / 8801XXXXXXXXX / +880 1XXX -> https://wa.me/8801XXXXXXXXX?text=... */
export const buildWaLink = (phone, text) => {
  let n = String(phone || "").replace(/\D/g, "");
  if (!n) return null;
  if (n.startsWith("0")) n = `88${n}`;
  else if (n.length === 10 && n.startsWith("1")) n = `880${n}`;
  return `https://wa.me/${n}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
};

const fmt = (v) =>
  v ? new Date(v).toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dhaka" }) : "";

/**
 * Pick a WhatsApp template for one person, see it filled with their details, edit, then open
 * WhatsApp (wa.me) or copy it. Every use is saved (lead contact log, ecommerce lead → contacted).
 *
 *   <WaTemplateSendModal open targetType="lead" targetId={lead.id} phone={lead.phone} name={lead.name}
 *     audiences={["lead", lead.role]} onClose={...} />
 *
 * targetType: lead | ecommerce_lead | user | wa_conversation | phone
 * readyMessages: optional [{title, subtitle, body, password}], offered in place of the saved templates;
 *   startWith is the one that is open first. Keep the array the same between renders (useMemo).
 * onUseText(text, templateId): optional, shows "Put in message box" (WhatsApp CRM) instead of opening wa.me.
 */
const WaTemplateSendModal = ({ open, onClose, targetType, targetId, phone, name, audiences, readyMessages, startWith = 0, onUseText, onSent }) => {
  const [render, { isLoading: rendering }] = useRenderWaTemplateMutation();
  const [recordUse] = useRecordWaTemplateUseMutation();

  const [context, setContext] = useState(null); // { phone, name, audiences }
  const [selectedId, setSelectedId] = useState(null);
  const [text, setText] = useState("");
  const [missing, setMissing] = useState([]);
  const [search, setSearch] = useState("");
  const [readyIndex, setReadyIndex] = useState(0);
  const ready = readyMessages?.[readyIndex];

  const audienceList = useMemo(
    () => Array.from(new Set([...(audiences || []), ...(context?.audiences || [])].filter(Boolean))),
    [audiences, context]
  );

  const { data: templatesData, isFetching: loadingTemplates } = useGetWaTemplatesQuery(
    { audience: audienceList.join(",") || undefined, active: 1 },
    { skip: !open || Boolean(readyMessages) }
  );
  const templates = (templatesData?.data || []).filter(
    (t) => !search.trim() || `${t.name} ${t.body}`.toLowerCase().includes(search.trim().toLowerCase())
  );

  const { data: sendsData } = useGetWaTemplateSendsQuery(
    { target_type: targetType, target_id: targetId, limit: 3 },
    { skip: !open || !targetId }
  );
  const recent = sendsData?.data || [];

  // Who is this? (phone, name and which audiences fit them)
  useEffect(() => {
    if (!open) return;
    setSelectedId(null);
    setText("");
    setMissing([]);
    setSearch("");
    if (readyMessages) {
      setContext(null);
      setReadyIndex(startWith);
      setText(readyMessages[startWith]?.body || "");
      return;
    }
    render({ target_type: targetType, target_id: targetId || undefined, phone: phone || undefined })
      .unwrap()
      .then((res) => setContext(res?.data || null))
      .catch(() => setContext(null));
  }, [open, targetType, targetId, phone, readyMessages, startWith, render]);

  const pickReady = (index) => {
    setReadyIndex(index);
    setText(readyMessages[index].body);
  };

  const pick = async (template) => {
    setSelectedId(template?.id ?? null);
    if (!template) {
      setText("");
      setMissing([]);
      return;
    }
    try {
      const res = await render({
        template_id: template.id,
        target_type: targetType,
        target_id: targetId || undefined,
        phone: phone || undefined,
      }).unwrap();
      setText(res?.data?.text || "");
      setMissing(res?.data?.missing || []);
    } catch (err) {
      toast.error(err?.data?.message || "টেমপ্লেট লোড করা যায়নি");
    }
  };

  const toPhone = context?.phone || phone;
  const toName = context?.name || name;

  const save = (channel) =>
    recordUse({
      template_id: selectedId || undefined,
      target_type: targetType,
      target_id: targetId || undefined,
      phone: toPhone || undefined,
      channel,
      body: ready ? withoutPassword(text, ready.password) : text,
    })
      .unwrap()
      .then((res) => onSent?.(res?.data?.send, channel))
      .catch(() => {});

  // Stops a "new password" message that has no password in it.
  const notReady = () => {
    if (!ready || !needsPassword(text)) return false;
    toast.error("মেসেজে আগে নতুন পাসওয়ার্ডটি লিখুন");
    return true;
  };

  const openWhatsApp = () => {
    if (notReady()) return;
    const link = buildWaLink(toPhone, text.trim());
    if (!link) return toast.error("এই ব্যক্তির কোনো ফোন নম্বর নেই");
    window.open(link, "_blank", "noopener"); // in the click itself, so the browser does not block it
    if (text.trim()) save("wa_link");
    else if (targetType === "lead") save("wa_link"); // an empty chat still counts as contacting the lead
    onClose();
  };

  const copy = async () => {
    if (!text.trim() || notReady()) return;
    try {
      await navigator.clipboard.writeText(text);
      toast.success("মেসেজ কপি হয়েছে");
      save("copy");
    } catch {
      toast.error("কপি করা যায়নি");
    }
  };

  const useInComposer = () => {
    if (!text.trim()) return;
    onUseText?.(text, selectedId);
    onClose();
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-3">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative flex max-h-[92vh] w-full max-w-3xl flex-col rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b px-5 py-3">
          <div className="min-w-0">
            <h2 className="flex items-center gap-2 text-base font-bold text-gray-800">
              <MessageCircle className="h-5 w-5 text-emerald-600" /> WhatsApp মেসেজ
            </h2>
            <p className="truncate text-xs text-gray-500">
              {toName || "—"} {toPhone ? `· ${toPhone}` : "· ফোন নম্বর নেই"}
            </p>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-2 text-gray-400 hover:bg-gray-100" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid min-h-0 flex-1 grid-cols-1 gap-0 overflow-hidden md:grid-cols-[260px_1fr]">
          {/* Templates */}
          <div className="flex min-h-0 flex-col border-b md:border-b-0 md:border-r">
            {readyMessages ? (
              <div className="grid grid-cols-2 gap-2 p-3 md:grid-cols-1">
                {readyMessages.map((r, i) => (
                  <button
                    key={r.title}
                    type="button"
                    onClick={() => pickReady(i)}
                    aria-pressed={readyIndex === i}
                    className={`rounded-lg border px-3 py-2.5 text-left ${readyIndex === i ? "border-emerald-500 bg-emerald-50" : "border-gray-200 hover:bg-gray-50"}`}
                  >
                    <span className="block text-sm font-semibold text-gray-800">{r.title}</span>
                    <span className="mt-0.5 block text-xs text-gray-500">{r.subtitle}</span>
                  </button>
                ))}
              </div>
            ) : (
              <>
                <div className="p-3">
                  <div className="flex items-center gap-2 rounded-lg border px-2">
                    <Search className="h-4 w-4 text-gray-400" />
                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="টেমপ্লেট খুঁজুন"
                      className="w-full border-0 py-1.5 text-sm focus:ring-0"
                    />
                  </div>
                </div>
                <div className="max-h-48 min-h-0 flex-1 space-y-1 overflow-y-auto px-3 pb-3 md:max-h-none">
                  <button
                    type="button"
                    onClick={() => pick(null)}
                    className={`w-full rounded-lg border px-3 py-2 text-left text-xs ${selectedId === null ? "border-emerald-500 bg-emerald-50" : "border-gray-200 hover:bg-gray-50"}`}
                  >
                    <span className="font-semibold text-gray-700">✏️ নিজে লিখুন (টেমপ্লেট ছাড়া)</span>
                  </button>
                  {loadingTemplates && <p className="px-1 py-2 text-xs text-gray-400">লোড হচ্ছে...</p>}
                  {!loadingTemplates && templates.length === 0 && (
                    <p className="px-1 py-2 text-xs text-gray-400">এই ধরনের কোনো টেমপ্লেট নেই। WhatsApp → টেমপ্লেট পেজ থেকে যোগ করুন।</p>
                  )}
                  {templates.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => pick(t)}
                      className={`w-full rounded-lg border px-3 py-2 text-left ${selectedId === t.id ? "border-emerald-500 bg-emerald-50" : "border-gray-200 hover:bg-gray-50"}`}
                    >
                      <span className="flex items-center gap-1.5 text-xs font-semibold text-gray-800">
                        <FileText className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                        <span className="truncate">{t.name}</span>
                      </span>
                      <span className="mt-0.5 block text-[10.5px] text-gray-500">{AUDIENCE_LABELS[t.audience] || t.audience}</span>
                      <span className="mt-1 line-clamp-2 block text-[11px] text-gray-500">{t.body}</span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Message */}
          <div className="flex min-h-0 flex-col p-4">
            <div className="relative flex-1">
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={12}
                maxLength={4096}
                placeholder="মেসেজ লিখুন অথবা বাম পাশ থেকে একটি টেমপ্লেট বাছুন"
                className="h-full min-h-[220px] w-full resize-y rounded-xl border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200"
              />
              {rendering && <Loader2 className="absolute right-3 top-3 h-4 w-4 animate-spin text-gray-400" />}
            </div>
            {missing.length > 0 && (
              <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-[11px] text-amber-800">
                এই তথ্যগুলো পাওয়া যায়নি, তাই ফাঁকা রাখা হয়েছে: {missing.map((k) => `{${k}}`).join(", ")} — পাঠানোর আগে দেখে নিন।
              </p>
            )}
            {recent.length > 0 && (
              <div className="mt-2 text-[11px] text-gray-500">
                <span className="font-semibold">আগে পাঠানো:</span>{" "}
                {recent.map((s) => `${s.template?.name || "নিজে লেখা"} (${fmt(s.created_at)}${s.sender?.name ? `, ${s.sender.name}` : ""})`).join(" · ")}
              </div>
            )}

            <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={copy}
                disabled={!text.trim()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-40"
              >
                <Copy className="h-4 w-4" /> কপি
              </button>
              {onUseText ? (
                <button
                  type="button"
                  onClick={useInComposer}
                  disabled={!text.trim()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-40"
                >
                  <Send className="h-4 w-4" /> মেসেজ বক্সে বসান
                </button>
              ) : (
                <button
                  type="button"
                  onClick={openWhatsApp}
                  disabled={!toPhone}
                  className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-40"
                  style={{ backgroundColor: "#25D366" }}
                >
                  <MessageCircle className="h-4 w-4" /> WhatsApp-এ খুলুন
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WaTemplateSendModal;
