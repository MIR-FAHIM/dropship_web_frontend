import { getImpersonation } from "./impersonation";
import { getFromLocalstorage } from "./localstorage.utils";
import { postActivity } from "./trackActivity";

/**
 * Which marketing channel a visitor came through. Admin → Marketing Channels makes the links
 * (?src=fb_comment&cmp=eid-offer) and shows visitors, registrations and orders per channel.
 *
 * The last tagged link of the past 30 days counts; coming back directly does not replace it.
 */

// Same keys as MarketingSourceService::CHANNELS on the API.
// tag: can be chosen in the link maker. heard: an answer to "where did you hear about us?".
export const CHANNELS = [
  { key: "fb_post", label: "Facebook content post", tag: true, heard: "ফেসবুক পোস্ট বা ভিডিও" },
  { key: "fb_page", label: "Our Facebook page", tag: true, heard: "ResellerBrain-এর ফেসবুক পেজ" },
  { key: "fb_comment", label: "Comment on others' posts", tag: true, heard: "ফেসবুকে কারো কমেন্ট" },
  { key: "yt_video", label: "YouTube video", tag: true, heard: "ইউটিউব ভিডিও" },
  { key: "yt_comment", label: "YouTube comment", tag: true, heard: "ইউটিউবে কারো কমেন্ট" },
  { key: "chatgpt_ads", label: "ChatGPT ads", tag: true },
  { key: "whatsapp", label: "WhatsApp link", tag: true, heard: "WhatsApp মেসেজ" },
  { key: "fb_ads", label: "Facebook ads", tag: true },
  { key: "website", label: "Website (came directly)" },
  { key: "google", label: "Google search", heard: "গুগল সার্চ" },
  { key: "chatgpt", label: "ChatGPT answer", heard: "ChatGPT" },
  { key: "facebook", label: "Facebook (link without a tag)" },
  { key: "youtube", label: "YouTube (link without a tag)" },
  { key: "referral", label: "Seller code / a friend", heard: "বন্ধু বা পরিচিত কেউ" },
  { key: "other", label: "Other website", heard: "অন্য কোথাও" },
  { key: "unknown", label: "Mobile app / not known" },
];
export const channelLabel = (key) => CHANNELS.find((c) => c.key === key)?.label || key || "—";

const SOURCE_KEY = "rb_marketing_source";
const VISITOR_KEY = "rb_marketing_visitor";
const KEEP_MS = 30 * 24 * 60 * 60 * 1000;

const read = (key) => {
  try {
    return JSON.parse(window.localStorage.getItem(key));
  } catch {
    return null;
  }
};
const write = (key, value) => {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage blocked: this visitor is simply not followed
  }
};

const fromUtm = (source, medium) => {
  const s = source.toLowerCase();
  const paid = /cpc|ppc|paid|ads?\b/i.test(medium);
  if (/chatgpt|openai/.test(s)) return paid ? "chatgpt_ads" : "chatgpt"; // ChatGPT adds utm_source=chatgpt.com by itself
  if (/facebook|^fb|instagram|^ig$|meta/.test(s)) return paid || !medium ? "fb_ads" : "facebook";
  if (/youtube|^yt/.test(s)) return "youtube";
  if (/whatsapp|^wa$/.test(s)) return "whatsapp";
  if (/google|bing/.test(s)) return "google";
  return "other";
};

const fromReferrer = (host) => {
  if (!host) return null;
  if (/(^|\.)(facebook|instagram|messenger|fb)\.com$/.test(host)) return "facebook";
  if (/(^|\.)youtube\.com$|^youtu\.be$/.test(host)) return "youtube";
  if (/(^|\.)(chatgpt|openai)\.com$/.test(host)) return "chatgpt";
  if (/(^|\.)whatsapp\.com$|^wa\.me$/.test(host)) return "whatsapp";
  if (/(^|\.)(google\.[a-z.]+|bing\.com|duckduckgo\.com|yahoo\.com)$/.test(host)) return "google";
  return "other";
};

/** @returns {{channel: string, campaign: string, referrer: string}} */
export const detectSource = ({ pathname, search, referrer, hostname }) => {
  const params = new URLSearchParams(search || "");
  const campaign = (params.get("cmp") || params.get("utm_campaign") || "").trim().slice(0, 60);
  let host = "";
  try {
    host = referrer ? new URL(referrer).hostname.toLowerCase() : "";
  } catch {
    // unusual referrer: ignore
  }
  const bare = (h) => String(h || "").replace(/^www\./, "");
  if (bare(host) === bare(hostname)) host = "";

  const src = params.get("src");
  let channel = null;
  if (CHANNELS.some((c) => c.tag && c.key === src)) channel = src;
  else if (params.get("utm_source")) channel = fromUtm(params.get("utm_source"), params.get("utm_medium") || "");
  else if (params.get("ref") && pathname.startsWith("/register")) channel = "referral";
  else if (params.has("fbclid")) channel = "facebook";
  else channel = fromReferrer(host);
  // The plain Take Care link is only sent on WhatsApp, which gives no referrer.
  if (!channel && pathname.replace(/\/+$/, "") === "/app/take-care") channel = "whatsapp";

  return { channel: channel || "website", campaign, referrer: host };
};

// Panels, and the product pages dropshippers send to their own customers, are not our marketing.
const isOurPage = (path) =>
  path.replace(/\/+$/, "") === "/app/take-care" || !/^\/(app|admin|store|vendor-panel|marketer-panel|marketer|privacy|data-deletion|developers)(\/|-|$)/.test(path);

const saved = () => {
  const s = read(SOURCE_KEY);
  return s?.channel && Date.now() - Number(s.at || 0) < KEEP_MS ? s : null;
};

/** Once per page load, before the app starts (redirects drop the tags from the address). */
export const captureMarketingSource = () => {
  try {
    const { pathname, search, hostname } = window.location;
    if (navigator.webdriver || getImpersonation() || getFromLocalstorage("token") || !isOurPage(pathname)) return;
    const found = detectSource({ pathname, search, hostname, referrer: document.referrer });
    const direct = found.channel === "website";
    if (direct && (saved() || /^\/(login|forgot-password)/.test(pathname))) return; // came back, or already a member

    const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());
    const before = saved();
    const same = before?.channel === found.channel && before?.campaign === found.campaign;
    write(SOURCE_KEY, { ...found, page: pathname, at: Date.now(), day: today });
    if (same && before.day === today) return; // a refresh

    let visitor = read(VISITOR_KEY);
    if (typeof visitor !== "string") {
      visitor = window.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
      write(VISITOR_KEY, visitor);
      if (read(VISITOR_KEY) !== visitor) return; // storage blocked: every page would count as a new visitor
    }
    postActivity({ action: "channel_visit", visitor, page: pathname, ...found });
  } catch {
    // tracking must never affect the visitor
  }
};

/** Sent with the registration; undefined when nothing is known. */
export const marketingSource = () => {
  const s = saved();
  return s ? { channel: s.channel, campaign: s.campaign, page: s.page, referrer: s.referrer, at: s.at } : undefined;
};
