// Change NEXT_PUBLIC_BRAND_NAME in .env.local to rename the whole platform.
export const BRAND = {
  name: process.env.NEXT_PUBLIC_BRAND_NAME || "Bintumani",
  city: "Freetown",
  country: "Sierra Leone",
};

export const usd = (n: number) => "US$" + Math.round(n).toLocaleString("en-US");
