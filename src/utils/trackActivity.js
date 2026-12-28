import { baseUrl } from "../../config";
import { getFromLocalstorage } from "./localstorage.utils";
import { getImpersonation } from "./impersonation";

/** POST /activity/track, with or without a login. Fire-and-forget: never throws, never waits. */
export const postActivity = (body) => {
  try {
    const token = getFromLocalstorage("token");
    fetch(`${baseUrl}/api/activity/track`, {
      method: "POST",
      keepalive: true, // still sent when the click opens wa.me / tel: and leaves the page
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(body),
    }).catch(() => {});
  } catch {
    // tracking must never affect the user
  }
};

const VISIT_KEY = "rb_site_visit";

/**
 * Someone without a login opened the website: sent once per browser per day, with a random id
 * (no name, no phone). Admin activity report, "visitors".
 */
export const trackSiteVisit = () => {
  try {
    if (getFromLocalstorage("token") || navigator.webdriver) return;
    if (window.location.pathname.startsWith("/admin")) return;
    const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());
    let saved = null;
    try {
      saved = JSON.parse(window.localStorage.getItem(VISIT_KEY));
    } catch {
      // damaged value: start again
    }
    if (saved?.day === today) return;
    const id = saved?.id || window.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
    window.localStorage.setItem(VISIT_KEY, JSON.stringify({ id, day: today })); // storage blocked: not counted at all
    postActivity({ action: "site_visit", visitor: id, page: window.location.pathname });
  } catch {
    // tracking must never affect the visitor
  }
};

const PANEL_GAP_MS = 5 * 60 * 1000; // same page again within 5 minutes is not counted
const lastPanelPage = new Map();

/** A marketer or supplier opened a page of their panel (dropshipper pages: activityTracker.js). */
export const trackPanelPage = (pathname) => {
  const now = Date.now();
  if (getImpersonation() || now - (lastPanelPage.get(pathname) || 0) < PANEL_GAP_MS) return;
  lastPanelPage.set(pathname, now);
  postActivity({ action: "panel_page", page: pathname });
};

/**
 * Tell the API that someone contacted ResellerBrain (WhatsApp / call / email / contact form),
 * for the admin activity report.
 *
 * channel: "whatsapp" | "call" | "email" | "contact_form" | "messenger"
 */
export const trackContactClick = (channel) =>
  postActivity({ action: "contact_click", channel, page: window.location.pathname });
