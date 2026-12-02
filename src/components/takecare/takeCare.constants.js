// Take Care (nursing funnel) — shared by the dropshipper form and the admin nursing board.
// Values match NursingService on the API.

export const YES_NO_QUESTIONS = [
  { key: "has_facebook_page", label: "আপনার কি ফেসবুক পেজ আছে?", en: "Has a Facebook page" },
  { key: "whatsapp_business", label: "আপনার ফোনে কি WhatsApp Business অ্যাপ আছে?", en: "WhatsApp Business installed" },
  { key: "instagram", label: "আপনার কি Instagram আছে?", en: "Instagram" },
  { key: "linkedin", label: "আপনার কি LinkedIn আছে?", en: "LinkedIn" },
  { key: "understands_dropshipping", label: "ড্রপশিপিং কীভাবে কাজ করে আপনি কি বোঝেন?", en: "Understands dropshipping" },
  { key: "sold_on_facebook", label: "আগে কখনো ফেসবুক পেজ থেকে কিছু বিক্রি করার চেষ্টা করেছেন?", en: "Tried selling on Facebook" },
  { key: "has_ecommerce", label: "আপনার কি কোনো ই-কমার্স ওয়েবসাইট আছে?", en: "Has an e-commerce site" },
  { key: "sales_experience", label: "বিক্রি বা সেলসের কোনো অভিজ্ঞতা আছে?", en: "Has sales experience" },
  { key: "uses_ai", label: "AI দিয়ে ছবি বা ভিডিও বানাতে পারেন?", en: "Can use AI for images/videos" },
  { key: "can_talk_to_customers", label: "অর্ডার পেলে কাস্টমারের সাথে ফোনে কথা বলতে পারবেন?", en: "Can talk with customers" },
  { key: "tried_reseller_platform", label: "আগে কোনো রিসেল প্ল্যাটফর্মে কাজ করেছেন?", en: "Tried a reseller platform" },
];

export const AGE_RANGES = [
  { value: "18_24", label: "18–24" },
  { value: "25_34", label: "25–34" },
  { value: "35_44", label: "35–44" },
  { value: "45_plus", label: "45+" },
];

export const GENDERS = [
  { value: "male", label: "পুরুষ (Male)" },
  { value: "female", label: "মহিলা (Female)" },
  { value: "other", label: "অন্যান্য (Other)" },
  { value: "prefer_not", label: "বলতে চাই না" },
];

export const TIME_OPTIONS = [
  { value: "lt_1h", label: "দিনে ১ ঘণ্টার কম" },
  { value: "1_2h", label: "দিনে ১–২ ঘণ্টা" },
  { value: "2_4h", label: "দিনে ২–৪ ঘণ্টা" },
  { value: "full_time", label: "ফুল টাইম" },
];

export const STAGES = [
  { value: "setup", label: "Setup", hint: "Doing their setup tasks", className: "border-sky-200 bg-sky-50 text-sky-800" },
  { value: "review", label: "Admin review", hint: "Check their pages and links", className: "border-amber-200 bg-amber-50 text-amber-800" },
  { value: "initial_working", label: "Initial working", hint: "Training: products, content, first posts", className: "border-indigo-200 bg-indigo-50 text-indigo-800" },
  { value: "first_order", label: "First order", hint: "Auto: first order delivered", className: "border-emerald-200 bg-emerald-50 text-emerald-800" },
  { value: "professional", label: "Professional", hint: "Auto: 5 completed orders", className: "border-teal-200 bg-teal-50 text-teal-800" },
  { value: "paused", label: "Paused", hint: "On hold", className: "border-gray-300 bg-gray-100 text-gray-700" },
  { value: "dropped", label: "Dropped", hint: "Left the program", className: "border-red-200 bg-red-50 text-red-700" },
];

export const SCORE_BANDS = {
  beginner: { label: "🌱 Beginner", className: "bg-orange-50 text-orange-700 border-orange-200" },
  growing: { label: "🌿 Growing", className: "bg-lime-50 text-lime-700 border-lime-200" },
  ready: { label: "🌳 Ready", className: "bg-emerald-50 text-emerald-700 border-emerald-200" },
};

export const FLAG_LABELS = {
  cannot_talk_to_customers: "⚠ Can't talk to customers",
  little_time: "⚠ Less than 1h a day",
};

export const EMPTY_ANSWERS = {
  has_facebook_page: null,
  facebook_page_count: "",
  facebook_page_links: [""],
  whatsapp_business: null,
  instagram: null,
  linkedin: null,
  understands_dropshipping: null,
  sold_on_facebook: null,
  has_ecommerce: null,
  ecommerce_link: "",
  sales_experience: null,
  uses_ai: null,
  can_talk_to_customers: null,
  tried_reseller_platform: null,
  age_range: "",
  gender: "",
  sales_rating: 0,
  time_available: "",
  interest_categories: "",
  best_call_time: "",
};

export const findStage = (value) => STAGES.find((s) => s.value === value);
export const labelOf = (list, value) => list.find((o) => o.value === value)?.label || value || "—";
