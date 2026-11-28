import type { Metadata } from "next";
import Link from "next/link";
import { repo } from "@/lib/db";
import { INVESTOR_TYPES, TICKETS } from "@/lib/types";
import { investorAction } from "../actions";
import { Msg, one, type SP } from "../ui";

export const metadata: Metadata = { title: "Investors" };

export default async function Investors({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const me = await repo().viewer();
  const inv = me?.investor;

  return (
    <section className="band">
      <div className="wrap split">
        <div>
          <h1>Invest in the next generation of Salone companies</h1>
          <p>We source, train and vet founders, so you see a pipeline of startups with clean records, mentors and traction data.</p>
          <ul className="ck">
            <li>Quarterly Demo Days, in person in Freetown and streamed</li>
            <li>A data room per startup: accounts, founder KYC, cap table</li>
            <li>Standard investment documents reviewed by Sierra Leonean counsel</li>
            <li>Funds move through licensed banks and escrow, never through us</li>
            <li>Diaspora syndicates with small minimum tickets</li>
          </ul>
        </div>
        <div className="card">
          <h3>{inv ? "Your investor profile" : "Join the investor network"}</h3>
          <Msg error={one(sp.error)} />
          {!me ? (
            <>
              <p>Sign in with your email, then tell us about your investing.</p>
              <Link className="btn blue" href="/login?next=/investors">Sign in to join</Link>
            </>
          ) : (
            <form className="stack" action={investorAction}>
              <div><label htmlFor="fullName">Your full name</label><input id="fullName" name="fullName" maxLength={80} defaultValue={me.fullName} /></div>
              <div><label htmlFor="orgName">Name or organisation *</label><input id="orgName" name="orgName" required minLength={2} maxLength={80} defaultValue={inv?.orgName} /></div>
              <div className="row2">
                <div><label htmlFor="investorType">Investor type</label><select id="investorType" name="investorType" defaultValue={inv?.investorType}>{INVESTOR_TYPES.map((x) => <option key={x}>{x}</option>)}</select></div>
                <div><label htmlFor="ticket">Typical ticket</label><select id="ticket" name="ticket" defaultValue={inv?.ticket}>{TICKETS.map((x) => <option key={x}>{x}</option>)}</select></div>
              </div>
              <button className="btn blue">{inv ? "Save changes" : "Join the investor network"}</button>
              {inv && <p className="note">KYC status: {inv.kyc}</p>}
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
