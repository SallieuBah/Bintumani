import Link from "next/link";
import { notFound } from "next/navigation";
import { repo } from "@/lib/db";
import { usd } from "@/lib/brand";
import { PIPELINE, PIPELINE_LABEL } from "@/lib/types";
import { interestAction } from "../../actions";
import { Msg, one, sectorStyle, type SP } from "../../ui";
import { Ridge } from "../../components/Mountain";
import { Icon } from "../../components/Icon";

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
  const camp = PIPELINE.findIndex((p) => p.key === s.pipeline);

  return (
    <>
      <header className="pagehead" style={sectorStyle(s.sector)}>
        <div className="wrap">
          <p><Link href="/startups" style={{ color: "#dbe8fa" }}>← All startups</Link></p>
          <div className="scard-top">
            <span className="scard-i" style={{ background: "#fff" }}><Icon name={s.sector} size={28} /></span>
            <div>
              <h1 style={{ margin: 0 }}>{s.name}</h1>
              <p style={{ margin: 0 }}>{s.sector} · {s.city} · Founder: {s.founderName}</p>
            </div>
          </div>
        </div>
        <Ridge />
      </header>
      <section className="wrap split" style={{ paddingBottom: "clamp(48px,7vw,96px)" }}>
        <div>
          <Msg error={one(sp.error)} />
          <p style={{ fontSize: 20, lineHeight: 1.5 }}>{s.pitch}</p>
          <dl className="kv">
            <dt>Traction</dt><dd>{s.traction || "Not yet reported"}</dd>
            <dt>Stage</dt><dd>{s.stage}</dd>
            <dt>Raising</dt><dd>{usd(s.askUsd)}</dd>
          </dl>
          <h3 style={{ marginTop: 28 }}>Progress on the mountain</h3>
          <ol className="climb">
            {PIPELINE.map((p, i) => (
              <li key={p.key} className={i === 3 ? "top" : ""} style={{ opacity: camp >= 0 && i > camp ? 0.45 : 1 }}>
                <span>{i <= camp ? <Icon name="check" size={20} /> : i + 1}</span>
                <div><b>{p.label}</b><p>{i === camp ? "Here now" : i < camp ? "Completed" : "Ahead"}</p></div>
              </li>
            ))}
          </ol>
          {s.pipeline === "rejected" && <p className="note">Status: {PIPELINE_LABEL[s.pipeline]}</p>}
        </div>
        <aside className="card sticky">
          {isOwner ? (
            <>
              <h3>Your startup</h3>
              <p className="ask">{count}</p>
              <p>investor{count === 1 ? " has" : "s have"} registered interest. Our team will introduce you once their identity checks are complete.</p>
            </>
          ) : me?.role === "investor" || me?.role === "admin" ? (
            <>
              <h3>{has ? "You are following this startup" : "Interested in this startup?"}</h3>
              <p>
                {me.investor?.kyc === "verified" || me.role === "admin"
                  ? "Register interest and we will share the founder's data room and arrange an introduction."
                  : "Your identity check is pending. Register interest now; we share data rooms once you are verified."}
              </p>
              <form action={interestAction}>
                <input type="hidden" name="startupId" value={s.id} />
                <input type="hidden" name="on" value={has ? "0" : "1"} />
                <button className={has ? "btn ghost" : "btn blue big"}>{has ? "Withdraw interest" : "Register interest"}</button>
              </form>
              {count !== null && <p className="note" style={{ marginTop: 12 }}>{count} investor(s) interested so far.</p>}
              <p className="risk" style={{ marginTop: 16 }}>Information comes from the founder. Do your own research: early-stage investing is risky and you could lose all the money you invest.</p>
            </>
          ) : (
            <>
              <h3>Want to invest in {s.name}?</h3>
              <p>Join the investor network to register interest, receive the data room and meet the founder.</p>
              <Link className="btn blue big" href={me ? "/investors" : `/login?next=/startups/${s.id}`}>
                {me ? "Become an investor" : "Sign in to continue"} <Icon name="arrow" size={18} />
              </Link>
            </>
          )}
        </aside>
      </section>
    </>
  );
}
