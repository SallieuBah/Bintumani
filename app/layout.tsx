import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";
import { BRAND } from "@/lib/brand";
import { repo } from "@/lib/db";
import { demoLoginAction, signOutAction } from "./actions";

export const metadata: Metadata = {
  title: { default: `${BRAND.name}: startups and investors in ${BRAND.country}`, template: `%s · ${BRAND.name}` },
  description: `Young founders in ${BRAND.country} apply, build in a cohort, pitch at Demo Day and raise from vetted local, diaspora and international investors.`,
};
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const r = repo();
  const me = await r.viewer();
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wght@500;800&family=Inter:wght@400;600&display=swap" />
      </head>
      <body>
        {r.mode === "demo" && (
          <div className="demo-bar">
            <form className="wrap" action={demoLoginAction}>
              <b>Demo mode</b>
              <span>Sample data, no database connected. View as:</span>
              {(["founder", "investor", "admin"] as const).map((w) => (
                <button key={w} name="who" value={w} aria-pressed={me?.role === w}>
                  {w[0].toUpperCase() + w.slice(1)}
                </button>
              ))}
              <input type="hidden" name="next" value="/dashboard" />
            </form>
          </div>
        )}
        <nav className="topnav">
          <div className="wrap">
            <Link className="logo" href="/">
              <span className="flag"><i /><i /><i /></span>
              {BRAND.name}
            </Link>
            <div className="links">
              <Link href="/startups">Startups</Link>
              <Link href="/apply">Apply</Link>
              <Link href="/investors">Investors</Link>
              <Link href="/programs">Programs</Link>
              {me?.role === "admin" && <Link href="/admin">Admin</Link>}
              {me ? (
                <>
                  <Link href="/dashboard">My account</Link>
                  <form action={signOutAction}><button>Sign out</button></form>
                </>
              ) : (
                <Link href="/login">Sign in</Link>
              )}
            </div>
          </div>
        </nav>
        <main>{children}</main>
        <footer className="band">
          <div className="wrap">
            <span>{BRAND.name}, {BRAND.city}, {BRAND.country}.</span>
            <span>Funds move only through licensed banks and escrow partners.</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
