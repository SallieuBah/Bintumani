import type { Metadata } from "next";
import Link from "next/link";
import { repo } from "@/lib/db";
import { BRAND, fmtDate } from "@/lib/brand";
import { CITIES, SECTORS, STAGES } from "@/lib/types";
import { applyAction } from "../actions";
import { Msg, one, type SP } from "../ui";
import { PageHead } from "../components/PageHead";
import { Icon } from "../components/Icon";

export const metadata: Metadata = { title: "Apply" };

export default async function Apply({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const me = await repo().viewer();

  return (
    <>
      <PageHead
        title="Apply for Cohort 1"
        sub={`It takes about ten minutes. You don't need a finished product, just a real problem and the will to work. Applications close ${fmtDate(BRAND.applicationsClose)}.`}
      />
      <section className="wrap split" style={{ paddingBottom: "clamp(48px,7vw,96px)" }}>
        <div>
          <Msg error={one(sp.error)} />
          {!me ? (
            <div className="card">
              <h2>Start with your email</h2>
              <p>We&apos;ll send you a sign-in link, so you can save your application and follow its progress. No password needed.</p>
              <Link className="btn big" href="/login?next=/apply">Continue with email <Icon name="arrow" size={20} /></Link>
            </div>
          ) : (
            <form className="stack card" action={applyAction}>
              <fieldset className="fieldset">
                <legend><span>1</span>About you</legend>
                <div className="row2">
                  <div><label htmlFor="founderName">Your full name</label><input id="founderName" name="founderName" required minLength={2} maxLength={80} defaultValue={me.fullName} autoComplete="name" /></div>
                  <div>
                    <label htmlFor="phone">WhatsApp number</label>
                    <input id="phone" name="phone" type="tel" required defaultValue={me.phone} placeholder="+232 76 123456" autoComplete="tel" />
                  </div>
                </div>
                <div><label htmlFor="city">Where are you based?</label><select id="city" name="city">{CITIES.map((c) => <option key={c}>{c}</option>)}</select></div>
              </fieldset>
              <fieldset className="fieldset">
                <legend><span>2</span>Your idea</legend>
                <div className="row2">
                  <div><label htmlFor="name">Startup name</label><input id="name" name="name" required minLength={2} maxLength={40} placeholder="A working name is fine" /></div>
                  <div><label htmlFor="sector">Sector</label><select id="sector" name="sector">{SECTORS.map((c) => <option key={c}>{c}</option>)}</select></div>
                </div>
                <div>
                  <label htmlFor="pitch">What problem do you solve, and how?</label>
                  <textarea id="pitch" name="pitch" rows={4} required minLength={20} maxLength={400} placeholder="Example: Fishers in Tombo lose a third of their catch before it sells. We run solar cold rooms at the landing site and charge per crate." />
                  <p className="hint">Two or three sentences. Plain words are best.</p>
                </div>
              </fieldset>
              <fieldset className="fieldset">
                <legend><span>3</span>Progress and needs</legend>
                <div><label htmlFor="traction">Proof so far <span className="note">(optional)</span></label><input id="traction" name="traction" maxLength={200} placeholder="Customers, sales, a pilot, or people you interviewed" /></div>
                <div className="row2">
                  <div><label htmlFor="stage">Stage</label><select id="stage" name="stage">{STAGES.map((c) => <option key={c}>{c}</option>)}</select></div>
                  <div><label htmlFor="askUsd">Money needed (US$)</label><input id="askUsd" name="askUsd" type="number" min={500} step={500} required placeholder="5000" /></div>
                </div>
              </fieldset>
              <label className="agree" htmlFor="agree"><input type="checkbox" id="agree" name="agree" value="yes" required /><span>I agree to the <Link href="/terms" target="_blank">Terms of Use</Link> and <Link href="/privacy" target="_blank">Privacy Policy</Link>.</span></label>
              <button className="btn big" style={{ justifySelf: "start" }}>Submit my application <Icon name="arrow" size={20} /></button>
              <p className="note" style={{ margin: 0 }}>Only you and our programme team can see your application and phone number.</p>
            </form>
          )}
        </div>
        <aside className="sticky" style={{ display: "grid", gap: 16 }}>
          <div className="card">
            <h3>What happens next</h3>
            <ol className="climb">
              <li><span>1</span><div><b>We read every application</b><p>Within two weeks, and we reply on WhatsApp.</p></div></li>
              <li><span>2</span><div><b>Selection day</b><p>Shortlisted teams pitch for five minutes. Nerves are normal.</p></div></li>
              <li className="top"><span>3</span><div><b>Cohort starts {fmtDate(BRAND.cohortStart)}</b><p>Twelve weeks of training with mentors, then investor readiness and Demo Day on {fmtDate(BRAND.demoDay)}.</p></div></li>
            </ol>
          </div>
          <div className="card">
            <h3>What we look for</h3>
            <ul className="ck">
              <li>A real problem people in Sierra Leone pay to solve</li>
              <li>A team of one to four, at least one full-time</li>
              <li>Any evidence: interviews, sales or a pilot</li>
              <li>Founders aged 18 to 35, from any district</li>
            </ul>
          </div>
        </aside>
      </section>
    </>
  );
}
