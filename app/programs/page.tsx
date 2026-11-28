import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Programs" };

const CALENDAR = [
  ["15 Jan", "Applications close.", "Online, with help desks at partner hubs."],
  ["29 Jan", "Selection day.", "30 teams pitch for 12 places."],
  ["9 Feb", "Cohort starts.", "Weekly sessions in Freetown, remote for Bo, Kenema and Makeni."],
  ["20 Apr", "Investor readiness week.", "Data rooms and mock pitches."],
  ["4 May", "Demo Day.", "Live in Freetown and streamed for diaspora investors."],
];

export default function Programs() {
  return (
    <section className="band">
      <div className="wrap split">
        <div>
          <h1>Cohort 1 calendar</h1>
          <div className="sched">
            {CALENDAR.map(([d, t, x]) => (
              <div key={d}><time>{d}</time><span><b>{t}</b> {x}</span></div>
            ))}
          </div>
          <p className="note" style={{ marginTop: 10 }}>Planning dates, to be confirmed.</p>
          <Link className="btn blue" href="/apply">Apply now</Link>
        </div>
        <div className="card">
          <h3>Inside the 12 weeks</h3>
          <ul className="ck">
            <li>Weeks 1 to 3: customer discovery and proof of the problem</li>
            <li>Weeks 4 to 7: build a simple product, mobile money and USSD first</li>
            <li>Weeks 8 to 9: pricing, bookkeeping and business registration</li>
            <li>Weeks 10 to 12: pitch, data room and investor meetings</li>
            <li>Every team: a sector mentor and a small grant for testing</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
