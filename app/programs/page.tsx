import type { Metadata } from "next";
import Link from "next/link";
import { BRAND, fmtDate } from "@/lib/brand";
import { PageHead } from "../components/PageHead";
import { Icon } from "../components/Icon";

export const metadata: Metadata = { title: "The programme" };

const CALENDAR: [string, string, string][] = [
  [fmtDate(BRAND.applicationsClose), "Applications close", "Online, with help desks at partner hubs."],
  ["Late July", "Selection day", "Shortlisted teams pitch for a place in the cohort."],
  [fmtDate(BRAND.cohortStart), "Cohort starts", "Weekly sessions in Freetown, with remote options for Bo, Kenema and Makeni."],
  ["November", "Investor readiness week", "Data rooms, mock pitches and one-to-one coaching."],
  [fmtDate(BRAND.demoDay), "Demo Day", "Live in Freetown and streamed for investors abroad."],
];

const WEEKS = [
  ["apply", "Weeks 1 to 3", "Prove the problem", "Talk to customers, find out what they will pay for, sharpen the idea."],
  ["build", "Weeks 4 to 7", "Build something simple", "A first product that works on any phone, with mobile money and SMS first."],
  ["chart", "Weeks 8 to 9", "Run it like a business", "Pricing, bookkeeping, registering your company and planning cash."],
  ["pitch", "Weeks 10 to 12", "Get ready to raise", "Your pitch, your data room and meetings with investors."],
];

export default function Programs() {
  return (
    <>
      <PageHead title="Twelve weeks to the summit" sub="A practical programme for young founders. Every team gets a sector mentor, a small grant to test their idea and a place at Demo Day." />
      <section className="wrap" style={{ paddingBottom: "clamp(40px,5vw,64px)" }}>
        <div className="sectors">
          {WEEKS.map(([i, w, t, d]) => (
            <div className="sector reveal" key={w} style={{ "--c": "var(--g)" } as React.CSSProperties}>
              <span className="sector-i"><Icon name={i} size={28} /></span>
              <span className="note">{w}</span>
              <b>{t}</b>
              <span>{d}</span>
            </div>
          ))}
        </div>
      </section>
      <section className="band why">
        <div className="wrap split">
          <div>
            <h2>Cohort 1 calendar</h2>
            <ol className="climb" style={{ marginTop: 20 }}>
              {CALENDAR.map(([d, t, x], i) => (
                <li key={t} className={i === CALENDAR.length - 1 ? "top reveal" : "reveal"}>
                  <span>{i + 1}</span>
                  <div><time>{d}</time><b>{t}</b><p>{x}</p></div>
                </li>
              ))}
            </ol>
            <p className="note">Dates may be adjusted; selected teams are told in advance.</p>
          </div>
          <aside className="card sticky">
            <h3>Ready to start climbing?</h3>
            <p>Applying takes about ten minutes. You can apply alone or as a team of up to four.</p>
            <Link className="btn big" href="/apply">Apply for Cohort 1 <Icon name="arrow" size={20} /></Link>
          </aside>
        </div>
      </section>
    </>
  );
}
