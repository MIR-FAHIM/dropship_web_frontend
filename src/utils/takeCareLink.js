import { getImpersonation } from "./impersonation";
import { getFromLocalstorage } from "./localstorage.utils";
import { detectSource } from "./marketingSource";
import { postActivity } from "./trackActivity";

/**
 * The Take Care link we send on WhatsApp (/app/take-care).
 *
 *  - Destination: a visitor who must log in first still ends on the form, even if they register,
 *    reset the password, or wait some days for their account to be activated (same browser).
 *  - Visit: counts how far people who came through the link get. Opening Take Care from the panel
 *    menu is not counted. Report: Admin → Nursing.
 */
export const TAKE_CARE_PATH = "/app/take-care";

/** Public page that explains Take Care to people who do not know us yet (ads). */
export const TAKE_CARE_LANDING_PATH = "/take-care";

const DAY_MS = 24 * 60 * 60 * 1000;
const PENDING_KEY = "rb_take_care_pending";
const PENDING_MS = 14 * DAY_MS;
const VISIT_KEY = "rb_take_care_visit";
const VISIT_MS = 7 * DAY_MS;

export const isTakeCarePath = (path) =>
  String(path || "").split(/[?#]/)[0].replace(/\/+$/, "") === TAKE_CARE_PATH;

/** The address carries an ad / campaign tag. Facebook, Google and TikTok add theirs by themselves. */
export const isAdVisit = (search) => {
  const params = new URLSearchParams(search || "");
  return ["src", "fbclid", "gclid", "ttclid", "utm_source", "utm_medium", "utm_campaign"].some((key) => params.has(key));
};

// Where this page load started: Take Care only if the link itself was opened.
let arrivedByLink =
  typeof window !== "undefined" &&
  (isTakeCarePath(window.location.pathname) || window.location.pathname.replace(/\/+$/, "") === TAKE_CARE_LANDING_PATH);
const arrivedFrom = arrivedByLink
  ? detectSource({ pathname: window.location.pathname, search: window.location.search, hostname: window.location.hostname, referrer: document.referrer }).channel
  : undefined;

const read = (key, maxAge) => {
  try {
    const value = JSON.parse(window.localStorage.getItem(key));
    return value && Date.now() - Number(value.at || 0) < maxAge ? value : null;
  } catch {
    return null;
  }
};
const write = (key, value) => {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage blocked: login still works, only the return to the form may be lost
  }
};

/* ---------------------------------------------------------------- destination */

/** Remember to open Take Care after login. Any other page is ignored. */
export const rememberTakeCare = (path = TAKE_CARE_PATH) => {
  if (isTakeCarePath(path)) write(PENDING_KEY, { path, at: Date.now() });
};

/** The Take Care address waiting for this visitor, or null. */
export const pendingTakeCare = () => {
  const path = read(PENDING_KEY, PENDING_MS)?.path;
  return isTakeCarePath(path) ? path : null;
};

export const clearPendingTakeCare = () => {
  try {
    window.localStorage.removeItem(PENDING_KEY);
  } catch {
    // ignore
  }
};

/* ---------------------------------------------------------------- visit steps */

const newVisitorId = () =>
  window.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;

const send = (visit, step) => {
  if (visit.steps.includes(step)) return;
  if (step === "already_submitted" && visit.steps.includes("submitted")) return; // sent during this visit
  write(VISIT_KEY, { ...visit, steps: [...visit.steps, step] });
  postActivity({ action: "take_care_link", step, visitor: visit.id, guest: visit.guest, channel: visit.channel });
};

/** The link was opened (once per page load; a refresh within 7 days is the same visit). */
export const trackTakeCareOpened = () => {
  if (!arrivedByLink) return;
  arrivedByLink = false;
  if (navigator.webdriver) return; // the build saves /take-care in a robot browser: not a visitor
  if (getImpersonation()) return; // an admin inside a dropshipper's panel is not a visitor
  send(
    read(VISIT_KEY, VISIT_MS) || { id: newVisitorId(), at: Date.now(), guest: !getFromLocalstorage("token"), channel: arrivedFrom, steps: [] },
    "opened"
  );
};

/** @param {"logged_in"|"form_started"|"submitted"|"already_submitted"} step */
export const trackTakeCareStep = (step) => {
  const visit = read(VISIT_KEY, VISIT_MS);
  if (visit && Array.isArray(visit.steps) && !getImpersonation()) send(visit, step);
};
