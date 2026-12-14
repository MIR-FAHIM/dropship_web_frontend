import { useState } from "react";
import PropTypes from "prop-types";
import { useSelector } from "react-redux";
import { MessageCircle, Send, X } from "lucide-react";
import { trackContactClick } from "../../../utils/trackActivity";

/**
 * Take Care → ready WhatsApp messages to ResellerBrain.
 * Built around why dropshippers stall: not knowing what to sell, no content/ad skills,
 * no orders yet, a small budget, or simply needing a call. The dropshipper picks one,
 * can edit it, and it opens in WhatsApp with their name, ID and page link added.
 */

const RB_WHATSAPP = "8801941606310"; // ResellerBrain support (same number as the floating WhatsApp button)

const TEMPLATES = [
  {
    key: "restart",
    onlyPaused: true,
    label: "🔁 আবার শুরু করতে চাই",
    text: "আসসালামু আলাইকুম ResellerBrain, আমি আমার Take Care আবার শুরু করতে চাই। কোথা থেকে শুরু করব জানাবেন?",
  },
  {
    key: "winning",
    label: "🏆 এই সপ্তাহের উইনিং প্রোডাক্ট",
    text: "আসসালামু আলাইকুম, এই সপ্তাহের উইনিং প্রোডাক্ট কোনটা? আমার পেজে কোনটা চালালে অর্ডার আসার সম্ভাবনা বেশি, জানাবেন।",
  },
  {
    key: "right_product",
    label: "🎯 আমার পেজের জন্য সঠিক প্রোডাক্ট",
    text: "আসসালামু আলাইকুম, আমার পেজ ও কাস্টমারদের জন্য কোন প্রোডাক্ট ঠিক হবে বুঝতে পারছি না। আমার পেজটা দেখে ২-৩টা প্রোডাক্ট সাজেস্ট করবেন?",
  },
  {
    key: "content",
    label: "📢 পোস্ট ও অ্যাড বানাতে সাহায্য",
    text: "আসসালামু আলাইকুম, প্রোডাক্টের পোস্ট/ভিডিও আর অ্যাড কীভাবে বানাব বুঝতে পারছি না। রেডি কনটেন্ট বা অ্যাড সেটআপে সাহায্য দরকার।",
  },
  {
    key: "budget",
    label: "💰 কম বাজেটে শুরু",
    text: "আসসালামু আলাইকুম, আমার অ্যাড বাজেট কম (প্রায় ___ টাকা)। কম বাজেটে কীভাবে প্রথম অর্ডার পাব, একটু গাইড করবেন?",
  },
  {
    key: "no_orders",
    label: "📉 অর্ডার আসছে না",
    text: "আসসালামু আলাইকুম, আমি পোস্ট/অ্যাড দিচ্ছি কিন্তু অর্ডার আসছে না। আমার পেজটা দেখে বলবেন কী ঠিক করতে হবে?",
  },
  {
    key: "call",
    label: "📞 কল করে কথা বলতে চাই",
    text: "আসসালামু আলাইকুম, আমার সাথে একটু ফোনে কথা বলবেন? আমি আজ ___ টার দিকে ফ্রি আছি।",
  },
];

const footer = (user, pages) => {
  const lines = [];
  if (user?.name || user?.id) lines.push(`— ${user?.name || ""}${user?.id ? ` (ID: ${user.id})` : ""}`.trim());
  if (pages?.length) lines.push(`আমার পেজ: ${pages.join(", ")}`);
  return lines.length ? `\n\n${lines.join("\n")}` : "";
};

export default function TakeCareMessageTemplates({ paused, pageLinks }) {
  const user = useSelector((s) => s.auth?.user);
  const [picked, setPicked] = useState(null);
  const [text, setText] = useState("");
  const list = TEMPLATES.filter((t) => !t.onlyPaused || paused);

  const pick = (t) => {
    setPicked(t.key);
    setText(t.text + footer(user, pageLinks));
  };

  const send = () => {
    const msg = text.trim();
    if (!msg) return;
    trackContactClick("whatsapp");
    window.open(`https://wa.me/${RB_WHATSAPP}?text=${encodeURIComponent(msg)}`, "_blank", "noopener,noreferrer");
  };

  return (
    <section className="rounded-2xl border border-emerald-200 bg-white p-4 shadow-sm" aria-labelledby="tc-msg-title">
      <h2 id="tc-msg-title" className="flex items-center gap-2 text-sm font-bold text-gray-900">
        <MessageCircle className="h-4 w-4 text-emerald-600" /> ResellerBrain-কে সরাসরি মেসেজ পাঠান
      </h2>
      <p className="mt-0.5 text-xs text-gray-500">একটা মেসেজ বেছে নিন, দরকার হলে বদলে নিন — WhatsApp-এ খুলে যাবে, শুধু Send চাপবেন।</p>

      <div className="mt-3 flex flex-wrap gap-2">
        {list.map((t) => (
          <button key={t.key} type="button" aria-pressed={picked === t.key} onClick={() => pick(t)}
            className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
              picked === t.key ? "border-emerald-600 bg-emerald-600 text-white" : "border-gray-200 bg-gray-50 text-gray-700 hover:border-emerald-300 hover:bg-emerald-50"
            }`}>
            {t.label}
          </button>
        ))}
      </div>

      {picked && (
        <div className="mt-3 space-y-2">
          <label htmlFor="tc-msg" className="sr-only">মেসেজ</label>
          <textarea id="tc-msg" rows={6} value={text} onChange={(e) => setText(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-transparent focus:outline-none focus:ring-2 focus:ring-emerald-500" />
          {text.includes("___") && <p className="text-[11px] text-amber-700">“___” জায়গাটা পূরণ করে নিন।</p>}
          <div className="flex items-center gap-2">
            <button type="button" onClick={send} disabled={!text.trim()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#25D366] px-4 py-2 text-sm font-bold text-white hover:bg-[#1ebe5a] disabled:opacity-50">
              <Send className="h-4 w-4" /> WhatsApp-এ পাঠান
            </button>
            <button type="button" onClick={() => setPicked(null)} className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold text-gray-500 hover:bg-gray-100">
              <X className="h-3.5 w-3.5" /> বন্ধ
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

TakeCareMessageTemplates.propTypes = {
  paused: PropTypes.bool,
  pageLinks: PropTypes.arrayOf(PropTypes.string),
};
