import type { Metadata } from "next";
import Link from "next/link";
import { repo } from "@/lib/db";
import { CITIES, SECTORS, STAGES } from "@/lib/types";
import { applyAction } from "../actions";
import { Msg, one, type SP } from "../ui";

export const metadata: Metadata = { title: "Apply" };

export default async function Apply({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const me = await repo().viewer();

  return (
    <section className="band">
      <div className="wrap split">
        <div>
          <h1>Apply to the next cohort</h1>
          <p>Tell us what problem you solve and for whom. You do not need a finished product, only a clear problem and a team willing to work.</p>
          <Msg error={one(sp.error)} />
          {!me ? (
            <div className="card">
              <h3>First, sign in</h3>
              <p>We use your email to save your application and send you updates. It takes one minute.</p>
              <Link className="btn blue" href="/login?next=/apply">Sign in to apply</Link>
            </div>
          ) : (
            <form className="stack" action={applyAction}>
              <div className="row2">
                <div><label htmlFor="name">Startup name *</label><input id="name" name="name" required minLength={2} maxLength={40} /></div>
                <div><label htmlFor="founderName">Your full name *</label><input id="founderName" name="founderName" required minLength={2} maxLength={80} defaultValue={me.fullName} /></div>
              </div>
              <div className="row2">
                <div><label htmlFor="city">City *</label><select id="city" name="city">{CITIES.map((c) => <option key={c}>{c}</option>)}</select></div>
                <div><label htmlFor="sector">Sector *</label><select id="sector" name="sector">{SECTORS.map((c) => <option key={c}>{c}</option>)}</select></div>
              </div>
              <div><label htmlFor="pitch">The problem and your solution, in two sentences *</label><textarea id="pitch" name="pitch" rows={3} required minLength={20} maxLength={400} /></div>
              <div><label htmlFor="traction">Proof so far (customers, sales, pilots)</label><input id="traction" name="traction" maxLength={200} placeholder="For example: 40 paying customers in Bo" /></div>
              <div className="row2">
                <div><label htmlFor="stage">Stage *</label><select id="stage" name="stage">{STAGES.map((c) => <option key={c}>{c}</option>)}</select></div>
                <div><label htmlFor="askUsd">Amount needed (US$) *</label><input id="askUsd" name="askUsd" type="number" min={500} step={500} required /></div>
              </div>
              <div><label htmlFor="phone">WhatsApp number *</label><input id="phone" name="phone" type="tel" required defaultValue={me.phone} placeholder="+232 76 123456" /></div>
              <button className="btn blue">Submit application</button>
              <p className="note">Your phone number is visible only to you and our programme team.</p>
            </form>
          )}
        </div>
        <div className="card">
          <h3>What we look for</h3>
          <ul className="ck">
            <li>A real problem people in Sierra Leone pay to solve today</li>
            <li>A founding team of one to four, at least one full-time</li>
            <li>Evidence: customer interviews, sales or a pilot</li>
            <li>Willingness to keep simple monthly accounts</li>
            <li>Founders aged 18 to 35, from any district</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
