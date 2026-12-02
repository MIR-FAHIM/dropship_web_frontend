// Labels, colours and helpers for the Lead Manager (values match LeadController / Lead model).

export const LEAD_STATUSES = [
  { value: "new", label: "⚡ New", className: "border-blue-200 bg-blue-50 text-blue-700" },
  { value: "contacted", label: "💬 Contacted", className: "border-amber-200 bg-amber-50 text-amber-800" },
  { value: "converted", label: "✅ Converted", className: "border-emerald-200 bg-emerald-50 text-emerald-700" },
  { value: "cancelled", label: "❌ Cancelled", className: "border-red-200 bg-red-50 text-red-700" },
  { value: "reactivated", label: "🔁 Reactivated", className: "border-teal-200 bg-teal-50 text-teal-700" },
];

// Set by the daily "inactive dropshippers" job (source auto_inactive).
export const INACTIVE_REASONS = [
  { value: "never_started", label: "😴 Never started", className: "border-orange-200 bg-orange-50 text-orange-700" },
  { value: "went_quiet", label: "💤 Went quiet", className: "border-slate-300 bg-slate-100 text-slate-700" },
];

// Always the live site, even when an admin works from a local / test copy of the panel.
export const TAKE_CARE_LINK = "https://resellerbrain.com/app/take-care";

/**
 * WhatsApp message inviting a dropshipper to fill in the Take Care form in their panel.
 * WhatsApp bold is *text* (single asterisks).
 */
export const takeCareMessage = (lead) => {
  const name = String(lead?.name || "").trim();
  const situation =
    lead?.inactive_reason === "went_quiet"
      ? "আপনি ResellerBrain-এ কাজ শুরু করেছিলেন, তবে কিছুদিন ধরে আর কোনো Activity নেই।"
      : "আপনি কিছুদিন আগে ResellerBrain-এ রেজিস্ট্রেশন করেছিলেন। তবে এরপর আর কোনো Activity করেননি।";

  return [
    `আসসালামু আলাইকুম${name ? ` ${name} ভাই` : ""}! কেমন আছেন?`,
    "",
    situation,
    "",
    "আমরা চাই, আপনি ResellerBrain-এর মাধ্যমে সফলভাবে নিজের ব্যবসা শুরু করুন।",
    "",
    "আমাদের *Take Care Funnel-এর* মাধ্যমে টিম আপনাকে ধাপে ধাপে গাইড করবে এবং প্রয়োজনীয় সহযোগিতা দেবে, যেন আপনি সফলভাবে প্রথম Order Generate করে নিজের প্রথম Profit অর্জন করতে পারেন, ইনশাআল্লাহ।",
    "",
    "আপনার বর্তমান অবস্থা ও প্রয়োজন বুঝতে নিচের ছোট Form-টি পূরণ করুন। আমাদের টিম শীঘ্রই আপনার সাথে যোগাযোগ করবে।",
    "",
    `👉 ${TAKE_CARE_LINK}`,
    "",
    "*আপনার প্রথম Order ও প্রথম Profit অর্জনের যাত্রায় ResellerBrain টিম আপনার পাশে আছে।* ❤️",
    "",
    "*লগইন করতে কোনো সমস্যা হলে Login Page থেকে WhatsApp-এ আমাদের সাথে যোগাযোগ করুন।* আমরা আপনাকে সহযোগিতা করব।",
    "",
    "ধন্যবাদ,",
    "ResellerBrain Team",
  ].join("\n");
};

export const takeCareWhatsappUrl = (lead) => {
  const n = String(lead?.phone_normalized || lead?.phone || "").replace(/\D/g, "");
  if (!n) return null;
  const intl = n.startsWith("880") ? n : n.startsWith("0") ? `88${n}` : n;
  return `https://wa.me/${intl}?text=${encodeURIComponent(takeCareMessage(lead))}`;
};

export const FOLLOWUP_TAGS = [
  { value: "phone_off", label: "📵 Phone off", className: "border-gray-300 bg-gray-100 text-gray-700" },
  { value: "no_answer", label: "🔕 No answer", className: "border-slate-300 bg-slate-100 text-slate-700" },
  { value: "call_later", label: "⏳ Call later / busy", className: "border-amber-200 bg-amber-50 text-amber-800" },
  { value: "messaged", label: "💬 Message sent", className: "border-sky-200 bg-sky-50 text-sky-700" },
  { value: "interested", label: "🤝 Interested", className: "border-emerald-200 bg-emerald-50 text-emerald-700" },
  { value: "not_interested", label: "❌ Not interested", className: "border-red-200 bg-red-50 text-red-700" },
];

export const ROLES = [
  { value: "dropshipper", label: "Dropshipper (D)", short: "D", className: "border-indigo-200 bg-indigo-50 text-indigo-700" },
  { value: "supplier", label: "Supplier (S)", short: "S", className: "border-purple-200 bg-purple-50 text-purple-700" },
];

// Colours for roles admins add (cycled), so each new role still gets a readable badge.
const CUSTOM_ROLE_STYLES = [
  "border-emerald-200 bg-emerald-50 text-emerald-700",
  "border-sky-200 bg-sky-50 text-sky-700",
  "border-amber-200 bg-amber-50 text-amber-800",
  "border-rose-200 bg-rose-50 text-rose-700",
  "border-teal-200 bg-teal-50 text-teal-700",
];

/** Role options from GET /leads/roles: built-in ones keep their look, added ones get a letter + colour. */
export const buildRoleOptions = (apiRoles) => {
  if (!Array.isArray(apiRoles) || apiRoles.length === 0) return ROLES;
  let i = 0;
  return apiRoles.map((r) => {
    const builtIn = ROLES.find((b) => b.value === r.value);
    if (builtIn) return builtIn;
    const short = (r.label || r.value).trim().charAt(0).toUpperCase() || "?";
    return { value: r.value, label: `${r.label} (${short})`, short, className: CUSTOM_ROLE_STYLES[i++ % CUSTOM_ROLE_STYLES.length] };
  });
};

export const findOption = (list, value) => list.find((o) => o.value === value);

/** 01XXXXXXXXX -> 8801XXXXXXXXX for wa.me links. */
export const whatsappUrl = (lead) => {
  const n = String(lead?.phone_normalized || lead?.phone || "").replace(/\D/g, "");
  if (!n) return null;
  const intl = n.startsWith("880") ? n : n.startsWith("0") ? `88${n}` : n;
  return `https://wa.me/${intl}`;
};

export const telUrl = (lead) => {
  const n = String(lead?.phone || lead?.phone_normalized || "").replace(/[^\d+]/g, "");
  return n ? `tel:${n}` : null;
};

export const formatDateTime = (value) => {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("en-GB", {
    timeZone: "Asia/Dhaka",
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

/** Value for <input type="datetime-local"> from an ISO date (Dhaka time). */
export const toLocalInput = (value) => {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  const dhaka = new Date(d.toLocaleString("en-US", { timeZone: "Asia/Dhaka" }));
  const pad = (n) => String(n).padStart(2, "0");
  return `${dhaka.getFullYear()}-${pad(dhaka.getMonth() + 1)}-${pad(dhaka.getDate())}T${pad(dhaka.getHours())}:${pad(dhaka.getMinutes())}`;
};

/** datetime-local value (Dhaka wall time) -> UTC ISO for the API. */
export const fromLocalInput = (value) => {
  if (!value) return null;
  // Bangladesh is UTC+6 with no daylight saving.
  const d = new Date(`${value}:00+06:00`);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
};

/** Next-call presets from the demo, as UTC ISO strings. */
export const callPresets = () => {
  const now = new Date();
  const dhakaDate = (dayOffset, hour) => {
    const today = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Dhaka" }));
    today.setDate(today.getDate() + dayOffset);
    const pad = (n) => String(n).padStart(2, "0");
    return fromLocalInput(`${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}T${pad(hour)}:00`);
  };
  return [
    { label: "+1 hour", value: new Date(now.getTime() + 3600e3).toISOString() },
    { label: "+3 hours", value: new Date(now.getTime() + 3 * 3600e3).toISOString() },
    { label: "Today 5:00 PM", value: dhakaDate(0, 17) },
    { label: "Tomorrow 11:00 AM", value: dhakaDate(1, 11) },
    { label: "Tomorrow 4:00 PM", value: dhakaDate(1, 16) },
  ];
};

export const isOverdue = (lead) =>
  Boolean(lead?.next_call_at) &&
  !["converted", "cancelled"].includes(lead?.status) &&
  new Date(lead.next_call_at).getTime() <= Date.now();

export const ACTIVITY_LABELS = {
  created: "Lead created",
  updated: "Details edited",
  status_changed: "Status changed",
  followup_changed: "Follow-up tag",
  note: "Note added",
  call: "Called",
  whatsapp: "WhatsApp opened",
  scheduled: "Next call set",
  converted: "Converted",
};
