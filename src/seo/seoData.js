// SEO / GEO (AI search) data for every public page — the single source of truth.
//
// Used in two places:
//   1. In the browser: <Seo> (src/seo/Seo.jsx) writes these titles, meta tags and
//      JSON-LD into <head> when a public page opens.
//   2. At build time: scripts/prerender.mjs saves every public page as ready-made
//      HTML (for AI crawlers that do not run JavaScript) and writes sitemap.xml,
//      robots.txt and llms.txt from this file.
//
// Keep this file free of React and browser-only code, and use explicit file
// extensions in imports: Node loads it directly during the build.
import { baseUrl, imgBaseUrl } from "../../config/index.js";

export const SITE = {
  url: "https://resellerbrain.com",
  name: "ResellerBrain",
  alternateName: "Reseller Brain",
  logo: "/resellerbrain-logo.png",
  icon: "/resellerbrain-logo-icon.png",
  defaultImage: "/resellerbrain-logo.png",
  phone: "+8801941606310",
  whatsapp: "https://wa.me/8801941606310",
  email: "support@resellerbrain.com",
  address: {
    streetAddress: "Garib E Nawaz Avenue, Uttara",
    addressLocality: "Dhaka",
    postalCode: "1230",
    addressCountry: "BD",
  },
  sameAs: [
    "https://www.facebook.com/resellerbrain",
    "https://www.youtube.com/@ResellerBrain",
  ],
  description:
    "ResellerBrain is an AI-powered reselling and dropshipping platform in Bangladesh. Resellers sell verified products at their own price without buying stock; ResellerBrain handles sourcing, packaging, nationwide cash-on-delivery shipping and profit payouts.",
  descriptionBn:
    "ResellerBrain বাংলাদেশের AI-চালিত রিসেলিং ও ড্রপশিপিং প্ল্যাটফর্ম। স্টক না কিনেই যাচাইকৃত পণ্য নিজের দামে বিক্রি করুন — পণ্য সংগ্রহ, প্যাকেজিং, সারা দেশে ক্যাশ অন ডেলিভারি ও প্রফিট পেমেন্ট ResellerBrain সামলায়।",
};

export const API_BASE = `${baseUrl}/api`;

export const absoluteUrl = (path = "/") =>
  /^https?:\/\//i.test(path) ? path : `${SITE.url}${path.startsWith("/") ? path : `/${path}`}`;

/* ------------------------------------------------------------------------ */
/* FAQ: shown on the home page AND sent as FAQPage schema (they must match). */
/* Numbers come from the live system: delivery charge from                   */
/* DeliveryController::calculateDeliveryCharge, the rest from the in-app FAQ. */
/* ------------------------------------------------------------------------ */
export const HOME_FAQ = [
  {
    q: "ResellerBrain কী?",
    a: "ResellerBrain বাংলাদেশের একটি AI-চালিত অনলাইন রিসেলিং ও ড্রপশিপিং প্ল্যাটফর্ম। এখানে নিজের টাকায় স্টক না কিনেই যাচাইকৃত পণ্য নিজের ঠিক করা দামে বিক্রি করা যায়। পণ্য সংগ্রহ, প্যাকেজিং, ডেলিভারি, ক্যাশ কালেকশন ও রিটার্ন ResellerBrain সামলায়; রিসেলারের কাজ শুধু বিক্রি করা।",
  },
  {
    q: "বিনা পুঁজিতে কীভাবে রিসেলিং বা ড্রপশিপিং শুরু করবো?",
    a: "১) resellerbrain.com-এ ফ্রি রেজিস্ট্রেশন করুন। ২) পছন্দের পণ্যের ছবি ও ভিডিও নিজের দাম দিয়ে Facebook, Instagram বা TikTok-এ পোস্ট করুন। ৩) কাস্টমার অর্ডার করলে প্যানেলে অর্ডারটি আপনার দামসহ সাবমিট করুন। ৪) ResellerBrain পণ্য কাস্টমারের ঠিকানায় পৌঁছে দেয়; ডেলিভারি সফল হলে প্রফিট আপনার ব্যালেন্সে জমা হয়।",
  },
  {
    q: "রেজিস্ট্রেশন করতে কি টাকা লাগে?",
    a: "না। ResellerBrain-এ রিসেলার বা ড্রপশিপার হিসেবে রেজিস্ট্রেশন সম্পূর্ণ ফ্রি, কোনো স্টক কিনতে হয় না।",
  },
  {
    q: "ডেলিভারি চার্জ কত?",
    a: "পণ্য যে জেলা থেকে পাঠানো হয় (সাধারণত ঢাকা), সেই জেলার ভেতরে ডেলিভারি চার্জ ৳৭০ এবং জেলার বাইরে ৳১৩০। পণ্যের সংখ্যা বা ওজন বেশি হলে চার্জ কিছুটা বাড়তে পারে। একই ঠিকানায় একাধিক পণ্য একটি ডেলিভারি চার্জেই পাঠানো যায়।",
  },
  {
    q: "ডেলিভারি চার্জ কি অগ্রিম দিতে হয়?",
    a: "নতুন রিসেলারদের প্রথম ৫টি অর্ডার সফলভাবে ডেলিভারি হওয়া পর্যন্ত প্রতিটি অর্ডারের ডেলিভারি চার্জ অগ্রিম দিতে হয়। ৫টি অর্ডার ডেলিভারি হয়ে গেলে আর অগ্রিম লাগে না।",
  },
  {
    q: "ক্যাশ অন ডেলিভারি (COD) কি সারা দেশে পাওয়া যায়?",
    a: "হ্যাঁ। বাংলাদেশের সব জেলায় ক্যাশ অন ডেলিভারি আছে — কাস্টমার পণ্য হাতে পেয়ে টাকা দেন, আর সেই টাকা থেকে আপনার প্রফিট হিসাব হয়।",
  },
  {
    q: "প্রফিট কীভাবে এবং কখন পাবো?",
    a: "পণ্য ডেলিভারি হওয়ার দিন রাত ১২টার পর প্রফিট আপনার ResellerBrain ব্যালেন্সে যোগ হয়। এরপর যেকোনো সময় বিকাশ বা নগদে উইথড্র রিকোয়েস্ট দিতে পারেন; সাধারণত ১ ঘণ্টার মধ্যে টাকা পৌঁছে যায়।",
  },
  {
    q: "অর্ডার দেওয়ার কত সময় পর পণ্য পাঠানো হয়?",
    a: "বিকেল ৩টার মধ্যে কনফার্ম হওয়া অর্ডার সেদিন সন্ধ্যার মধ্যেই কুরিয়ারে বুকিং দেওয়া হয়। ৩টার পরের অর্ডার পরের দিন বুকিং হয়।",
  },
  {
    q: "আমি সাপ্লায়ার বা মার্কেটার হিসেবে ResellerBrain-এর সাথে কাজ করতে পারি?",
    a: "হ্যাঁ। সাপ্লায়াররা resellerbrain.com/vendor থেকে অ্যাকাউন্ট খুলে পণ্য আপলোড করেন, আর ResellerBrain-এর রিসেলাররা সারা দেশে সেগুলো বিক্রি করেন। মার্কেটাররা resellerbrain.com/partner থেকে পার্টনার হয়ে নিজের আনা ড্রপশিপারদের প্রতিটি সফল অর্ডারে অ্যাডমিন প্রফিটের ১৫%–২০% কমিশন পান।",
  },
];

/* Shown on /take-care AND sent as its FAQPage schema. Never promise orders or income here. */
export const TAKE_CARE_FAQ = [
  {
    q: "আমি একদম নতুন, আমিও কি সাপোর্ট পাব?",
    a: "হ্যাঁ। আগের অভিজ্ঞতা না থাকলেও চলবে। ফর্মে আপনার অবস্থা জানালে আমরা একদম শুরু থেকে গাইড করব।",
  },
  {
    q: "Take Care-এর জন্য কি টাকা দিতে হবে?",
    a: "না। Take Care সাপোর্ট ও ResellerBrain-এ রেজিস্ট্রেশন ফ্রি। ফেসবুক অ্যাড চালাতে চাইলে সেই খরচ আপনার, আর প্রথম ৫টি অর্ডার সফলভাবে ডেলিভারি হওয়া পর্যন্ত প্রতি অর্ডারে ডেলিভারি চার্জ অগ্রিম দিতে হয়।",
  },
  {
    q: "আপনারা কি অর্ডারের গ্যারান্টি দেন?",
    a: "না। আমরা প্রোডাক্ট বাছাই, পেজ, পোস্ট ও কাস্টমারের সাথে কথা বলায় সাহায্য করি। অর্ডার কত আসবে তা নির্ভর করে আপনার চেষ্টা, প্রোডাক্ট ও বাজারের ওপর।",
  },
  {
    q: "আমার আগে থেকেই ResellerBrain অ্যাকাউন্ট আছে। এখন কী করব?",
    a: "লগইন করুন। Take Care ফর্মটি খুলে যাবে, ২ মিনিটে পূরণ করে জমা দিন। এরপর আমাদের টিম আপনার সাথে যোগাযোগ করবে।",
  },
];

/* ------------------------------------------------------------------------ */
/* Schema.org (JSON-LD) builders                                             */
/* ------------------------------------------------------------------------ */
const ORG_ID = `${SITE.url}/#organization`;
const SITE_ID = `${SITE.url}/#website`;

export const organizationSchema = () => ({
  "@type": "Organization",
  "@id": ORG_ID,
  name: SITE.name,
  alternateName: SITE.alternateName,
  url: `${SITE.url}/`,
  logo: { "@type": "ImageObject", url: absoluteUrl(SITE.logo) },
  description: SITE.description,
  email: SITE.email,
  telephone: SITE.phone,
  address: { "@type": "PostalAddress", ...SITE.address },
  areaServed: { "@type": "Country", name: "Bangladesh" },
  sameAs: SITE.sameAs,
  contactPoint: [
    {
      "@type": "ContactPoint",
      contactType: "customer support",
      telephone: SITE.phone,
      email: SITE.email,
      areaServed: "BD",
      availableLanguage: ["bn", "en"],
    },
  ],
  knowsAbout: ["Dropshipping", "Reselling", "E-commerce in Bangladesh", "Cash on delivery", "Facebook commerce"],
});

export const websiteSchema = () => ({
  "@type": "WebSite",
  "@id": SITE_ID,
  url: `${SITE.url}/`,
  name: SITE.name,
  alternateName: SITE.alternateName,
  inLanguage: ["bn-BD", "en"],
  publisher: { "@id": ORG_ID },
});

const webPageSchema = (path, title, description, type = "WebPage") => ({
  "@type": type,
  "@id": `${absoluteUrl(path)}#webpage`,
  url: absoluteUrl(path),
  name: title,
  description,
  inLanguage: "bn-BD",
  isPartOf: { "@id": SITE_ID },
  about: { "@id": ORG_ID },
});

export const faqSchema = (faq) => ({
  "@type": "FAQPage",
  mainEntity: faq.map(({ q, a }) => ({
    "@type": "Question",
    name: q,
    acceptedAnswer: { "@type": "Answer", text: a },
  })),
});

export const breadcrumbSchema = (items) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map(([name, path], index) => ({
    "@type": "ListItem",
    position: index + 1,
    name,
    item: absoluteUrl(path),
  })),
});

/* ------------------------------------------------------------------------ */
/* Pages                                                                     */
/*   index:     false → <meta robots noindex>, left out of the sitemap       */
/*   sitemap:   priority/changefreq for sitemap.xml (omit = not listed)      */
/*   prerender: saved as ready-made HTML at build time                       */
/* ------------------------------------------------------------------------ */
const page = (path, { title, description, type, schema = [], crumbs, ...rest }) => ({
  path,
  title,
  description,
  index: true,
  prerender: true,
  ...rest,
  jsonLd: [
    webPageSchema(path, title, description, type),
    ...(crumbs ? [breadcrumbSchema([["ResellerBrain", "/"], ...crumbs])] : []),
    ...schema,
  ],
});

export const PAGES = {
  "/": page("/", {
    title: "ResellerBrain — বিনা পুঁজিতে রিসেলিং ও ড্রপশিপিং ব্যবসা | Dropshipping in Bangladesh",
    description:
      "ResellerBrain বাংলাদেশের AI-চালিত রিসেলিং ও ড্রপশিপিং প্ল্যাটফর্ম। স্টক ছাড়াই যাচাইকৃত পণ্য নিজের দামে বিক্রি করুন — প্যাকেজিং, সারা দেশে ক্যাশ অন ডেলিভারি ও পেমেন্ট আমরা সামলাই। রেজিস্ট্রেশন ফ্রি।",
    keywords:
      "ড্রপশিপিং, রিসেলিং, বিনা পুঁজিতে ব্যবসা, অনলাইন ব্যবসা, ঘরে বসে আয়, dropshipping Bangladesh, reseller BD, ResellerBrain",
    sitemap: { priority: 1.0, changefreq: "daily" },
    schema: [organizationSchema(), websiteSchema(), faqSchema(HOME_FAQ)],
  }),
  "/about-us": page("/about-us", {
    title: "আমাদের সম্পর্কে — ResellerBrain | শূন্য বিনিয়োগে রিসেলিং ব্যবসা",
    description:
      "ResellerBrain কারা এবং কীভাবে কাজ করে: স্টক ও গুদাম ছাড়া রিসেলিং, নিজের মার্জিন নিজে ঠিক করা, তাৎক্ষণিক অর্ডার প্রসেসিং, সব জেলায় ক্যাশ অন ডেলিভারি ও রিয়েল-টাইম বিক্রয় ড্যাশবোর্ড।",
    type: "AboutPage",
    crumbs: [["আমাদের সম্পর্কে", "/about-us"]],
    sitemap: { priority: 0.8, changefreq: "monthly" },
    schema: [organizationSchema()],
  }),
  "/passive-income": page("/passive-income", {
    title: "প্যাসিভ ইনকাম — টিম গড়ে বিক্রয় কমিশন আয় করুন | ResellerBrain",
    description:
      "নিজের সেলার কোড দিয়ে নতুন রিসেলারদের ResellerBrain-এ যুক্ত করুন, শুরুতে তাদের সাহায্য করুন এবং ৪ লেভেল পর্যন্ত টিমের যোগ্য অর্ডার থেকে কমিশন আয় করুন।",
    crumbs: [["প্যাসিভ ইনকাম", "/passive-income"]],
    sitemap: { priority: 0.8, changefreq: "monthly" },
  }),
  "/take-care": page("/take-care", {
    title: "Take Care Me — নতুন রিসেলারদের জন্য ফ্রি ব্যক্তিগত সাপোর্ট | ResellerBrain",
    description:
      "অনলাইন ব্যবসায় আপনি একা নন। ResellerBrain টিম আপনার অবস্থা বুঝে সঠিক প্রোডাক্ট সাজেস্ট করে এবং প্রথম অর্ডারের দিকে ধাপে ধাপে গাইড করে। Take Care সাপোর্ট ফ্রি।",
    crumbs: [["Take Care", "/take-care"]],
    schema: [faqSchema(TAKE_CARE_FAQ)],
    sitemap: { priority: 0.8, changefreq: "monthly" },
  }),
  "/vendor": page("/vendor", {
    title: "সাপ্লায়ার হিসেবে যোগ দিন — রিসেলার নেটওয়ার্কে সারা দেশে বিক্রি | ResellerBrain",
    description:
      "আপনার পণ্য ResellerBrain-এ আপলোড করুন — আমাদের রিসেলাররা সারা বাংলাদেশে মার্কেটিং ও বিক্রি করবে। ডেলিভারি ও ক্যাশ অন ডেলিভারি আমরা সামলাই, সফল ডেলিভারির পর পেমেন্ট পান।",
    crumbs: [["সাপ্লায়ার", "/vendor"]],
    sitemap: { priority: 0.8, changefreq: "monthly" },
  }),
  "/partner": page("/partner", {
    title: "মার্কেটার পার্টনার প্রোগ্রাম — প্রতিটি অর্ডারে কমিশন | ResellerBrain",
    description:
      "ResellerBrain মার্কেটার পার্টনার হয়ে ড্রপশিপার যুক্ত করুন এবং তাদের প্রতিটি সফল অর্ডারে অ্যাডমিন প্রফিটের ১৫%–২০% কমিশন পান। উইনিং প্রোডাক্ট, সোর্সিং সহায়তা ও স্বচ্ছ পেআউট।",
    crumbs: [["মার্কেটার পার্টনার", "/partner"]],
    sitemap: { priority: 0.7, changefreq: "monthly" },
  }),
  "/register": page("/register", {
    title: "ফ্রি রেজিস্ট্রেশন — রিসেলার ও ড্রপশিপার অ্যাকাউন্ট খুলুন | ResellerBrain",
    description:
      "কয়েক মিনিটে বিনামূল্যে ResellerBrain রিসেলার অ্যাকাউন্ট খুলুন। কোনো স্টক বা বিনিয়োগ লাগে না — পণ্য বেছে নিজের দামে বিক্রি শুরু করুন।",
    crumbs: [["রেজিস্ট্রেশন", "/register"]],
    sitemap: { priority: 0.9, changefreq: "monthly" },
  }),
  "/login": page("/login", {
    title: "ড্রপশিপার লগইন | ResellerBrain",
    description: "আপনার ResellerBrain রিসেলার / ড্রপশিপার প্যানেলে লগইন করুন — অর্ডার, প্রফিট ও উইথড্র এক জায়গায়।",
    sitemap: { priority: 0.4, changefreq: "yearly" },
  }),
  "/vendor-register": page("/vendor-register", {
    title: "সাপ্লায়ার রেজিস্ট্রেশন | ResellerBrain",
    description: "ResellerBrain-এ সাপ্লায়ার (ভেন্ডর) অ্যাকাউন্ট খুলুন এবং রিসেলার নেটওয়ার্কের মাধ্যমে সারা দেশে পণ্য বিক্রি করুন।",
    crumbs: [["সাপ্লায়ার", "/vendor"], ["রেজিস্ট্রেশন", "/vendor-register"]],
    sitemap: { priority: 0.5, changefreq: "yearly" },
  }),
  "/vendor-login": page("/vendor-login", {
    title: "সাপ্লায়ার লগইন | ResellerBrain",
    description: "ResellerBrain সাপ্লায়ার (ভেন্ডর) প্যানেলে লগইন করুন।",
    sitemap: { priority: 0.3, changefreq: "yearly" },
  }),
  "/partner/register": page("/partner/register", {
    title: "মার্কেটার পার্টনার রেজিস্ট্রেশন | ResellerBrain",
    description: "ResellerBrain মার্কেটার পার্টনার হিসেবে আবেদন করুন — ড্রপশিপার এনে প্রতিটি সফল অর্ডারে কমিশন আয় করুন।",
    crumbs: [["মার্কেটার পার্টনার", "/partner"], ["রেজিস্ট্রেশন", "/partner/register"]],
    sitemap: { priority: 0.5, changefreq: "yearly" },
  }),
  "/privacy-policy": page("/privacy-policy", {
    title: "Privacy Policy | ResellerBrain",
    description: "How ResellerBrain collects, uses and protects the personal data of resellers, suppliers and customers.",
    lang: "en",
    crumbs: [["Privacy Policy", "/privacy-policy"]],
    sitemap: { priority: 0.3, changefreq: "yearly" },
  }),
  "/terms-and-conditions": page("/terms-and-conditions", {
    title: "Terms & Conditions | ResellerBrain",
    description: "Terms and conditions for using ResellerBrain as a reseller / dropshipper: orders, delivery, payments and payouts.",
    lang: "en",
    crumbs: [["Terms & Conditions", "/terms-and-conditions"]],
    sitemap: { priority: 0.3, changefreq: "yearly" },
  }),
  "/supplier-terms-and-conditions": page("/supplier-terms-and-conditions", {
    title: "Supplier Terms & Conditions | ResellerBrain",
    description: "Terms and conditions for suppliers (vendors) selling products through the ResellerBrain reseller network.",
    lang: "en",
    crumbs: [["Supplier Terms", "/supplier-terms-and-conditions"]],
    sitemap: { priority: 0.3, changefreq: "yearly" },
  }),
  "/data-deletion": page("/data-deletion", {
    title: "Data Deletion Instructions | ResellerBrain",
    description: "How to ask ResellerBrain to delete your account and personal data, and how to check the status of a deletion request.",
    lang: "en",
    sitemap: { priority: 0.2, changefreq: "yearly" },
  }),

  // Public URLs that should stay out of search results.
  "/dropshipper-register": { path: "/dropshipper-register", title: "ফ্রি রেজিস্ট্রেশন | ResellerBrain", index: false, canonical: "/register" },
  "/forgot-password": { path: "/forgot-password", title: "পাসওয়ার্ড ভুলে গেছেন? | ResellerBrain", index: false },
  "/admin-login": { path: "/admin-login", title: "Admin Login | ResellerBrain", index: false },
  "/contact-us": { path: "/contact-us", title: "Contact | ResellerBrain", index: false },
  "/software-offer": { path: "/software-offer", title: "Software Offer", index: false },
  // For developers who get the link from a dropshipper; it explains wholesale prices, so it stays out of search.
  "/developers/partner-api": { path: "/developers/partner-api", title: "Partner API Guide | ResellerBrain", description: "How to connect your own online shop to ResellerBrain: products, orders, delivery status and webhooks.", lang: "en", index: false },
  "/picnic-registration": { path: "/picnic-registration", title: "Picnic Registration", index: false },
  "/registered-members": { path: "/registered-members", title: "Registered Members", index: false },
  "/all-product-category": { path: "/all-product-category", title: "সব পণ্য | ResellerBrain", index: false },
  "/product-assistant": { path: "/product-assistant", title: "Product Assistant | ResellerBrain", index: false },
};

// Signed-in areas: blocked in robots.txt (and never pre-rendered).
export const PRIVATE_PREFIXES = ["/app/", "/admin-panel", "/vendor-panel", "/marketer-panel", "/vendor/kyc", "/prerendered/"];

/* ------------------------------------------------------------------------ */
/* Products (/products-detail-home/:id)                                      */
/* ------------------------------------------------------------------------ */
export const productPath = (product) => `/products-detail-home/${product.id}`;

export function productImageUrl(fileName) {
  if (typeof fileName !== "string") return null;
  const file = fileName.trim();
  if (!file || /^\d+$/.test(file)) return null;
  try {
    const path = file.startsWith("/storage/") ? file : file.replace(/^\/+/, "");
    const url = new URL(path, `${imgBaseUrl.replace(/\/+$/, "")}/`);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    url.pathname = url.pathname
      .replace("/storage/app/uploads/", "/storage/app/public/uploads/")
      .replace("/storage/app/public/public/", "/storage/app/public/");
    return url.href;
  } catch {
    return null;
  }
}

export function productImages(product) {
  const files = [
    product?.primary_image?.file_name,
    ...(product?.images ?? []).map((item) => item?.image?.file_name ?? item?.file_name ?? item),
  ];
  return [...new Set(files.map(productImageUrl).filter(Boolean))];
}

/** Plain text from the product's HTML description (works in Node and the browser). */
export function plainText(html) {
  return String(html ?? "")
    .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<\/?(p|div|li|br|h[1-6])[^>]*>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/[ \t]+/g, " ")
    .replace(/\s*\n\s*/g, "\n")
    .trim();
}

const clip = (text, max) => {
  const clean = String(text ?? "").replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(" "), max - 20))}…`;
};

export function productSeo(product) {
  const path = productPath(product);
  const name = String(product?.name ?? "").trim();
  const text = plainText(product?.description);
  const category = product?.category?.name;
  const images = productImages(product);
  const description = clip(
    text
      ? `${name} — ${text}`
      : `${name}${category ? ` (${category})` : ""} — স্টক ছাড়াই ResellerBrain থেকে নিজের দামে রিসেল করুন, সারা দেশে ক্যাশ অন ডেলিভারি।`,
    160,
  );
  // Keep the brand at the end: shorten the product name, not the suffix.
  const title = name.length <= 45
    ? `${name} — নিজের দামে রিসেল করুন | ResellerBrain`
    : `${clip(name, 70)} | ResellerBrain`;

  return {
    path,
    title,
    description,
    image: images[0] ?? null,
    type: "product",
    index: true,
    jsonLd: [
      webPageSchema(path, title, description, "ItemPage"),
      breadcrumbSchema([
        ["ResellerBrain", "/"],
        ...(category ? [[category, "/#product-catalog"]] : []),
        [name, path],
      ]),
      {
        "@type": "Product",
        "@id": `${absoluteUrl(path)}#product`,
        name,
        description: clip(text || description, 1000),
        image: images.length ? images : undefined,
        sku: product?.sku || undefined,
        category: category || undefined,
        brand: product?.brand?.name ? { "@type": "Brand", name: product.brand.name } : undefined,
        url: absoluteUrl(path),
      },
    ],
  };
}

/** The meta for a static path, or null if the page has no entry. */
export const seoForPath = (path) => PAGES[path] ?? null;

/** The defaults in index.html (also used when a page with <Seo> closes). */
export const DEFAULT_SEO = {
  path: null,
  title: "ResellerBrain — বিনা পুঁজিতে রিসেলিং ও ড্রপশিপিং ব্যবসা",
  description: SITE.descriptionBn,
  index: null,
  jsonLd: [organizationSchema(), websiteSchema()],
};

/* ------------------------------------------------------------------------ */
/* Head tags as plain data (rendered by applySeo in the browser and by the  */
/* build script as HTML).                                                    */
/* ------------------------------------------------------------------------ */
export function headTags(meta) {
  const m = { ...DEFAULT_SEO, ...meta };
  const canonical = m.path ? absoluteUrl(m.canonical ?? m.path) : null;
  const image = absoluteUrl(m.image || SITE.defaultImage);
  const robots =
    m.index === false
      ? "noindex, follow"
      : m.index === true
        ? "index, follow, max-image-preview:large, max-snippet:-1"
        : null;
  const graph = (m.jsonLd ?? []).filter(Boolean);

  return {
    lang: m.lang === "en" ? "en" : "bn",
    title: m.title,
    meta: [
      ["name", "description", m.description],
      ["name", "keywords", m.keywords],
      ["name", "robots", robots],
      ["property", "og:site_name", SITE.name],
      ["property", "og:type", m.type === "product" ? "product" : "website"],
      ["property", "og:locale", m.lang === "en" ? "en_US" : "bn_BD"],
      ["property", "og:title", m.title],
      ["property", "og:description", m.description],
      ["property", "og:url", canonical],
      ["property", "og:image", image],
      ["name", "twitter:card", "summary_large_image"],
      ["name", "twitter:title", m.title],
      ["name", "twitter:description", m.description],
      ["name", "twitter:image", image],
    ],
    canonical: m.index === false && !m.canonical ? null : canonical,
    jsonLd: graph.length
      ? JSON.stringify({ "@context": "https://schema.org", "@graph": graph })
      : null,
  };
}

/* ------------------------------------------------------------------------ */
/* HTML rendering of headTags() — used by vite.config.js (index.html         */
/* defaults) and scripts/prerender.mjs (pages saved without a browser).      */
/* ------------------------------------------------------------------------ */
const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

export function renderHeadHtml(tags, indent = "    ") {
  const lines = [`<title>${escapeHtml(tags.title)}</title>`];
  for (const [attr, key, value] of tags.meta) {
    if (value == null || value === "") continue;
    lines.push(`<meta ${attr}="${key}" content="${escapeHtml(value)}" data-seo />`);
  }
  if (tags.canonical) lines.push(`<link rel="canonical" href="${escapeHtml(tags.canonical)}" data-seo />`);
  if (tags.jsonLd) {
    // "<" escaped so the JSON can never close the <script> early.
    lines.push(`<script type="application/ld+json" data-seo>${tags.jsonLd.replace(/</g, "\\u003c")}</script>`);
  }
  return lines.map((line) => indent + line).join("\n");
}

/** Puts the head tags into an index.html string (replacing the <title>). */
export function injectHead(html, meta) {
  const tags = headTags(meta);
  return html
    .replace(/<html[^>]*>/i, `<html lang="${tags.lang}"${meta?.path ? ` data-seo-path="${escapeHtml(meta.path)}"` : ""}>`)
    .replace(/[ \t]*<title>[\s\S]*?<\/title>/i, renderHeadHtml(tags));
}
