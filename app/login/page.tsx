import type { Metadata } from "next";
import { repo } from "@/lib/db";
import { demoLoginAction, emailLoginAction } from "../actions";
import { Msg, one, type SP } from "../ui";

export const metadata: Metadata = { title: "Sign in" };

export default async function Login({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const next = one(sp.next) || "/dashboard";
  const demo = repo().mode === "demo";

  return (
    <section className="band">
      <div className="wrap" style={{ maxWidth: 560 }}>
        <h1>Sign in</h1>
        <Msg error={one(sp.error)} ok={sp.sent ? "Check your email. We sent you a sign-in link." : undefined} />
        {demo ? (
          <form className="stack" action={demoLoginAction}>
            <p>Demo mode has no real accounts. Choose who to be:</p>
            <input type="hidden" name="next" value={next} />
            <div className="btns">
              <button className="btn blue" name="who" value="founder">Founder</button>
              <button className="btn blue" name="who" value="investor">Investor</button>
              <button className="btn blue" name="who" value="admin">Programme admin</button>
            </div>
          </form>
        ) : (
          <form className="stack" action={emailLoginAction}>
            <p>Enter your email and we will send you a link. No password needed.</p>
            <input type="hidden" name="next" value={next} />
            <div><label htmlFor="email">Email</label><input id="email" name="email" type="email" required autoComplete="email" /></div>
            <button className="btn blue">Send sign-in link</button>
          </form>
        )}
      </div>
    </section>
  );
}
