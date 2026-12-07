import { CATEGORIES } from "@/lib/site";
import { IMAGES } from "@/lib/seed-data";

export const SHOP_LINKS = CATEGORIES.map((c) => ({ label: c.name, href: c.slug === "new-drops" ? "/new-drops" : `/shop?category=${c.slug}` }));
export const COLLECTION_LINKS = [
  { label: "Luxury Collection", href: "/collections/luxury", image: IMAGES.luxury },
  { label: "Streetwear Collection", href: "/collections/streetwear", image: IMAGES.streetwear },
  { label: "Varsity Collection", href: "/collections/varsity", image: IMAGES.varsity },
];
export const MAIN_NAV = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop", menu: "shop" as const },
  { label: "Collections", href: "/categories", menu: "collections" as const },
  { label: "New Drops", href: "/new-drops" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];
