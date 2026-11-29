import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";
import { BRAND } from "@/lib/brand";
import { repo } from "@/lib/db";
import { demoLoginAction, signOutAction } from "./actions";
import { MobileMenu } from "./components/MobileMenu";
import { RevealInit } from "./components/Motion";

export const metadata: Metadata = {
  title: { default: `${BRAND.name}: from idea to summit`, template: `%s · ${BRAND.name}` },
  description: `${BRAND.name} brings ${BRAND.country}'s young founders together with mentors and real investors. Apply, build in a 12-week cohort, pitch at Demo Day and raise.`,
  openGraph: {
    title: `${BRAND.name}: from idea to summit`,
    description: `Where ${BRAND.country}'s young founders meet real investment.`,
  },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0a2f6b" };

function Links({ role, signedIn }: { role?: string; signedIn: boolean }) {
  return (
    <>
      <Link href="/startups">Startups</Link>
      <Link href="/programs">The programme</Link>
      <Link href="/investors">For investors</Link>
      {role === "admin" && <Link href="/admin">Admin</Link>}
      {signedIn ? (
        <>
          <Link href="/dashboard">My account</Link>
          <form action={signOutAction}><button>Sign out</button></form>
        </>
      ) : (
        <Link href="/login">Sign in</Link>
      )}
      <Link className="btn nav-cta" href="/apply">Apply now</Link>
    </>
  );
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const r = repo();
  const me = await r.viewer();
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wght@500;700;800;900&family=Inter:wght@400;500;600&display=swap" />
      </head>
      <body>
        <RevealInit />
        {r.mode === "demo" && (
          <div className="demo-bar">
            <form className="wrap" action={demoLoginAction}>
              <b>Demo mode</b>
              <span>Sample data. View as:</span>
              {(["founder", "investor", "admin"] as const).map((w) => (
                <button key={w} name="who" value={w} aria-pressed={me?.role === w}>
                  {w[0].toUpperCase() + w.slice(1)}
                </button>
              ))}
              <input type="hidden" name="next" value="/dashboard" />
            </form>
          </div>
        )}
        <nav className="topnav" aria-label="Main">
          <div className="wrap">
            <Link className="logo" href="/" aria-label={`${BRAND.name} home`}>
              <svg width="30" height="24" viewBox="0 0 30 24" aria-hidden="true">
                <path d="M1 23 11 7l5 6 5-10 8 20Z" fill="#1eb53a" />
                <path d="M21 3l8 20h-6l-3-9Z" fill="#0f6b2a" opacity=".6" />
                <path d="M21 3v-3" stroke="#fff" strokeWidth="1.5" />
                <path d="M21.6 0h5v1.4h-5z" fill="#1eb53a" /><path d="M21.6 1.4h5v1.4h-5z" fill="#fff" /><path d="M21.6 2.8h5v1.4h-5z" fill="#0072c6" />
              </svg>
              {BRAND.name}
            </Link>
            <div className="links desk">
              <Links role={me?.role} signedIn={!!me} />
            </div>
            <MobileMenu>
              <div className="links">
                <Links role={me?.role} signedIn={!!me} />
              </div>
            </MobileMenu>
          </div>
        </nav>
        <main>{children}</main>
        <footer className="foot">
          <div className="wrap foot-grid">
            <div>
              <p className="foot-brand">{BRAND.name}</p>
              <p>Named after Mount Bintumani, the highest peak in Sierra Leone. We help young founders climb from idea to summit.</p>
              <p className="note-light">Starting in {BRAND.city}. Next: Liberia, Guinea and across West Africa.</p>
            </div>
            <div>
              <p className="foot-h">Founders</p>
              <Link href="/apply">Apply for Cohort 1</Link>
              <Link href="/programs">The 12-week programme</Link>
              <Link href="/startups">Startups on the mountain</Link>
            </div>
            <div>
              <p className="foot-h">Investors</p>
              <Link href="/investors">Join the network</Link>
              <Link href="/startups">See the pipeline</Link>
              <Link href="/#trust">How deals stay safe</Link>
            </div>
            <div>
              <p className="foot-h">Platform</p>
              <Link href="/#faq">Questions</Link>
              <Link href="/login">Sign in</Link>
              <Link href="/privacy">Privacy Policy</Link>
              <Link href="/terms">Terms of Use</Link>
            </div>
          </div>
          <div className="wrap foot-base">
            <span>© {new Date().getFullYear()} {BRAND.name}, {BRAND.country}</span>
            <span>Funds move only through licensed banks and escrow partners.</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
