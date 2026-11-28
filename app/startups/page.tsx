import type { Metadata } from "next";
import { repo } from "@/lib/db";
import { SECTORS, STAGES } from "@/lib/types";
import { one, StartupCard, type SP } from "../ui";

export const metadata: Metadata = { title: "Startups" };

export default async function Startups({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const q = one(sp.q).toLowerCase();
  const sector = one(sp.sector);
  const stage = one(sp.stage);
  const r = repo();
  const rows = (await r.publicStartups()).filter(
    (s) =>
      (!sector || s.sector === sector) &&
      (!stage || s.stage === stage) &&
      (!q || `${s.name} ${s.city} ${s.pitch}`.toLowerCase().includes(q))
  );

  return (
    <section className="band">
      <div className="wrap">
        <h1>Startups raising now</h1>
        <p>Every startup here has been reviewed by our team. Investors can register interest and receive the founder&apos;s data room after KYC.</p>
        <form className="filters" method="get">
          <div><label htmlFor="q">Search</label><input id="q" name="q" defaultValue={one(sp.q)} placeholder="Name, city or problem" /></div>
          <div>
            <label htmlFor="sector">Sector</label>
            <select id="sector" name="sector" defaultValue={sector}>
              <option value="">All sectors</option>
              {SECTORS.map((x) => <option key={x}>{x}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="stage">Stage</label>
            <select id="stage" name="stage" defaultValue={stage}>
              <option value="">All stages</option>
              {STAGES.map((x) => <option key={x}>{x}</option>)}
            </select>
          </div>
          <button className="btn blue">Filter</button>
        </form>
        <div className="grid">
          {rows.length ? rows.map((s) => <StartupCard key={s.id} s={s} />) : <p>No startups match these filters yet.</p>}
        </div>
        {r.mode === "demo" && <p className="note">Sample startups.</p>}
      </div>
    </section>
  );
}
