import { BRAND, usd } from "./brand";

// Sends the programme team a plain-text email when something needs attention.
// Uses Resend (resend.com). Without RESEND_API_KEY and ADMIN_NOTIFY_EMAIL set, it does nothing.
// Plain text only, so nothing an applicant types can become a link or markup in the email.

const API = process.env.RESEND_API_URL || "https://api.resend.com/emails";

function clean(v: string, max = 400) {
  return String(v ?? "").replace(/[\r\n\t]+/g, " ").replace(/[\u0000-\u001f\u007f]/g, "").slice(0, max);
}

async function send(subject: string, lines: string[]) {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.ADMIN_NOTIFY_EMAIL;
  if (!key || !to) return { sent: false, reason: "not configured" };
  const from = process.env.NOTIFY_FROM || `${BRAND.name} <onboarding@resend.dev>`;
  const res = await fetch(API, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: to.split(",").map((s) => s.trim()).filter(Boolean),
      subject: clean(subject, 150),
      text: lines.join("\n"),
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) {
    console.error(`notify: email failed with HTTP ${res.status}`);
    return { sent: false, reason: `HTTP ${res.status}` };
  }
  return { sent: true };
}

const site = () => process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export async function notifyNewApplication(a: {
  name: string; founderName: string; city: string; sector: string; stage: string;
  pitch: string; traction: string; askUsd: number; phone: string; email: string;
}) {
  return send(`New application: ${clean(a.name, 40)} (${clean(a.sector, 40)}, ${clean(a.city, 40)})`, [
    `A new startup has applied to ${BRAND.name}.`,
    "",
    `Startup:   ${clean(a.name, 40)}`,
    `Founder:   ${clean(a.founderName, 80)}`,
    `City:      ${clean(a.city, 40)}`,
    `Sector:    ${clean(a.sector, 40)}`,
    `Stage:     ${clean(a.stage, 20)}`,
    `Needs:     ${usd(a.askUsd)}`,
    `WhatsApp:  ${clean(a.phone, 30)}`,
    `Email:     ${clean(a.email, 120)}`,
    "",
    `Pitch: ${clean(a.pitch)}`,
    `Proof so far: ${clean(a.traction, 200) || "none given"}`,
    "",
    `Review it: ${site()}/admin`,
  ]);
}

export async function notifyNewInvestor(i: { orgName: string; fullName: string; investorType: string; ticket: string; email: string }) {
  return send(`New investor: ${clean(i.orgName, 80)}`, [
    `An investor has joined the ${BRAND.name} network. Their identity check is pending.`,
    "",
    `Name:          ${clean(i.fullName, 80) || "not given"}`,
    `Organisation:  ${clean(i.orgName, 80)}`,
    `Invests as:    ${clean(i.investorType, 40)}`,
    `Amount:        ${clean(i.ticket, 40)}`,
    `Email:         ${clean(i.email, 120)}`,
    "",
    `Verify them: ${site()}/admin#investors`,
  ]);
}
