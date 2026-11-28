import Link from "next/link";
import { notFound } from "next/navigation";
import { repo } from "@/lib/db";
import { usd } from "@/lib/brand";
import { PIPELINE_LABEL } from "@/lib/types";
import { interestAction } from "../../actions";
import { Msg, one, type SP } from "../../ui";

export default async function StartupPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: SP }) {
  const { id } = await params;
  const sp = await searchParams;
  const r = repo();
  const [s, me] = await Promise.all([r.startup(id), r.viewer()]);
  if (!s) notFound();
  const mine = await r.myInterests();
  const has = mine.includes(s.id);
  const isOwner = me && me.id === s.ownerId;
  const count = isOwner || me?.role === "admin" ? await r.interestCount(s.id) : null;

  return (
    <section className="band">
      <div className="wrap split">
        <div>
          <p><Link href="/startups">← All startups</Link></p>
          <div className="tags">
            <span className="tag">{s.sector}</span>
            <span className="tag b">{s.stage}</span>
            <span className="tag y">{PIPELINE_LABEL[s.pipeline]}</span>
          </div>
          <h1 style={{ marginTop: 12 }}>{s.name}</h1>
          <p className="note">{s.city} · Founder: {s.founderName}</p>
          <Msg error={one(sp.error)} />
          <p style={{ fontSize: 18 }}>{s.pitch}</p>
          <dl className="kv">
            <dt>Traction</dt><dd>{s.traction || "Not yet reported"}</dd>
            <dt>Raising</dt><dd>{usd(s.askUsd)}</dd>
            <dt>Status</dt><dd>{PIPELINE_LABEL[s.pipeline]}</dd>
          </dl>
        </div>
        <div className="card">
          {isOwner ? (
            <>
              <h3>Your startup</h3>
              <p>{count} investor{count === 1 ? " has" : "s have"} registered interest. Our team will introduce you once their KYC is verified.</p>
            </>
          ) : me?.role === "investor" || me?.role === "admin" ? (
            <>
              <h3>{has ? "You have registered interest" : "Interested in this startup?"}</h3>
              <p>
                {me.investor?.kyc === "verified" || me.role === "admin"
                  ? "We will share the founder's data room and arrange an introduction."
                  : "Your KYC check is pending. Register interest now; we share data rooms once you are verified."}
              </p>
              <form action={interestAction}>
                <input type="hidden" name="startupId" value={s.id} />
                <input type="hidden" name="on" value={has ? "0" : "1"} />
                <button className={has ? "btn ghost" : "btn blue"}>{has ? "Withdraw interest" : "Register interest"}</button>
              </form>
              {count !== null && <p className="note">{count} investor(s) interested so far.</p>}
            </>
          ) : (
            <>
              <h3>Are you an investor?</h3>
              <p>Join the investor network to register interest and receive data rooms.</p>
              <Link className="btn blue" href={me ? "/investors" : `/login?next=/startups/${s.id}`}>
                {me ? "Become an investor" : "Sign in to continue"}
              </Link>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
