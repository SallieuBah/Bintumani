import { NextResponse, type NextRequest } from "next/server";
import { repo } from "@/lib/db";
import { messageFor } from "@/lib/messages";
import { normalizePhone, waLink } from "@/lib/phone";
import type { MessageKind } from "@/lib/types";

const KINDS: MessageKind[] = ["received", "cohort", "demo_day", "funded", "rejected", "listed"];

// Admin "WhatsApp" button: records the update in the message log, then opens WhatsApp with the
// message already typed. A POST from our own form only (sign-in cookies are not sent cross-site).
export async function POST(request: NextRequest) {
  const back = (msg: string) => NextResponse.redirect(new URL(`/admin?error=${encodeURIComponent(msg)}`, request.url), 303);
  const f = await request.formData();
  const id = String(f.get("id") ?? "").slice(0, 64);
  const kind = String(f.get("kind") ?? "") as MessageKind;
  if (!KINDS.includes(kind)) return back("Unknown message type.");
  const r = repo();
  const me = await r.viewer();
  if (me?.role !== "admin") return back("Only the programme team can send updates.");
  const s = (await r.adminStartups()).find((x) => x.id === id);
  if (!s) return back("Startup not found.");
  const to = normalizePhone(s.founderPhone);
  if (!to) return back(`${s.name} has no valid WhatsApp number on file.`);
  try {
    await r.logMessage({ startupId: s.id, kind, channel: "whatsapp", status: "opened", detail: "Opened in WhatsApp by the team" });
  } catch (e) {
    console.error("message log:", (e as Error).message);
  }
  return NextResponse.redirect(waLink(to, messageFor(kind, s)), 303);
}
