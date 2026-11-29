import { BRAND } from "@/lib/brand";

// The public contact address, from NEXT_PUBLIC_CONTACT_EMAIL.
export function Contact() {
  return BRAND.contactEmail ? (
    <a href={`mailto:${BRAND.contactEmail}`}>{BRAND.contactEmail}</a>
  ) : (
    <>our programme team (contact details coming soon)</>
  );
}
