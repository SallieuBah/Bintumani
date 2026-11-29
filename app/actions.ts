"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { notifyNewApplication, notifyNewInvestor } from "@/lib/notify";
import { repo } from "@/lib/db";
import { DEMO_COOKIE, DEMO_USERS } from "@/lib/db/demo";
import { supabaseServer } from "@/lib/supabase/server";
import { CITIES, INVESTOR_TYPES, SECTORS, STAGES, TICKETS, type Kyc, type MessageKind, type Pipeline, type Repo, type Stage, type Startup } from "@/lib/types";
import { normalizePhone } from "@/lib/phone";
import { kindForPipeline, messageFor, MESSAGE_LABEL } from "@/lib/messages";
import { sendSms, type SendResult } from "@/lib/sms";

const str = (f: FormData, k: string, max: number) => String(f.get(k) ?? "").trim().slice(0, max);
const back = (path: string, msg: string): never => redirect(`${path}${path.includes("?") ? "&" : "?"}error=${encodeURIComponent(msg)}`);
const oneOf = <T extends string>(v: string, list: readonly T[], fallback: T) => (list.includes(v as T) ? (v as T) : fallback);

// Texts a founder and records the attempt in the message log. Never throws.
async function textFounder(r: Repo, s: Startup, kind: MessageKind, phone: string): Promise<SendResult> {
  const to = normalizePhone(phone);
  const res: SendResult = to ? await sendSms(to, messageFor(kind, s)) : { status: "skipped", detail: "No valid phone number" };
  try {
    await r.logMessage({ startupId: s.id, kind, channel: "sms", status: res.status, detail: res.detail });
  } catch (e) {
    console.error("message log:", (e as Error).message);
  }
  return res;
}

export async function applyAction(f: FormData) {
  const r = repo();
  const me = await r.viewer();
  if (!me) redirect("/login?next=/apply");
  if (f.get("agree") !== "yes") back("/apply", "Please tick the box to agree to the Terms of Use and Privacy Policy.");
  const input = {
    name: str(f, "name", 40),
    founderName: str(f, "founderName", 80),
    city: oneOf(str(f, "city", 40), CITIES, "Other"),
    sector: oneOf(str(f, "sector", 40), SECTORS, "Other"),
    stage: oneOf<Stage>(str(f, "stage", 20), STAGES, "Idea"),
    pitch: str(f, "pitch", 400),
    traction: str(f, "traction", 200),
    askUsd: Math.max(0, Math.min(10_000_000, Number(f.get("askUsd")) || 0)),
    phone: str(f, "phone", 30),
  };
  if (input.name.length < 2) back("/apply", "Please give your startup a name.");
  if (input.founderName.length < 2) back("/apply", "Please enter your full name.");
  if (input.pitch.length < 20) back("/apply", "Please describe the problem and your solution in at least 20 characters.");
  const phone = normalizePhone(input.phone);
  if (!phone) back("/apply", "Please enter a WhatsApp number we can reach, for example +232 76 123456 or 076 123456.");
  input.phone = phone!;
  if (input.askUsd < 500) back("/apply", "Please enter the amount you need, at least US$500.");
  let created: Startup | null = null;
  try {
    created = await r.apply(input);
  } catch (e) {
    back("/apply", (e as Error).message);
  }
  after(() => notifyNewApplication({ ...input, email: me.email }).catch((e) => console.error("notify:", e)));
  if (created) {
    const s = created;
    after(() => textFounder(r, s, "received", input.phone));
  }
  revalidatePath("/", "layout");
  redirect("/dashboard?done=applied");
}

export async function investorAction(f: FormData) {
  const r = repo();
  const me = await r.viewer();
  if (!me) redirect("/login?next=/investors");
  const isNew = !me.investor;
  if (isNew && f.get("agree") !== "yes") back("/investors", "Please tick the box to agree to the Terms of Use and Privacy Policy.");
  const orgName = str(f, "orgName", 80);
  if (orgName.length < 2) back("/investors", "Please enter your name or organisation.");
  const details = {
    fullName: str(f, "fullName", 80),
    orgName,
    investorType: oneOf(str(f, "investorType", 40), INVESTOR_TYPES, INVESTOR_TYPES[0]),
    ticket: oneOf(str(f, "ticket", 40), TICKETS, TICKETS[0]),
  };
  try {
    await r.registerInvestor(details);
  } catch (e) {
    back("/investors", (e as Error).message);
  }
  if (isNew) after(() => notifyNewInvestor({ ...details, email: me.email }).catch((e) => console.error("notify:", e)));
  revalidatePath("/", "layout");
  redirect("/dashboard?done=investor");
}

export async function interestAction(f: FormData) {
  const id = str(f, "startupId", 64);
  const r = repo();
  const v = await r.viewer();
  if (!v) redirect(`/login?next=/startups/${encodeURIComponent(id)}`);
  if (v.role === "founder") redirect("/investors");
  try {
    await r.setInterest(id, f.get("on") === "1");
  } catch (e) {
    back(`/startups/${encodeURIComponent(id)}`, (e as Error).message);
  }
  revalidatePath(`/startups/${id}`);
  redirect(`/startups/${encodeURIComponent(id)}`);
}

const SMS_RESULT: Record<SendResult["status"], string> = {
  sent: "Founder texted by SMS.",
  failed: "The SMS could not be sent",
  skipped: "No SMS sent",
};

export async function adminStartupAction(f: FormData) {
  const r = repo();
  const id = str(f, "id", 64);
  const patch: { pipeline?: Pipeline; isPublic?: boolean } = {};
  const p = str(f, "pipeline", 20);
  if (p) patch.pipeline = oneOf<Pipeline>(p, ["applied", "cohort", "demo_day", "funded", "rejected"], "applied");
  const pub = str(f, "isPublic", 5);
  if (pub) patch.isPublic = pub === "1";
  if (patch.pipeline === "rejected") patch.isPublic = false;
  const tell = f.get("notify") === "1";
  let before: Startup | null = null;
  let phone = "";
  try {
    const all = await r.adminStartups();
    const row = all.find((s) => s.id === id);
    if (!row) throw new Error("Startup not found.");
    before = row;
    phone = row.founderPhone;
    await r.adminUpdateStartup(id, patch);
  } catch (e) {
    back("/admin", (e as Error).message);
  }
  let note = "Saved.";
  const s = before!;
  const kind: MessageKind | null =
    patch.pipeline && patch.pipeline !== s.pipeline ? kindForPipeline(patch.pipeline)
    : patch.isPublic === true && !s.isPublic ? "listed"
    : null;
  if (kind && tell) {
    const res = await textFounder(r, s, kind, phone);
    note = `Saved: ${MESSAGE_LABEL[kind]}. ${res.status === "sent" ? SMS_RESULT.sent : `${SMS_RESULT[res.status]} (${res.detail}). Use the WhatsApp button to tell the founder.`}`;
  } else if (kind) {
    note = `Saved: ${MESSAGE_LABEL[kind]}. Founder not texted.`;
  }
  revalidatePath("/", "layout");
  redirect(`/admin?ok=${encodeURIComponent(note)}#s-${encodeURIComponent(id)}`);
}

export async function adminKycAction(f: FormData) {
  try {
    await repo().adminSetKyc(str(f, "id", 64), oneOf<Kyc>(str(f, "kyc", 10), ["pending", "verified", "rejected"], "pending"));
  } catch (e) {
    back("/admin", (e as Error).message);
  }
  revalidatePath("/admin");
  redirect("/admin#investors");
}

const safeNext = (n: string) => (n.startsWith("/") && !n.startsWith("//") ? n : "/dashboard");

export async function demoLoginAction(f: FormData) {
  const who = oneOf(str(f, "who", 20), DEMO_USERS, "founder");
  (await cookies()).set(DEMO_COOKIE, who, { httpOnly: true, sameSite: "lax", path: "/" });
  redirect(safeNext(str(f, "next", 200)));
}

export async function emailLoginAction(f: FormData) {
  const email = str(f, "email", 120);
  const next = safeNext(str(f, "next", 200));
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) back(`/login?next=${encodeURIComponent(next)}`, "Please enter a valid email address.");
  const sb = await supabaseServer();
  const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const { error } = await sb.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: `${site}/auth/callback?next=${encodeURIComponent(next)}` },
  });
  if (error) back(`/login?next=${encodeURIComponent(next)}`, error.message);
  redirect(`/login?sent=1&next=${encodeURIComponent(next)}`);
}

export async function signOutAction() {
  if (repo().mode === "demo") (await cookies()).delete(DEMO_COOKIE);
  else await (await supabaseServer()).auth.signOut();
  redirect("/");
}
