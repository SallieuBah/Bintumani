import type { AdminInvestor, AdminStartup, MessageLog, Repo, Startup, Viewer } from "../types";
import { supabaseServer } from "../supabase/server";

type Row = {
  id: string; owner_id: string; name: string; founder_name: string; city: string; sector: string;
  stage: Startup["stage"]; pitch: string; traction: string; ask_usd: number;
  pipeline: Startup["pipeline"]; is_public: boolean; created_at: string;
};

const toStartup = (r: Row): Startup => ({
  id: r.id, ownerId: r.owner_id, name: r.name, founderName: r.founder_name, city: r.city,
  sector: r.sector, stage: r.stage, pitch: r.pitch, traction: r.traction, askUsd: r.ask_usd,
  pipeline: r.pipeline, isPublic: r.is_public, createdAt: r.created_at,
});

const COLS = "id,owner_id,name,founder_name,city,sector,stage,pitch,traction,ask_usd,pipeline,is_public,created_at";

function check<T>(res: { data: T; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data;
}

export function supabaseRepo(): Repo {
  const uid = async () => {
    const sb = await supabaseServer();
    const { data } = await sb.auth.getUser();
    if (!data.user) throw new Error("Please sign in first.");
    return { sb, id: data.user.id };
  };

  return {
    mode: "supabase",
    async viewer(): Promise<Viewer | null> {
      const sb = await supabaseServer();
      const { data } = await sb.auth.getUser();
      if (!data.user) return null;
      const { data: p } = await sb.from("profiles").select("full_name,phone,role").eq("id", data.user.id).maybeSingle();
      const { data: inv } = await sb.from("investor_profiles").select("org_name,investor_type,ticket,kyc").eq("id", data.user.id).maybeSingle();
      return {
        id: data.user.id,
        email: data.user.email ?? "",
        fullName: p?.full_name ?? "",
        phone: p?.phone ?? "",
        role: p?.role ?? "founder",
        investor: inv ? { orgName: inv.org_name, investorType: inv.investor_type, ticket: inv.ticket, kyc: inv.kyc } : null,
      };
    },
    async publicStartups() {
      const sb = await supabaseServer();
      const rows = check(await sb.from("startups").select(COLS).eq("is_public", true).order("created_at", { ascending: false }));
      return (rows as Row[]).map(toStartup);
    },
    async startup(id) {
      const sb = await supabaseServer();
      const { data } = await sb.from("startups").select(COLS).eq("id", id).maybeSingle();
      return data ? toStartup(data as Row) : null;
    },
    async myStartups() {
      const sb = await supabaseServer();
      const { data: u } = await sb.auth.getUser();
      if (!u.user) return [];
      const rows = check(await sb.from("startups").select(COLS).eq("owner_id", u.user.id).order("created_at", { ascending: false }));
      return (rows as Row[]).map(toStartup);
    },
    async apply(input) {
      const { sb, id } = await uid();
      check(await sb.from("profiles").update({ phone: input.phone, full_name: input.founderName }).eq("id", id));
      const row = check(
        await sb.from("startups").insert({
          owner_id: id, name: input.name, founder_name: input.founderName, city: input.city, sector: input.sector,
          stage: input.stage, pitch: input.pitch, traction: input.traction, ask_usd: input.askUsd,
        }).select(COLS).single()
      );
      return toStartup(row as Row);
    },
    async registerInvestor(input) {
      const { sb, id } = await uid();
      if (input.fullName) check(await sb.from("profiles").update({ full_name: input.fullName }).eq("id", id));
      check(await sb.rpc("register_investor", { p_org: input.orgName, p_type: input.investorType, p_ticket: input.ticket }));
    },
    async myInterests() {
      const sb = await supabaseServer();
      const { data: u } = await sb.auth.getUser();
      if (!u.user) return [];
      const rows = check(await sb.from("interests").select("startup_id").eq("investor_id", u.user.id));
      return (rows ?? []).map((r: { startup_id: string }) => r.startup_id);
    },
    async setInterest(startupId, on) {
      const { sb, id } = await uid();
      if (on) check(await sb.from("interests").upsert({ investor_id: id, startup_id: startupId }, { ignoreDuplicates: true }));
      else check(await sb.from("interests").delete().eq("investor_id", id).eq("startup_id", startupId));
    },
    async interestCount(startupId) {
      const sb = await supabaseServer();
      const { count } = await sb.from("interests").select("*", { count: "exact", head: true }).eq("startup_id", startupId);
      return count ?? 0;
    },
    async adminStartups(): Promise<AdminStartup[]> {
      const sb = await supabaseServer();
      const rows = check(await sb.from("startups").select(COLS).order("created_at", { ascending: false })) as Row[];
      const people = check(await sb.from("profiles").select("id,phone")) as { id: string; phone: string }[];
      const ints = check(await sb.from("interests").select("startup_id")) as { startup_id: string }[];
      const phone = new Map(people.map((p) => [p.id, p.phone]));
      return rows.map((r) => ({
        ...toStartup(r),
        founderPhone: phone.get(r.owner_id) ?? "",
        interestCount: ints.filter((i) => i.startup_id === r.id).length,
      }));
    },
    async adminUpdateStartup(id, patch) {
      const sb = await supabaseServer();
      const upd: Record<string, unknown> = {};
      if (patch.pipeline) upd.pipeline = patch.pipeline;
      if (patch.isPublic !== undefined) upd.is_public = patch.isPublic;
      check(await sb.from("startups").update(upd).eq("id", id));
    },
    async adminInvestors(): Promise<AdminInvestor[]> {
      const sb = await supabaseServer();
      const inv = check(await sb.from("investor_profiles").select("id,org_name,investor_type,ticket,kyc")) as {
        id: string; org_name: string; investor_type: string; ticket: string; kyc: AdminInvestor["kyc"];
      }[];
      const people = check(await sb.from("profiles").select("id,full_name,email")) as { id: string; full_name: string; email: string }[];
      const ints = check(await sb.from("interests").select("investor_id")) as { investor_id: string }[];
      const pm = new Map(people.map((p) => [p.id, p]));
      return inv.map((i) => ({
        id: i.id, orgName: i.org_name, investorType: i.investor_type, ticket: i.ticket, kyc: i.kyc,
        fullName: pm.get(i.id)?.full_name ?? "", email: pm.get(i.id)?.email ?? "",
        interestCount: ints.filter((x) => x.investor_id === i.id).length,
      }));
    },
    async adminSetKyc(id, kyc) {
      const sb = await supabaseServer();
      check(await sb.from("investor_profiles").update({ kyc }).eq("id", id));
    },
    async logMessage(m) {
      const sb = await supabaseServer();
      check(await sb.from("messages").insert({
        startup_id: m.startupId, kind: m.kind, channel: m.channel, status: m.status, detail: m.detail.slice(0, 300),
      }));
    },
    async messages(): Promise<MessageLog[]> {
      const sb = await supabaseServer();
      const rows = check(
        await sb.from("messages").select("id,startup_id,kind,channel,status,detail,created_at").order("created_at", { ascending: false }).limit(500)
      ) as { id: string; startup_id: string; kind: MessageLog["kind"]; channel: MessageLog["channel"]; status: MessageLog["status"]; detail: string; created_at: string }[];
      return rows.map((r) => ({ id: r.id, startupId: r.startup_id, kind: r.kind, channel: r.channel, status: r.status, detail: r.detail, createdAt: r.created_at }));
    },
  };
}
