import { baseUrl } from "../../config";
import { getFromLocalstorage } from "./localstorage.utils";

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

/**
 * Tell the API that someone contacted ResellerBrain (WhatsApp / call / email / contact form),
 * for the admin activity report.
 *
 * channel: "whatsapp" | "call" | "email" | "contact_form" | "messenger"
 */
export const trackContactClick = (channel) =>
  postActivity({ action: "contact_click", channel, page: window.location.pathname });
