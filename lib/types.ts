export type Role = "founder" | "investor" | "admin";
export type Pipeline = "applied" | "cohort" | "demo_day" | "funded" | "rejected";
export type Stage = "Idea" | "Pre-seed" | "Seed";
export type Kyc = "pending" | "verified" | "rejected";
export type MessageKind = "received" | "cohort" | "demo_day" | "funded" | "rejected" | "listed";
export type MessageLog = {
  id: string;
  startupId: string;
  kind: MessageKind;
  channel: "sms" | "whatsapp";
  status: "sent" | "failed" | "skipped" | "opened";
  detail: string;
  createdAt: string;
};

export const PIPELINE: { key: Exclude<Pipeline, "rejected">; label: string }[] = [
  { key: "applied", label: "Apply" },
  { key: "cohort", label: "Cohort" },
  { key: "demo_day", label: "Demo day" },
  { key: "funded", label: "Funded" },
];
export const PIPELINE_LABEL: Record<Pipeline, string> = {
  applied: "Applied",
  cohort: "In cohort",
  demo_day: "Demo day",
  funded: "Funded",
  rejected: "Not selected",
};
export const STAGES: Stage[] = ["Idea", "Pre-seed", "Seed"];
export const SECTORS = ["Agritech", "Fintech", "Health", "Energy", "Edtech", "Logistics", "Creative", "Other"];
export const CITIES = ["Freetown", "Bo", "Kenema", "Makeni", "Koidu", "Port Loko", "Kabala", "Other"];
export const INVESTOR_TYPES = ["Angel (local)", "Diaspora angel", "VC fund", "Corporate / bank", "Development partner"];
export const TICKETS = ["US$1k to 10k", "US$10k to 50k", "US$50k to 250k", "Over US$250k"];

export type Startup = {
  id: string;
  ownerId: string;
  name: string;
  founderName: string;
  city: string;
  sector: string;
  stage: Stage;
  pitch: string;
  traction: string;
  askUsd: number;
  pipeline: Pipeline;
  isPublic: boolean;
  createdAt: string;
};

export type InvestorProfile = { orgName: string; investorType: string; ticket: string; kyc: Kyc };

export type Viewer = {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  role: Role;
  investor: InvestorProfile | null;
};

export type ApplicationInput = Pick<
  Startup,
  "name" | "founderName" | "city" | "sector" | "stage" | "pitch" | "traction" | "askUsd"
> & { phone: string };

export type AdminStartup = Startup & { founderPhone: string; interestCount: number };
export type AdminInvestor = InvestorProfile & { id: string; fullName: string; email: string; interestCount: number };

export interface Repo {
  mode: "demo" | "supabase";
  viewer(): Promise<Viewer | null>;
  publicStartups(): Promise<Startup[]>;
  startup(id: string): Promise<Startup | null>;
  myStartups(): Promise<Startup[]>;
  apply(input: ApplicationInput): Promise<Startup>;
  registerInvestor(input: { fullName: string; orgName: string; investorType: string; ticket: string }): Promise<void>;
  myInterests(): Promise<string[]>;
  setInterest(startupId: string, on: boolean): Promise<void>;
  interestCount(startupId: string): Promise<number>;
  adminStartups(): Promise<AdminStartup[]>;
  adminUpdateStartup(id: string, patch: { pipeline?: Pipeline; isPublic?: boolean }): Promise<void>;
  adminInvestors(): Promise<AdminInvestor[]>;
  adminSetKyc(id: string, kyc: Kyc): Promise<void>;
  logMessage(m: Omit<MessageLog, "id" | "createdAt">): Promise<void>;
  messages(): Promise<MessageLog[]>;
}
