import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { repo } from "@/lib/db";
import { usd } from "@/lib/brand";
import { PIPELINE_LABEL } from "@/lib/types";
import { Msg, one, StartupCard, type SP } from "../ui";
import { PageHead } from "../components/PageHead";

export const metadata: Metadata = { title: "My account" };

const DONE: Record<string, string> = {
  applied: "Application received. We will reply on WhatsApp within two weeks.",
  investor: "Welcome to the investor network. Our team will contact you to complete KYC.",
};

export default async function Dashboard({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const r = repo();
  const me = await r.viewer();
  if (!me) redirect("/login?next=/dashboard");
  const [mine, interestIds, all] = await Promise.all([r.myStartups(), r.myInterests(), r.publicStartups()]);
  const interested = all.filter((s) => interestIds.includes(s.id));

  return (
    <>
    <PageHead title={`Hello${me.fullName ? `, ${me.fullName.split(" ")[0]}` : ""}`} sub={`${me.email} · ${me.role === "admin" ? "programme admin" : me.role}`} />
    <section style={{ paddingBottom: "clamp(48px,7vw,96px)" }}>
      <div className="wrap">
        <Msg ok={DONE[one(sp.done)]} />

        {me.investor && (
          <>
            <h2>Startups you are interested in</h2>
            <p>Identity check: <b>{me.investor.kyc}</b> · {me.investor.orgName} · {me.investor.ticket}</p>
            <div className="grid">
              {interested.length ? interested.map((s) => <StartupCard key={s.id} s={s} />) : (
                <p>None yet. <Link href="/startups">Browse startups</Link></p>
              )}
            </div>
          </>
        )}

        <h2 style={{ marginTop: 32 }}>Your applications</h2>
        {mine.length ? (
          <div className="scroll">
            <table className="stack-t">
              <thead><tr><th>Startup</th><th>Sector</th><th>Asking</th><th>Status</th><th>Listed publicly</th></tr></thead>
              <tbody>
                {mine.map((s) => (
                  <tr key={s.id}>
                    <td data-l="Startup"><Link href={`/startups/${s.id}`}>{s.name}</Link></td>
                    <td data-l="Sector">{s.sector}</td>
                    <td data-l="Asking" className="num">{usd(s.askUsd)}</td>
                    <td data-l="Status">{PIPELINE_LABEL[s.pipeline]}</td>
                    <td data-l="Listed">{s.isPublic ? "Yes" : "Not yet"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p>You have not applied yet. <Link href="/apply">Apply to the next cohort</Link></p>
        )}
        {!me.investor && me.role !== "admin" && (
          <p style={{ marginTop: 24 }}>Want to invest instead? <Link href="/investors">Join the investor network</Link></p>
        )}
      </div>
    </section>
    </>
  );
}
