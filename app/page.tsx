import Link from "next/link";
import { repo } from "@/lib/db";
import { usd } from "@/lib/brand";
import { PIPELINE } from "@/lib/types";

export default async function Home() {
  const r = repo();
  const list = await r.publicStartups();
  const raising = list.filter((s) => s.pipeline !== "funded").reduce((a, s) => a + s.askUsd, 0);
  const funded = list.filter((s) => s.pipeline === "funded").reduce((a, s) => a + s.askUsd, 0);
  const cities = new Set(list.map((s) => s.city)).size;

  return (
    <>
      <section className="hero band">
        <div className="wrap">
          <h1>Where Salone&apos;s young founders meet real investment</h1>
          <p>
            Apply with your idea, build it in a 12-week cohort with mentors, pitch at Demo Day in Freetown, and raise
            from vetted local, diaspora and international investors.
          </p>
          <div className="btns">
            <Link className="btn" href="/apply">Apply as a founder</Link>
            <Link className="btn ghost" href="/investors">Join as an investor</Link>
          </div>
          <div className="track">
            {PIPELINE.map((st) => {
              const items = list.filter((s) => s.pipeline === st.key);
              return (
                <div className="stage" key={st.key}>
                  <h3>{st.label}<span>{items.length}</span></h3>
                  {items.map((s) => (
                    <Link className="tok" key={s.id} href={`/startups/${s.id}`}>
                      {s.name}
                      <small>{s.sector} · {s.city}</small>
                    </Link>
                  ))}
                </div>
              );
            })}
          </div>
          <div className="stats">
            <div className="stat"><b>{list.length}</b>startups on the platform</div>
            <div className="stat"><b>{usd(raising)}</b>being raised now</div>
            <div className="stat"><b>{usd(funded)}</b>raised by funded startups</div>
            <div className="stat"><b>{cities}</b>cities represented</div>
          </div>
          {r.mode === "demo" && <p className="note">Startups and figures shown are sample data.</p>}
        </div>
      </section>
      <section className="band">
        <div className="wrap">
          <h2>How it works</h2>
          <div className="steps">
            <div className="card"><b>Apply</b><p>Founders aged 18 to 35 apply online. We review every application within two weeks and reply on WhatsApp.</p></div>
            <div className="card"><b>Build</b><p>A 12-week cohort: customer interviews, a working product, simple bookkeeping and a mentor from your sector.</p></div>
            <div className="card"><b>Pitch</b><p>Demo Day in Freetown, streamed for diaspora and international investors, with a data room for every startup.</p></div>
            <div className="card"><b>Raise</b><p>Grants for early ideas, then equity or revenue-share deals on standard documents through licensed escrow partners.</p></div>
          </div>
        </div>
      </section>
    </>
  );
}
