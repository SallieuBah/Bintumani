import type { Metadata } from "next";
import Link from "next/link";
import { BRAND, fmtDate } from "@/lib/brand";
import { PageHead } from "../components/PageHead";
import { Contact } from "../components/Contact";

export const metadata: Metadata = { title: "Terms of Use" };

export default function Terms() {
  return (
    <>
      <PageHead title="Terms of Use" sub={`The rules for using ${BRAND.name}, for founders, investors and visitors.`} />
      <article className="wrap prose">
        <p className="updated">Last updated {fmtDate(BRAND.legalUpdated)}</p>
        <div className="callout">
          <p style={{ margin: 0 }}>
            <b>The short version:</b> {BRAND.name} trains founders and introduces them to investors. We do not give
            investment advice, we never hold investors’ money, and we cannot promise that any startup will be funded or
            succeed. Investing in young companies is risky.
          </p>
        </div>

        <h2>1. About these terms</h2>
        <p>By creating an account or using this website you agree to these terms and to our <Link href="/privacy">Privacy Policy</Link>. If you do not agree, please do not use the platform.</p>

        <h2>2. What {BRAND.name} does</h2>
        <p>{BRAND.name} runs a programme that selects and trains young founders, and a website where selected startups are listed and verified investors can register interest in them. We make introductions. We are not a bank, a broker, an investment adviser or a fund, and nothing on this website is an offer to sell or buy shares.</p>

        <h2>3. Your account</h2>
        <ul>
          <li>You sign in with your email address. Keep access to that email safe; anyone who can read it can sign in as you.</li>
          <li>Give us true and up-to-date information.</li>
          <li>One account per person. Do not sign in as someone else.</li>
        </ul>

        <h2>4. For founders</h2>
        <ul>
          <li>The programme is for founders aged 18 to 35 based in {BRAND.country}. We may change eligibility for future cohorts.</li>
          <li>Applying is free. We choose which teams to select, and we do not have to give reasons.</li>
          <li>Everything you tell us about your startup must be honest. Do not claim customers, sales or partners you do not have.</li>
          <li>Your ideas and your company remain yours. By applying, you allow us to show your startup’s name, founder name, city, sector, stage, description, progress and amount needed on the website once you are selected, and to share more detail with verified investors.</li>
          <li>Selected teams agree to take part in the programme and to share simple monthly accounts with investors who back them.</li>
        </ul>

        <h2>5. For investors</h2>
        <ul>
          <li>You must pass our identity check before we share a founder’s private information with you.</li>
          <li>Information on this website comes from the founders. We check it where we can, but we do not guarantee it. Do your own research and take your own professional advice before you invest.</li>
          <li><b>Investing in early-stage companies is risky. You could lose all of the money you invest, and it may take many years before you can sell your shares, if ever.</b></li>
          <li>Any investment is an agreement between you and the startup. Money moves only through licensed banks and escrow partners, never through {BRAND.name}.</li>
          <li>Keep founders’ private information confidential and use it only to decide whether to invest.</li>
        </ul>

        <h2>6. Using the platform fairly</h2>
        <p>Do not misuse the website: no false information, no attempts to see other people’s data, no spam, no harassment, and nothing illegal. We may suspend or close accounts that break these rules.</p>

        <h2>7. Our responsibility</h2>
        <p>We work hard to keep the platform accurate and available, but we provide it “as is”. As far as the law allows, we are not responsible for losses from investment decisions, from information provided by founders or investors, or from the website being unavailable. Nothing in these terms limits rights that the law does not allow us to limit.</p>

        <h2>8. Changes and ending</h2>
        <p>We may update these terms as the platform grows. We will change the date at the top of this page and tell you by email about important changes. You can close your account at any time by contacting us.</p>

        <h2>9. Law</h2>
        <p>These terms are governed by the laws of {BRAND.country}.</p>

        <h2>10. Contact</h2>
        <p>Questions about these terms? Contact <Contact />.</p>
      </article>
    </>
  );
}
