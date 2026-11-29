// Sends an SMS through Twilio. Does nothing unless TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN and
// a sender (TWILIO_MESSAGING_SERVICE_SID or TWILIO_FROM) are set.

export type SendResult = { status: "sent" | "failed" | "skipped"; detail: string };

export const smsConfigured = () =>
  Boolean(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && (process.env.TWILIO_MESSAGING_SERVICE_SID || process.env.TWILIO_FROM));

export async function sendSms(to: string, body: string): Promise<SendResult> {
  if (!smsConfigured()) return { status: "skipped", detail: "SMS is not set up" };
  const sid = process.env.TWILIO_ACCOUNT_SID!;
  const base = process.env.TWILIO_API_URL || "https://api.twilio.com";
  const form = new URLSearchParams({ To: to, Body: body });
  if (process.env.TWILIO_MESSAGING_SERVICE_SID) form.set("MessagingServiceSid", process.env.TWILIO_MESSAGING_SERVICE_SID);
  else form.set("From", process.env.TWILIO_FROM!);
  try {
    const res = await fetch(`${base}/2010-04-01/Accounts/${encodeURIComponent(sid)}/Messages.json`, {
      method: "POST",
      headers: {
        Authorization: "Basic " + Buffer.from(`${sid}:${process.env.TWILIO_AUTH_TOKEN}`).toString("base64"),
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: form,
      signal: AbortSignal.timeout(10_000),
    });
    if (res.ok) return { status: "sent", detail: "SMS sent" };
    let why = `HTTP ${res.status}`;
    try {
      const j = (await res.json()) as { message?: string };
      if (j.message) why += `: ${String(j.message).slice(0, 160)}`;
    } catch {}
    return { status: "failed", detail: why };
  } catch (e) {
    return { status: "failed", detail: (e as Error).name === "TimeoutError" ? "SMS service did not answer" : "Could not reach SMS service" };
  }
}
