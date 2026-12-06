/**
 * Facebook (Meta) Pixel for reseller product landing pages.
 *
 * The reseller saves only their numeric Pixel ID; the script is built here, never from reseller input.
 * Loaded only on public product pages (/store/product/:slug), never inside the panels.
 */

const PIXEL_ID_RE = /^\d{10,20}$/;
const AD_PARAMS = ["fbclid", "utm_source", "utm_medium", "utm_campaign", "utm_content"];
const AD_STORAGE_KEY = "rb_ad_click";

export const isValidPixelId = (id) => PIXEL_ID_RE.test(String(id || "").trim());

const initialised = new Set();

/** Meta's standard loader (fbevents.js), written out instead of pasted HTML. */
const ensureFbq = () => {
  if (typeof window === "undefined") return null;
  if (window.fbq) return window.fbq;

  const fbq = function fbqProxy(...args) {
    if (fbq.callMethod) fbq.callMethod(...args);
    else fbq.queue.push(args);
  };
  if (!window._fbq) window._fbq = fbq;
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = "2.0";
  fbq.queue = [];
  // This is a single-page app: don't let the Pixel fire PageView on every in-app route change.
  fbq.disablePushState = true;
  window.fbq = fbq;

  const script = document.createElement("script");
  script.async = true;
  script.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.appendChild(script);
  return fbq;
};

/** Load + init the reseller's Pixel once and send PageView. Returns true when the Pixel is active. */
export const initPixel = (pixelId) => {
  const id = String(pixelId || "").trim();
  if (!isValidPixelId(id)) return false;
  const fbq = ensureFbq();
  if (!fbq) return false;
  if (!initialised.has(id)) {
    initialised.add(id);
    fbq("init", id);
    fbq("trackSingle", id, "PageView");
  }
  return true;
};

/**
 * Send a standard event to this reseller's Pixel only (trackSingle), so another Pixel
 * on the same browser tab never gets this shop's events.
 */
export const trackPixel = (pixelId, event, params = {}, eventId) => {
  const id = String(pixelId || "").trim();
  if (!isValidPixelId(id) || !initialised.has(id) || typeof window === "undefined" || !window.fbq) return;
  if (eventId) window.fbq("trackSingle", id, event, params, { eventID: String(eventId) });
  else window.fbq("trackSingle", id, event, params);
};

/**
 * What the server needs to send the same order to Meta (Conversions API): the Pixel's _fbp / _fbc
 * cookies and this page's link. Sent with the order; never shown to the reseller.
 */
export const metaBrowserInfo = () => {
  if (typeof document === "undefined") return {};
  const cookie = (name) => {
    const hit = document.cookie.split("; ").find((c) => c.startsWith(`${name}=`));
    return hit ? decodeURIComponent(hit.slice(name.length + 1)).slice(0, 500) : undefined;
  };
  return {
    fbp: cookie("_fbp"),
    fbc: cookie("_fbc"),
    page_url: window.location.href.slice(0, 500),
  };
};

/**
 * Ad click info (fbclid + UTM) from the URL, remembered for this browser tab so a refresh
 * or a second visit to the page in the same tab still credits the ad.
 */
export const captureAdParams = () => {
  if (typeof window === "undefined") return {};
  let saved = {};
  try {
    saved = JSON.parse(window.sessionStorage.getItem(AD_STORAGE_KEY) || "{}") || {};
  } catch {
    saved = {};
  }

  const query = new URLSearchParams(window.location.search);
  const fresh = {};
  AD_PARAMS.forEach((key) => {
    const value = query.get(key);
    if (value) fresh[key] = value.slice(0, key === "fbclid" ? 500 : 150);
  });

  // A new ad click replaces the old one as a whole; otherwise keep what we had.
  const result = Object.keys(fresh).length ? fresh : saved;
  try {
    window.sessionStorage.setItem(AD_STORAGE_KEY, JSON.stringify(result));
  } catch {
    /* private mode: ignore */
  }
  return result;
};
