/**
 * "Remember me" for the login form.
 *
 * The email and the "I agree to the policy" tick are kept in localStorage. The password is
 * NEVER stored by the app: it goes to the browser's own password manager (Chrome/Edge
 * Credential Management API), which keeps it encrypted and fills it back in on the next
 * visit. Browsers without that API still save it through the normal "Save password?" prompt,
 * because the form fields use autocomplete="username" / "current-password".
 */

const REMEMBER_KEY = "rememberMe";
const EMAIL_KEY = "rememberedEmail";
const POLICY_KEY = "rememberedPolicyAgreed";

const safeGet = (key) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
const safeSet = (key, value) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* private mode */
  }
};
const safeRemove = (key) => {
  try {
    localStorage.removeItem(key);
  } catch {
    /* private mode */
  }
};

export const getRememberMe = () => safeGet(REMEMBER_KEY) !== "false";
export const getRememberedEmail = () => (getRememberMe() ? safeGet(EMAIL_KEY) || "" : "");
export const getRememberedPolicyAgreed = () => getRememberMe() && safeGet(POLICY_KEY) === "true";

const supportsPasswordCredential = () =>
  typeof window !== "undefined" && "PasswordCredential" in window && navigator.credentials?.store;

/** After a successful login. */
export const rememberLogin = async ({ remember, email, password }) => {
  if (!remember) {
    safeSet(REMEMBER_KEY, "false");
    safeRemove(EMAIL_KEY);
    safeRemove(POLICY_KEY);
    return;
  }
  safeSet(REMEMBER_KEY, "true");
  safeSet(EMAIL_KEY, email);
  safeSet(POLICY_KEY, "true");

  // Hand the password to the browser's password manager (shows "Save password?").
  if (supportsPasswordCredential() && email && password) {
    try {
      const credential = new window.PasswordCredential({ id: email, password, name: email });
      await navigator.credentials.store(credential);
    } catch {
      /* the user may decline, or the browser may block it: the normal form autofill still works */
    }
  }
};

/** On the login page: ask the browser for a saved login for this site (no prompt if none). */
export const loadSavedLogin = async () => {
  if (!getRememberMe() || !supportsPasswordCredential() || !navigator.credentials?.get) return null;
  try {
    const credential = await navigator.credentials.get({ password: true, mediation: "optional" });
    if (credential?.type === "password" && credential.id) {
      return { email: credential.id, password: credential.password || "" };
    }
  } catch {
    /* not available */
  }
  return null;
};
