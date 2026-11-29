// Change NEXT_PUBLIC_BRAND_NAME in .env.local to rename the whole platform.
export const BRAND = {
  name: process.env.NEXT_PUBLIC_BRAND_NAME || "Bintumani",
  city: "Freetown",
  country: "Sierra Leone",
  // Cohort 1 key dates. The home page countdown and the programme calendar read these.
  applicationsClose: "2027-07-15T23:59:00Z",
  cohortStart: "2027-08-09",
  demoDay: "2027-12-04",
  // Public contact address shown on the Privacy and Terms pages. Set NEXT_PUBLIC_CONTACT_EMAIL.
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "",
  // Date the Privacy Policy and Terms of Use were last changed.
  legalUpdated: "2026-11-29",
};

export const usd = (n: number) => "US$" + Math.round(n).toLocaleString("en-US");

export const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
