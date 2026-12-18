import { baseUrl } from "../../config";
import { getFromLocalstorage } from "./localstorage.utils";
import { getImpersonation } from "./impersonation";

/**
 * Dropshipper-panel activity tracking (admin report "Dropshipper Activity").
 *
 *   track("product.download_assets", { subjectId: product.id })
 *   track("catalog.search", { value: "smart watch" })
 *   trackPageView("/app/withdraw")       // done automatically by the panel layout
 *
 * Events wait in memory and go to the API together: every 10 seconds, at 20 events,
 * or when the tab is hidden / closed. Tracking never throws and never slows a click.
 * The list of codes is in the API (ActivityEventCatalog); unknown codes are ignored there.
 */

const FLUSH_MS = 10_000;
const FLUSH_AT = 20;
const MAX_QUEUE = 200;
const PAGE_VIEW_GAP_MS = 5 * 60 * 1000; // same page again within 5 minutes is not counted

let queue = [];
let timer = null;
const lastPageView = new Map();

const device = () => {
  try {
    if (window.ReactNativeWebView || /; wv\)/.test(navigator.userAgent)) return "app";
    return window.matchMedia?.("(max-width: 767px)").matches ? "mobile" : "desktop";
  } catch {
    return undefined;
  }
};

const send = (events) => {
  const token = getFromLocalstorage("token");
  if (!token || !events.length) return; // only logged-in dropshippers are tracked
  if (getImpersonation()) return; // an admin using "login as dropshipper" is not the dropshipper
  try {
    const now = Date.now();
    fetch(`${baseUrl}/api/activity/events`, {
      method: "POST",
      keepalive: true, // still delivered when the tab closes or a link leaves the page
      headers: { "Content-Type": "application/json", Accept: "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        device: device(),
        // a = how many ms ago it happened, so the server can store the real time
        events: events.map(({ at, ...e }) => ({ ...e, a: Math.max(0, now - at) })),
      }),
    }).catch(() => {});
  } catch {
    // never affect the user
  }
};

export const flushActivity = () => {
  if (timer) {
    clearTimeout(timer);
    timer = null;
  }
  while (queue.length) send(queue.splice(0, FLUSH_AT));
};

const schedule = () => {
  if (queue.length >= FLUSH_AT) return flushActivity();
  if (!timer) timer = setTimeout(flushActivity, FLUSH_MS);
};

/**
 * @param {string} code  e.g. "product.copy_title"
 * @param {{subjectId?: number|string, value?: string|number, page?: string}} [opts]
 */
export const track = (code, opts = {}) => {
  try {
    if (!code || typeof window === "undefined") return;
    const subject = Number(opts.subjectId);
    queue.push({
      e: code,
      p: opts.page || window.location.pathname,
      ...(Number.isFinite(subject) && subject > 0 ? { s: subject } : {}),
      ...(opts.value !== undefined && opts.value !== null && opts.value !== "" ? { v: String(opts.value).slice(0, 80) } : {}),
      at: Date.now(),
    });
    if (queue.length > MAX_QUEUE) queue = queue.slice(-MAX_QUEUE);
    schedule();
  } catch {
    // never affect the user
  }
};

/** One visit per page per 5 minutes. Product / order pages carry their id as the subject. */
export const trackPageView = (pathname = window.location.pathname) => {
  try {
    const path = String(pathname || "").replace(/\/+$/, "") || "/";
    if (!path.startsWith("/app")) return;
    const now = Date.now();
    if (now - (lastPageView.get(path) || 0) < PAGE_VIEW_GAP_MS) return;
    lastPageView.set(path, now);
    const id = path.match(/\/(\d+)(?:\/|$)/)?.[1];
    track("page.view", { page: path, subjectId: id });
  } catch {
    // never affect the user
  }
};

if (typeof window !== "undefined") {
  // Send what is waiting when the dropshipper switches tab, locks the phone or closes the page.
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") flushActivity();
  });
  window.addEventListener("pagehide", flushActivity);
}
