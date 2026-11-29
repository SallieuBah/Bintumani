import { BRAND, fmtDate } from "./brand";
import type { MessageKind, Pipeline, Startup } from "./types";
export type { MessageKind };

// The short updates founders receive by SMS or WhatsApp. Written to fit one SMS (160 plain
// characters) for typical names, with plain ASCII punctuation so phones never split them oddly.


export const MESSAGE_LABEL: Record<MessageKind, string> = {
  received: "Application received",
  cohort: "Selected for the cohort",
  demo_day: "Going to Demo Day",
  funded: "Funded",
  rejected: "Not selected",
  listed: "Listed for investors",
};

const tidy = (v: string, max: number) =>
  String(v ?? "")
    .replace(/[\u0000-\u001f\u007f]+/g, " ")
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);

const site = () => (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
const short = (iso: string) => fmtDate(iso).replace(/ \d{4}$/, "");

export function messageFor(kind: MessageKind, s: Pick<Startup, "id" | "name" | "founderName">): string {
  const first = tidy(s.founderName, 40).split(" ")[0] || "there";
  const name = tidy(s.name, 40);
  const b = BRAND.name;
  switch (kind) {
    case "received":
      return `${b}: Thanks ${first}! We received ${name}'s application. We reply within 2 weeks. Track it: ${site()}/dashboard`;
    case "cohort":
      return `${b}: Congratulations ${first}! ${name} is selected for Cohort 1. Training starts ${short(BRAND.cohortStart)}. We will WhatsApp you the details.`;
    case "demo_day":
      return `${b}: Well done ${first}! ${name} will pitch at Demo Day on ${short(BRAND.demoDay)}. We will share the preparation plan soon.`;
    case "funded":
      return `${b}: Congratulations ${first}! ${name} has reached the summit: funded. The whole team is proud of you.`;
    case "rejected":
      return `${b}: Thank you for applying, ${first}. ${name} was not selected this time. Keep building and apply again for the next cohort.`;
    case "listed":
      return `${b}: ${name} is now listed for investors to see: ${site()}/startups/${s.id}`;
  }
}

// Which message a stage change sends. Moving back to "applied" sends nothing.
export const kindForPipeline = (p: Pipeline): MessageKind | null =>
  p === "cohort" ? "cohort" : p === "demo_day" ? "demo_day" : p === "funded" ? "funded" : p === "rejected" ? "rejected" : null;
