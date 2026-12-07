export const SITE = {
  name: "P.O.M.",
  fullName: "P.O.M. Progress Over Motion",
  tagline: "Progress Over Motion",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://wearpom.com",
  email: "info@wearpom.com",
  description:
    "Premium streetwear and lifestyle apparel built on ambition, discipline, and continuous growth. More than clothing. It's a mindset.",
  // Social URLs are intentionally empty until the business confirms official profiles.
  social: { instagram: "", tiktok: "" },
  currency: "USD",
};

export const CATEGORIES = [
  { slug: "new-drops", name: "New Drops" },
  { slug: "tracksuits", name: "Tracksuits" },
  { slug: "t-shirts", name: "T-Shirts" },
  { slug: "hoodies", name: "Hoodies" },
  { slug: "sweatpants", name: "Sweatpants" },
  { slug: "jeans", name: "Jeans" },
  { slug: "shorts", name: "Shorts" },
  { slug: "varsity-jackets", name: "Varsity Jackets" },
  { slug: "accessories", name: "Accessories" },
] as const;

export const formatPrice = (cents: number, currency = SITE.currency) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency }).format(cents / 100);

export const img = (id: string, w = 1600) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;
