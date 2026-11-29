// Turns the many ways people write a phone number into one standard form (E.164: +23276123456).
// Sierra Leone numbers are +232 followed by 8 digits; local numbers are often written with a leading 0.

export function normalizePhone(raw: string): string | null {
  let s = String(raw ?? "").replace(/[\s().-]/g, "");
  if (s.startsWith("00")) s = "+" + s.slice(2);
  if (/^\+\d{8,15}$/.test(s)) return s.startsWith("+232") && s.length !== 12 ? null : s;
  if (/^232\d{8}$/.test(s)) return "+" + s;
  if (/^0\d{8}$/.test(s)) return "+232" + s.slice(1);
  if (/^\d{8}$/.test(s)) return "+232" + s;
  return null;
}

// Digits only, as wa.me links need: +23276123456 -> 23276123456
export const waDigits = (e164: string) => e164.replace(/\D/g, "");

// A WhatsApp link that opens a chat with the message already typed.
export const waLink = (e164: string, text: string) => `https://wa.me/${waDigits(e164)}?text=${encodeURIComponent(text)}`;
