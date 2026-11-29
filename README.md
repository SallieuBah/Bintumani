# Bintumani

Named after Mount Bintumani, the highest mountain in Sierra Leone: founders climb from idea to summit.

A platform where young founders in Sierra Leone apply, build in a cohort, pitch at Demo Day and raise from vetted local, diaspora and international investors.

The name is set in one place (`NEXT_PUBLIC_BRAND_NAME`), so renaming the platform is a one-line change.

## What it does

| Who | Can do |
| --- | --- |
| Visitors | See the pipeline board, browse and filter listed startups, read the programme calendar |
| Founders | Sign in by email link, apply, see their status and how many investors are interested |
| Investors | Join the network (KYC starts as *pending*), register or withdraw interest in listed startups |
| Admins | Review applications, move startups through Applied → Cohort → Demo day → Funded (or Not selected), publish or unlist, verify investor KYC, see founder phone numbers |

Security rules in the database (not only in the app):
- Founders cannot publish themselves, change their own stage, or make themselves admin.
- Investors cannot verify their own KYC.
- Founder phone numbers are visible only to the founder and admins.
- Unlisted applications are invisible to the public and to investors.
- Only investors can register interest, and only in listed startups.

## Run it on your computer (demo mode)

Needs Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000. With no database keys set, the app runs in **demo mode**: sample startups, and a yellow bar to switch between founder, investor and admin. Data resets when the server restarts.

## Connect a real database (Supabase, free tier)

1. Create a project at supabase.com (choose the EU West region, the closest to Freetown).
2. In the SQL editor, run `supabase/migrations/0001_init.sql`, then `0002_harden.sql`.
3. Copy `.env.example` to `.env.local` and fill in the project URL and anon key (Project Settings → API).
4. In Authentication → URL Configuration, set the Site URL to your address and add `<your address>/auth/callback` to the redirect URLs.
5. Sign in once on the site with your own email, then make yourself admin in the SQL editor:

   ```sql
   update public.profiles set role = 'admin' where email = 'you@example.com';
   ```

## Email alerts for new applications

Each new founder application and each new investor sends the programme team a plain-text email.

1. Create a free account at resend.com and make an API key.
2. In Vercel, Settings → Environment Variables, add `RESEND_API_KEY` and `ADMIN_NOTIFY_EMAIL` (who receives the alerts), then redeploy.
3. Until you verify your own domain in Resend, alerts can only go to the email address of your Resend account. After verifying a domain, set `NOTIFY_FROM`, for example `Bintumani <alerts@yourdomain.com>`.

## Updates to founders (SMS and WhatsApp)

Founders get a short update when their application is received, when you move them to a new stage (selected, Demo Day, funded, not selected) and when you publish their startup. Every update is recorded and shown in Admin ("Founder updates") and in the founder's account.

- **WhatsApp (works now, free):** in Admin, each startup has a WhatsApp button. It opens WhatsApp on your phone or computer with the right message already typed; you press send.
- **Automatic SMS (optional):** create a Twilio account, buy SMS credit, and add `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN` and either `TWILIO_MESSAGING_SERVICE_SID` or `TWILIO_FROM` in Vercel. Check Twilio's Sierra Leone sender rules and test with your own number first. The "Text founder" box in Admin lets you change a stage without texting, for example when correcting a mistake.

Phone numbers are stored in one standard form (+232...), so 076 123456 and +232 76 123456 are the same number.

## Privacy Policy and Terms of Use

`/privacy` and `/terms` describe what the platform actually collects and does. Have a lawyer in Sierra Leone review them before launch. Set `NEXT_PUBLIC_CONTACT_EMAIL` so the pages show how to reach you, and change `legalUpdated` in `lib/brand.ts` whenever you edit them.

## Put it online

Deploy to Vercel (free to start): import the repository, add the same environment variables, and set `NEXT_PUBLIC_SITE_URL` to the live address. Point your domain at it.

## Next steps

- Phone (SMS) login and WhatsApp notifications for founders without email
- Data rooms: founders upload documents to Supabase Storage, shared with KYC-verified investors
- Cohort sessions, mentor matching and attendance
- Krio language option and a low-data mode
- Country field, so the same platform runs Liberia, Guinea and beyond
