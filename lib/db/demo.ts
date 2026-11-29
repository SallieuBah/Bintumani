import { cookies } from "next/headers";
import type { AdminInvestor, AdminStartup, Repo, Startup, Viewer, InvestorProfile, Kyc, MessageLog } from "../types";

// Demo mode: used when no Supabase keys are set. Data lives in server memory and
// resets on restart. A cookie picks which sample person you are.

export const DEMO_COOKIE = "demo_user";
export const DEMO_USERS = ["founder", "investor", "admin"] as const;

type Person = { id: string; email: string; fullName: string; phone: string; role: Viewer["role"]; investor: InvestorProfile | null };

type Store = { people: Map<string, Person>; startups: Startup[]; interests: Set<string>; messages: MessageLog[] };

const sample = (o: Partial<Startup> & Pick<Startup, "id" | "name" | "founderName" | "city" | "sector" | "stage" | "pitch" | "traction" | "askUsd" | "pipeline">): Startup => ({
  ownerId: "sample-owner",
  isPublic: o.pipeline !== "applied",
  createdAt: "2026-10-01T09:00:00Z",
  ...o,
});

function seed(): Store {
  const people = new Map<string, Person>([
    ["demo-founder", { id: "demo-founder", email: "founder@example.com", fullName: "Demo Founder", phone: "+232 76 555010", role: "founder", investor: null }],
    ["demo-investor", { id: "demo-investor", email: "investor@example.com", fullName: "Demo Investor", phone: "", role: "investor", investor: { orgName: "Diaspora Angels Network", investorType: "Diaspora angel", ticket: "US$10k to 50k", kyc: "verified" } }],
    ["demo-admin", { id: "demo-admin", email: "admin@example.com", fullName: "Programme Manager", phone: "", role: "admin", investor: null }],
    ["sample-owner", { id: "sample-owner", email: "", fullName: "Sample founders", phone: "+232 76 555099", role: "founder", investor: null }],
  ]);
  const startups: Startup[] = [
    sample({ id: "agrolink", name: "AgroLink", founderName: "Fatmata K.", city: "Bo", sector: "Agritech", stage: "Pre-seed", askUsd: 40000, pipeline: "cohort", pitch: "Rice and cassava farmers lose up to a third of their harvest value to middlemen. AgroLink lets them list produce by SMS and sell straight to Freetown buyers.", traction: "420 farmers listed, 60 buyers" }),
    sample({ id: "paykeke", name: "PayKeke", founderName: "Ibrahim S.", city: "Freetown", sector: "Fintech", stage: "Seed", askUsd: 120000, pipeline: "funded", pitch: "Keke and okada fleet owners cannot track daily payments from riders. PayKeke collects by mobile money and shows each owner a daily ledger.", traction: "1,100 riders, US$3,800 monthly revenue" }),
    sample({ id: "clinicq", name: "ClinicQ", founderName: "Aminata B.", city: "Makeni", sector: "Health", stage: "Pre-seed", askUsd: 25000, pipeline: "demo_day", pitch: "Patients wait half a day at clinics. ClinicQ books a slot by USSD on any phone and sends an SMS when it is their turn.", traction: "Pilot in 3 clinics" }),
    sample({ id: "solarsaa", name: "SolarSaa", founderName: "Mohamed T.", city: "Kenema", sector: "Energy", stage: "Seed", askUsd: 200000, pipeline: "demo_day", pitch: "Shops spend heavily on generator fuel. SolarSaa rents solar kits that are paid for daily by mobile money.", traction: "310 kits installed, 94% repayment" }),
    sample({ id: "learnkrio", name: "LearnKrio", founderName: "Hawa C.", city: "Freetown", sector: "Edtech", stage: "Idea", askUsd: 15000, pipeline: "cohort", pitch: "Students preparing for BECE and WASSCE lack revision material. LearnKrio sends daily practice questions in English and Krio, offline first.", traction: "2,000 students on a WhatsApp channel" }),
    sample({ id: "fishcold", name: "FishCold", founderName: "Abu J.", city: "Other", sector: "Agritech", stage: "Pre-seed", askUsd: 60000, pipeline: "cohort", pitch: "Fisherfolk sell their catch cheap before it spoils. FishCold runs solar cold rooms at landing sites and charges per crate.", traction: "1 cold room, 85 paying fishers" }),
    sample({ id: "ridebox", name: "RideBox", founderName: "Kadiatu M.", city: "Freetown", sector: "Logistics", stage: "Seed", askUsd: 90000, pipeline: "funded", pitch: "Small online sellers have no reliable delivery. RideBox routes parcels through vetted okada riders with cash or mobile money on delivery.", traction: "9,000 deliveries in 6 months" }),
    sample({ id: "salonesound", name: "SaloneSound", founderName: "Osman F.", city: "Freetown", sector: "Creative", stage: "Idea", askUsd: 10000, pipeline: "applied", pitch: "Local artists earn little from streaming. SaloneSound sells songs and show tickets for airtime and mobile money.", traction: "35 artists signed up" }),
  ];
  // DEMO_EMPTY=1 starts with no startups, to preview what a brand-new site looks like.
  if (process.env.DEMO_EMPTY === "1") return { people, startups: [], interests: new Set<string>(), messages: [] };
  return { people, startups, interests: new Set(["demo-investor|clinicq"]), messages: [] };
}

const g = globalThis as unknown as { __demoStore?: Store };
const store = () => (g.__demoStore ??= seed());

const key = (inv: string, s: string) => `${inv}|${s}`;
const countFor = (id: string) => [...store().interests].filter((k) => k.endsWith(`|${id}`)).length;

export function demoRepo(): Repo {
  const me = async (): Promise<Person | null> => {
    const c = (await cookies()).get(DEMO_COOKIE)?.value;
    return c ? store().people.get(`demo-${c}`) ?? null : null;
  };
  const need = async (role?: Viewer["role"]) => {
    const p = await me();
    if (!p) throw new Error("Please sign in first.");
    if (role && p.role !== role && p.role !== "admin") throw new Error("You do not have access to this.");
    return p;
  };
  const canSee = (s: Startup, p: Person | null) => s.isPublic || (p && (p.id === s.ownerId || p.role === "admin"));

  return {
    mode: "demo",
    async viewer() {
      const p = await me();
      return p ? { ...p } : null;
    },
    async publicStartups() {
      return store().startups.filter((s) => s.isPublic);
    },
    async startup(id) {
      const p = await me();
      const s = store().startups.find((x) => x.id === id);
      return s && canSee(s, p) ? s : null;
    },
    async myStartups() {
      const p = await me();
      return p ? store().startups.filter((s) => s.ownerId === p.id) : [];
    },
    async apply(input) {
      const p = await need();
      p.phone = input.phone;
      const s: Startup = {
        id: `app-${Date.now().toString(36)}`,
        ownerId: p.id,
        name: input.name, founderName: input.founderName, city: input.city, sector: input.sector,
        stage: input.stage, pitch: input.pitch, traction: input.traction, askUsd: input.askUsd,
        pipeline: "applied", isPublic: false, createdAt: new Date().toISOString(),
      };
      store().startups.push(s);
      return s;
    },
    async registerInvestor(input) {
      const p = await need();
      if (input.fullName) p.fullName = input.fullName;
      p.investor = { orgName: input.orgName, investorType: input.investorType, ticket: input.ticket, kyc: p.investor?.kyc ?? "pending" };
      if (p.role === "founder") p.role = "investor";
    },
    async myInterests() {
      const p = await me();
      if (!p) return [];
      return [...store().interests].filter((k) => k.startsWith(`${p.id}|`)).map((k) => k.split("|")[1]);
    },
    async setInterest(startupId, on) {
      const p = await need("investor");
      const s = store().startups.find((x) => x.id === startupId);
      if (!s?.isPublic) throw new Error("Startup not found.");
      if (on) store().interests.add(key(p.id, startupId));
      else store().interests.delete(key(p.id, startupId));
    },
    async interestCount(startupId) {
      const p = await me();
      const s = store().startups.find((x) => x.id === startupId);
      if (!p || !s || (p.id !== s.ownerId && p.role !== "admin")) return 0;
      return countFor(startupId);
    },
    async adminStartups(): Promise<AdminStartup[]> {
      await need("admin");
      return store().startups.map((s) => ({ ...s, founderPhone: store().people.get(s.ownerId)?.phone ?? "", interestCount: countFor(s.id) }));
    },
    async adminUpdateStartup(id, patch) {
      await need("admin");
      const s = store().startups.find((x) => x.id === id);
      if (!s) throw new Error("Startup not found.");
      Object.assign(s, patch);
    },
    async adminInvestors(): Promise<AdminInvestor[]> {
      await need("admin");
      return [...store().people.values()]
        .filter((p) => p.investor)
        .map((p) => ({ ...p.investor!, id: p.id, fullName: p.fullName, email: p.email, interestCount: [...store().interests].filter((k) => k.startsWith(`${p.id}|`)).length }));
    },
    async adminSetKyc(id, kyc: Kyc) {
      await need("admin");
      const p = store().people.get(id);
      if (p?.investor) p.investor.kyc = kyc;
    },
    async logMessage(m) {
      const p = await need();
      const s = store().startups.find((x) => x.id === m.startupId);
      if (!s) throw new Error("Startup not found.");
      const allowed = p.role === "admin" || (m.kind === "received" && s.ownerId === p.id);
      if (!allowed) throw new Error("You do not have access to this.");
      store().messages.unshift({ ...m, id: `msg-${Date.now().toString(36)}-${store().messages.length}`, createdAt: new Date().toISOString() });
    },
    async messages() {
      const p = await me();
      if (!p) return [];
      const mine = new Set(store().startups.filter((s) => s.ownerId === p.id).map((s) => s.id));
      return store().messages.filter((m) => p.role === "admin" || mine.has(m.startupId));
    },
  };
}
