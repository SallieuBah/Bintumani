import type { Metadata } from "next";
import Link from "next/link";
import { BRAND, fmtDate } from "@/lib/brand";
import { PageHead } from "../components/PageHead";
import { Contact } from "../components/Contact";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function Privacy() {
  return (
    <>
      <PageHead title="Privacy Policy" sub={`How ${BRAND.name} collects, uses and protects your information. In plain words.`} />
      <article className="wrap prose">
        <p className="updated">Last updated {fmtDate(BRAND.legalUpdated)}</p>
        <div className="callout">
          <p style={{ margin: 0 }}>
            <b>The short version:</b> we collect only what we need to run the programme and connect founders with
            investors. We never sell your information. Your phone number is never shown publicly. You can ask us to see,
            correct or delete your information at any time.
          </p>
        </div>

        <h2>1. Who we are</h2>
        <p>
          {BRAND.name} is a startup platform and programme based in {BRAND.city}, {BRAND.country}. It brings young founders
          together with mentors and investors. In this policy, “we” and “us” means {BRAND.name}. You can contact <Contact />.
        </p>

        <h2>2. What we collect</h2>
        <p><b>When you sign in:</b> your email address, so we can send you a sign-in link.</p>
        <p><b>When you apply as a founder:</b> your name, WhatsApp number and city, and your startup’s name, sector, stage, description, progress so far and the amount you need.</p>
        <p><b>When you join as an investor:</b> your name, organisation, the way you invest, your typical investment amount, and the result of our identity check.</p>
        <p><b>When you use the platform:</b> which startups you register interest in.</p>
        <p>We do not collect payment card or bank details. Money for investments moves through licensed banks and escrow partners, never through {BRAND.name}.</p>

        <h2>3. Why we use it</h2>
        <ul>
          <li>To review applications, select teams and run the programme.</li>
          <li>To contact you about your application, the programme and Demo Day, by email or WhatsApp.</li>
          <li>To verify investors before they see a founder’s private information.</li>
          <li>To introduce founders and investors who have shown interest in each other.</li>
          <li>To keep the platform secure and to meet our legal obligations.</li>
        </ul>

        <h2>4. Who can see your information</h2>
        <table>
          <thead><tr><th>Information</th><th>Who can see it</th></tr></thead>
          <tbody>
            <tr><td>Your application, before selection</td><td>You and our programme team only</td></tr>
            <tr><td>Startup name, founder name, city, sector, stage, description, progress and amount needed, once selected and listed</td><td>Everyone visiting the website</td></tr>
            <tr><td>Your phone number and email address</td><td>You and our programme team only. Never public.</td></tr>
            <tr><td>Investor profile and identity check result</td><td>You and our programme team only</td></tr>
            <tr><td>How many investors are interested in a startup</td><td>That startup’s founder and our team (not the investors’ names)</td></tr>
          </tbody>
        </table>
        <p>We share a founder’s contact details or data room with an investor only after the investor has passed our identity check and both sides are interested.</p>

        <h2>5. Services we rely on</h2>
        <p>We use trusted providers to run the platform. They process information only on our instructions:</p>
        <ul>
          <li><b>Supabase</b> stores our database and handles sign-in. Our database is hosted in London, United Kingdom.</li>
          <li><b>Vercel</b> hosts the website.</li>
          <li><b>Resend</b> delivers our emails.</li>
          <li><b>Google Fonts</b> provides the website’s typefaces, so your browser contacts Google when pages load.</li>
        </ul>
        <p>Because some of these providers are outside {BRAND.country}, your information may be stored or processed abroad. We choose providers that protect it with strong security.</p>

        <h2>6. Cookies</h2>
        <p>We use only the cookies needed to keep you signed in. We do not use advertising or tracking cookies.</p>

        <h2>7. How long we keep it</h2>
        <p>We keep your information while your account is active and for as long as we need it for the programme, for investor reporting and to meet legal requirements. If you ask us to delete your account, we will delete or anonymise your information unless the law requires us to keep it.</p>

        <h2>8. Your rights</h2>
        <p>You can ask us to:</p>
        <ul>
          <li>show you the information we hold about you;</li>
          <li>correct anything that is wrong;</li>
          <li>delete your account and information;</li>
          <li>stop contacting you about anything other than your application.</li>
        </ul>
        <p>Write to <Contact />. We will reply within 30 days.</p>

        <h2>9. Security</h2>
        <p>Your information is protected by access rules in our database, so each person sees only what they are allowed to see. Connections to the website are encrypted. No system is perfectly secure, but we work to protect your information and will tell you if a breach affects you.</p>

        <h2>10. Young people</h2>
        <p>The programme is for founders aged 18 to 35. We do not knowingly collect information from anyone under 18.</p>

        <h2>11. Changes</h2>
        <p>If we change this policy, we will update the date at the top of this page. If the change is important, we will also tell you by email.</p>

        <p style={{ marginTop: 32 }}>See also our <Link href="/terms">Terms of Use</Link>.</p>
      </article>
    </>
  );
}
