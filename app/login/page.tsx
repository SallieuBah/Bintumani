import type { Metadata } from "next";
import { repo } from "@/lib/db";
import { demoLoginAction, emailLoginAction } from "../actions";
import { Msg, one, type SP } from "../ui";
import { PageHead } from "../components/PageHead";

export const metadata: Metadata = { title: "Sign in" };

export default async function Login({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const next = one(sp.next) || "/dashboard";
  const demo = repo().mode === "demo";

  return (
    <>
      <PageHead title="Welcome to the climb" sub="Sign in or create your account with just your email. No password to remember." />
      <section className="wrap" style={{ maxWidth: 620, paddingBottom: "clamp(48px,7vw,96px)" }}>
        <div className="card">
          <Msg error={one(sp.error)} ok={sp.sent ? "Check your email. We sent you a sign-in link. It can take a minute, and sometimes lands in spam." : undefined} />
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
              <input type="hidden" name="next" value={next} />
              <div><label htmlFor="email">Your email</label><input id="email" name="email" type="email" required autoComplete="email" placeholder="you@example.com" /></div>
              <button className="btn big">Send me a sign-in link</button>
              <p className="note" style={{ margin: 0 }}>New here? The same link creates your account.</p>
            </form>
          )}
        </div>
      </section>
    </>
  );
}
