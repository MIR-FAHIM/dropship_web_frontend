import { EMPTY_ANSWERS } from "./takeCare.constants";

/** Unfinished Take Care answers, kept on this device per account until the form is sent. */
const PREFIX = "rb_take_care_draft_";
const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;
const LAST_STEP = 2;

// Only values of the kind the form uses: a damaged or older draft must never break the page.
const usable = (key, value) => {
  if (key === "facebook_page_links") return Array.isArray(value) && value.length > 0 && value.every((l) => typeof l === "string");
  if (EMPTY_ANSWERS[key] === null) return value === null || typeof value === "boolean";
  return typeof value === "string" || typeof value === "number";
};

export const readTakeCareDraft = (key) => {
  if (!key) return null;
  try {
    const saved = JSON.parse(window.localStorage.getItem(PREFIX + key));
    if (!saved?.answers || Date.now() - Number(saved.at || 0) > MAX_AGE_MS) return null;
    const answers = Object.fromEntries(Object.keys(EMPTY_ANSWERS).filter((k) => usable(k, saved.answers[k])).map((k) => [k, saved.answers[k]]));
    return { answers, step: Math.min(LAST_STEP, Math.max(0, Math.trunc(Number(saved.step)) || 0)) };
  } catch {
    return null;
  }
};

export const saveTakeCareDraft = (key, answers, step) => {
  if (!key) return;
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify({ answers, step, at: Date.now() }));
  } catch {
    // storage full or blocked: the form still works, only without a saved draft
  }
};

export const clearTakeCareDraft = (key) => {
  if (!key) return;
  try {
    window.localStorage.removeItem(PREFIX + key);
  } catch {
    // ignore
  }
};
