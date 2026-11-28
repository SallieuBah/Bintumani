import type { Metadata } from "next";
import Link from "next/link";
import { repo } from "@/lib/db";
import { SECTORS, STAGES } from "@/lib/types";
import { one, StartupCard, type SP } from "../ui";
import { PageHead } from "../components/PageHead";
import { Icon } from "../components/Icon";

export const metadata: Metadata = { title: "Startups" };

export default async function Startups({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const q = one(sp.q).toLowerCase();
  const sector = one(sp.sector);
  const stage = one(sp.stage);
  const r = repo();
  const all = await r.publicStartups();
  const rows = all.filter(
    (s) =>
      (!sector || s.sector === sector) &&
      (!stage || s.stage === stage) &&
      (!q || `${s.name} ${s.city} ${s.pitch}`.toLowerCase().includes(q))
  );

  return (
    <>
      <PageHead
        title="Startups on the mountain"
        sub="Every startup here was selected and trained by our team. Investors can register interest and receive a data room after identity checks."
      />
      <section className="wrap" style={{ paddingBottom: "clamp(48px,7vw,96px)" }}>
        {all.length > 0 && (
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
            <button className="btn blue">Show startups</button>
          </form>
        )}
        {all.length === 0 ? (
          <div className="empty" style={{ marginTop: 32 }}>
            <h2>The first climbers are being chosen</h2>
            <p>Cohort 1 is forming now. Selected startups will be listed here with their pitch, traction and how much they are raising.</p>
            <div className="btns">
              <Link className="btn big" href="/apply">Apply for Cohort 1 <Icon name="arrow" size={20} /></Link>
              <Link className="btn ghost big" href="/investors">Get notified as an investor</Link>
            </div>
          </div>
        ) : rows.length ? (
          <>
            <p className="note">{rows.length} of {all.length} startups</p>
            <div className="grid">{rows.map((s) => <StartupCard key={s.id} s={s} />)}</div>
          </>
        ) : (
          <div className="empty">
            <h3>No startups match these filters</h3>
            <div className="btns"><Link className="btn blue" href="/startups">Show all startups</Link></div>
          </div>
        )}
        {r.mode === "demo" && all.length > 0 && <p className="note" style={{ marginTop: 16 }}>Sample startups shown in demo mode.</p>}
      </section>
    </>
  );
}
