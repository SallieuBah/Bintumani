import type { Metadata } from "next";
import Link from "next/link";
import { repo } from "@/lib/db";
import { BRAND, fmtDate } from "@/lib/brand";
import { INVESTOR_TYPES, TICKETS } from "@/lib/types";
import { investorAction } from "../actions";
import { Msg, one, type SP } from "../ui";
import { PageHead } from "../components/PageHead";
import { Icon } from "../components/Icon";

export const metadata: Metadata = { title: "For investors" };

const BENEFITS = [
  ["mentor", "Vetted, trained founders", "Every startup has been through selection and twelve weeks of training before you meet them."],
  ["doc", "A data room per startup", "Accounts, founder identity checks and ownership table, in one place."],
  ["pitch", "Demo Day, in person or online", `In ${BRAND.city} and streamed live, so you can invest from anywhere.`],
  ["bank", "Safe money movement", "Standard terms reviewed by Sierra Leonean lawyers; funds go through licensed escrow."],
  ["globe", "Diaspora syndicates", "Back startups together with other investors, with small minimum amounts."],
  ["chart", "Monthly updates", "Founders share simple monthly accounts, so you can follow their progress."],
];

export default async function Investors({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const me = await repo().viewer();
  const inv = me?.investor;

  return (
    <>
      <PageHead
        title="Invest in the next generation of Salone companies"
        sub={`We find, train and check founders, so you see a pipeline of startups with clean records and real traction. First Demo Day: ${fmtDate(BRAND.demoDay)}.`}
      />
      <section className="wrap split" style={{ paddingBottom: "clamp(48px,7vw,96px)" }}>
        <div>
          <h2>What you get</h2>
          <div className="benefits">
            {BENEFITS.map(([i, t, d]) => (
              <div className="benefit reveal" key={t}>
                <Icon name={i} size={34} />
                <div><b>{t}</b><span>{d}</span></div>
              </div>
            ))}
          </div>
        </div>
        <aside className="card sticky">
          <h3>{inv ? "Your investor profile" : "Join the investor network"}</h3>
          <Msg error={one(sp.error)} />
          {!me ? (
            <>
              <p>Membership is free while we build the first cohort. Start with your email; we&apos;ll send a sign-in link.</p>
              <Link className="btn blue big" href="/login?next=/investors">Continue with email <Icon name="arrow" size={18} /></Link>
            </>
          ) : (
            <form className="stack" action={investorAction}>
              <div><label htmlFor="fullName">Your full name</label><input id="fullName" name="fullName" maxLength={80} defaultValue={me.fullName} autoComplete="name" /></div>
              <div><label htmlFor="orgName">Name or organisation</label><input id="orgName" name="orgName" required minLength={2} maxLength={80} defaultValue={inv?.orgName} /></div>
              <div className="row2">
                <div><label htmlFor="investorType">I invest as</label><select id="investorType" name="investorType" defaultValue={inv?.investorType}>{INVESTOR_TYPES.map((x) => <option key={x}>{x}</option>)}</select></div>
                <div><label htmlFor="ticket">Typical amount</label><select id="ticket" name="ticket" defaultValue={inv?.ticket}>{TICKETS.map((x) => <option key={x}>{x}</option>)}</select></div>
              </div>
              {!inv && <label className="agree" htmlFor="agree"><input type="checkbox" id="agree" name="agree" value="yes" required /><span>I agree to the <Link href="/terms" target="_blank">Terms of Use</Link> and <Link href="/privacy" target="_blank">Privacy Policy</Link>.</span></label>}
              <button className="btn blue big">{inv ? "Save changes" : "Join the investor network"}</button>
              {inv && <p className="note">Identity check: {inv.kyc}</p>}
            </form>
          )}
          <p className="risk">Investing in early-stage companies is risky. You could lose all the money you invest. {BRAND.name} does not give investment advice.</p>
        </aside>
      </section>
    </>
  );
}
