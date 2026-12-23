const BANGLA_DIGITS = "০১২৩৪৫৬৭৮৯";

/**
 * What was typed in "email or mobile number", as the login API wants it.
 * Accepts +880 / 880 / spaces / dashes / Bangla digits. Returns null when it is neither.
 *
 * @returns {{email: string} | {phone: string} | null}
 */
export const parseLoginIdentifier = (value) => {
  const text = String(value || "").trim();
  if (text.includes("@")) return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text) ? { email: text } : null;

  const digits = text.replace(/[০-৯]/g, (d) => BANGLA_DIGITS.indexOf(d)).replace(/[\s\-().+]/g, "");
  const match = digits.match(/^(?:00)?(?:880|88|0)?0?(1[3-9]\d{8})$/);
  return match ? { phone: `0${match[1]}` } : null;
};
