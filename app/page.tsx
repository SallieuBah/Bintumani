import Link from "next/link";
import { repo } from "@/lib/db";
import { BRAND, fmtDate, usd } from "@/lib/brand";
import { PIPELINE, SECTORS } from "@/lib/types";
import { HeroScene, Ridge } from "./components/Mountain";
import { CountUp, Countdown } from "./components/Motion";
import { Icon, SECTOR_COLOR } from "./components/Icon";

const CAMPS = [
  { n: 1, icon: "apply", t: "Apply", d: "Share your idea in ten minutes. No finished product needed." },
  { n: 2, icon: "build", t: "Build", d: "Twelve weeks with mentors, a small test grant and a working product." },
  { n: 3, icon: "pitch", t: "Pitch", d: "Present at Demo Day in Freetown, streamed to investors abroad." },
  { n: 4, icon: "raise", t: "Raise", d: "Close a deal on standard terms, with funds held by licensed escrow." },
];

const SECTOR_LINE: Record<string, string> = {
  Agritech: "Farm to market, storage, inputs",
  Fintech: "Mobile money, savings, credit",
  Health: "Clinics, pharmacy, diagnostics",
  Energy: "Solar, clean cooking, power",
  Edtech: "Exam prep, skills, schools",
  Logistics: "Delivery, transport, trade",
  Creative: "Music, fashion, film, media",
  Other: "Any real problem worth solving",
};

const FAQ = [
  ["Who can apply?", "Founders aged 18 to 35 living in Sierra Leone, from any district. You can apply alone or as a team of up to four."],
  ["Do I need a finished product?", "No. You need a real problem, people who have it, and the will to work for twelve weeks. Many teams start at the idea stage."],
  ["How much does it cost to apply?", "Applying is free. Selected teams join the cohort at no cost and receive a small grant to test their idea."],
  ["Is my idea safe?", "Applications are seen only by you and our programme team. Your startup is shown publicly only after you are selected, and your phone number is never public."],
  ["How do investors put money in?", "Every investor passes identity checks first. Deals use standard documents reviewed by Sierra Leonean lawyers, and money moves through licensed banks and escrow, never through Bintumani."],
  ["I live abroad. Can I invest?", "Yes. Diaspora investors can join the network, watch Demo Day online and back startups together in small groups."],
];

export default async function Home() {
  const r = repo();
  const list = await r.publicStartups();
  const raising = list.filter((s) => s.pipeline !== "funded").reduce((a, s) => a + s.askUsd, 0);

  return (
    <>
      {/* Hero ---------------------------------------------------------------- */}
      <section className="hero">
        <div className="wrap hero-text">
          <p className="pill">Cohort 1 applications are open</p>
          <h1>From idea to summit.</h1>
          <p className="lead">
            {BRAND.name} brings Sierra Leone&apos;s young founders together with mentors and real investors, local,
            diaspora and international. Bring your idea. We&apos;ll climb with you.
          </p>
          <div className="btns">
            <Link className="btn big" href="/apply">Apply for Cohort 1 <Icon name="arrow" size={20} /></Link>
            <Link className="btn ghost big" href="/investors">I&apos;m an investor</Link>
          </div>
          <p className="hero-small">Free to apply · Ages 18 to 35 · Every district welcome</p>
        </div>
        <HeroScene />
        <div className="camps">
          <ol className="wrap">
            {CAMPS.map((c) => (
              <li key={c.n}>
                <span className={c.n === 4 ? "camp-n top" : "camp-n"}>{c.n}</span>
                <span><b>{c.t}</b> {c.d}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Countdown ------------------------------------------------------------ */}
      <section className="deadline">
        <div className="wrap deadline-in">
          <div>
            <p className="deadline-h">Cohort 1 applications close {fmtDate(BRAND.applicationsClose)}</p>
            <Countdown to={BRAND.applicationsClose} />
          </div>
          <Link className="btn dark big" href="/apply">Start my application</Link>
        </div>
      </section>

      {/* Two paths ------------------------------------------------------------ */}
      <section className="band">
        <div className="wrap">
          <h2 className="reveal center">Which climber are you?</h2>
          <div className="paths">
            <article className="path founder reveal">
              <div className="path-top"><Icon name="build" size={32} /><span>For founders</span></div>
              <h3>You have an idea that could change Salone.</h3>
              <ul className="ticks">
                <li><Icon name="check" size={20} />A mentor who knows your sector</li>
                <li><Icon name="check" size={20} />A small grant to test your idea with real customers</li>
                <li><Icon name="check" size={20} />Training in pricing, bookkeeping and pitching</li>
                <li><Icon name="check" size={20} />A stage in front of serious investors</li>
              </ul>
              <Link className="btn big" href="/apply">Apply in 10 minutes <Icon name="arrow" size={20} /></Link>
            </article>
            <article className="path investor reveal">
              <div className="path-top"><Icon name="chart" size={32} /><span>For investors</span></div>
              <h3>You want to back the next generation of Salone companies.</h3>
              <ul className="ticks">
                <li><Icon name="check" size={20} />A pipeline of vetted, trained founders</li>
                <li><Icon name="check" size={20} />A data room for every startup</li>
                <li><Icon name="check" size={20} />Standard terms and licensed escrow</li>
                <li><Icon name="check" size={20} />Invest from Freetown, London, Washington or anywhere</li>
              </ul>
              <Link className="btn white big" href="/investors">Join the investor network <Icon name="arrow" size={20} /></Link>
            </article>
          </div>
        </div>
      </section>

      {/* Why now -------------------------------------------------------------- */}
      <section className="band why">
        <div className="wrap why-in">
          <div className="reveal">
            <h2>Salone&apos;s greatest resource is its young people.</h2>
            <p>
              Sierra Leone is one of the youngest countries on earth. Millions of young people are solving everyday
              problems with mobile money, solar power and sheer determination. What they lack is not talent. It is
              training, a network and access to capital. {BRAND.name} exists to close that gap.
            </p>
          </div>
          <div className="figs">
            <div className="fig-card reveal"><b><CountUp to={8.8} decimals={1} suffix="m" /></b><span>people in Sierra Leone, about</span></div>
            <div className="fig-card reveal"><b><CountUp to={19} /></b><span>years old: the median age</span></div>
            <div className="fig-card reveal"><b><CountUp to={12} /></b><span>weeks from idea to Demo Day</span></div>
            <div className="fig-card reveal"><b><CountUp to={4} /></b><span>camps to the summit</span></div>
          </div>
          <p className="note src">Population and median age: rounded World Bank and United Nations estimates.</p>
        </div>
      </section>

      {/* Live pipeline ---------------------------------------------------------- */}
      <section className="band board-band">
        <div className="wrap">
          <div className="sec-head reveal">
            <h2>On the mountain right now</h2>
            {list.length > 0 && <p>{list.length} startups listed, raising {usd(raising)} in total.</p>}
          </div>
          {list.length === 0 ? (
            <div className="first reveal">
              <div>
                <h3>The first climbers are being chosen.</h3>
                <p>Cohort 1 is forming now. The startups selected will appear here for investors to see. Yours could be the first name on this board.</p>
                <Link className="btn big" href="/apply">Be one of the first <Icon name="arrow" size={20} /></Link>
              </div>
              <ol className="ghost-board" aria-hidden="true">
                {PIPELINE.map((st, i) => (
                  <li key={st.key}><span>{i + 1}</span>{st.label}<i /><i /></li>
                ))}
              </ol>
            </div>
          ) : (
            <div className="board reveal">
              {PIPELINE.map((st, i) => {
                const items = list.filter((s) => s.pipeline === st.key);
                return (
                  <div className="col" key={st.key}>
                    <h3><span className="camp-n">{i + 1}</span>{st.label}<em>{items.length}</em></h3>
                    {items.map((s) => (
                      <Link className="tok" key={s.id} href={`/startups/${s.id}`} style={{ "--c": SECTOR_COLOR[s.sector] ?? SECTOR_COLOR.Other } as React.CSSProperties}>
                        <Icon name={s.sector} size={20} />
                        <span>{s.name}<small>{s.sector} · {s.city}</small></span>
                      </Link>
                    ))}
                    {items.length === 0 && <p className="col-empty">No one here yet</p>}
                  </div>
                );
              })}
            </div>
          )}
          {r.mode === "demo" && list.length > 0 && <p className="note">Sample startups shown in demo mode.</p>}
        </div>
      </section>

      {/* Sectors -------------------------------------------------------------- */}
      <section className="band">
        <div className="wrap">
          <div className="sec-head reveal">
            <h2>Problems worth solving</h2>
            <p>We back founders across the whole economy. If people in Sierra Leone will pay for it, we want to hear about it.</p>
          </div>
          <div className="sectors">
            {SECTORS.map((s) => (
              <div className="sector reveal" key={s} style={{ "--c": SECTOR_COLOR[s] } as React.CSSProperties}>
                <span className="sector-i"><Icon name={s} size={28} /></span>
                <b>{s === "Other" ? "Something else" : s}</b>
                <span>{SECTOR_LINE[s]}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust ---------------------------------------------------------------- */}
      <section className="band trust" id="trust">
        <div className="wrap">
          <div className="sec-head reveal">
            <h2>Built on trust, so real money can move</h2>
            <p>Investors only invest where they feel safe. These rules apply to every deal on {BRAND.name}.</p>
          </div>
          <div className="trust-grid">
            {[
              ["shield", "Every investor is verified", "Identity checks before anyone sees a founder's data room."],
              ["bank", "Money never passes through us", "Funds move through licensed banks and escrow partners only."],
              ["doc", "Standard, fair documents", "Simple investment terms reviewed by Sierra Leonean lawyers."],
              ["chart", "Honest numbers", "Founders share monthly accounts, so progress is visible to all."],
            ].map(([i, t, d]) => (
              <div className="trust-card reveal" key={t}>
                <Icon name={i} size={30} />
                <h3>{t}</h3>
                <p>{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ ---------------------------------------------------------------- */}
      <section className="band" id="faq">
        <div className="wrap faq-in">
          <h2 className="reveal">Questions people ask</h2>
          <div className="faq">
            {FAQ.map(([q, a]) => (
              <details key={q} className="reveal">
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Final call ------------------------------------------------------------ */}
      <section className="final">
        <Ridge />
        <div className="wrap final-in reveal">
          <h2>The summit is closer than you think.</h2>
          <p>Every great company in Sierra Leone will start with one person deciding to begin. Make it you.</p>
          <div className="btns center">
            <Link className="btn big" href="/apply">Apply for Cohort 1 <Icon name="arrow" size={20} /></Link>
            <Link className="btn ghost big" href="/investors">Invest in founders</Link>
          </div>
        </div>
      </section>
    </>
  );
}
