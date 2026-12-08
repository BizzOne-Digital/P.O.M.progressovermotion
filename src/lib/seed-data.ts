/**
 * DEVELOPMENT-ONLY placeholder catalog.
 * Names, prices, stock and Unsplash photography are PLACEHOLDERS and do not represent
 * actual P.O.M. products. Replace via the admin dashboard / seed script before launch.
 */
import type { Collection, Product, Variant } from "./types";
import { img } from "./site";

export const IMAGES = {
  heroMain: "/images/home/hero-1-desktop.webp",
  heroMainMobile: "/images/home/hero-1-mobile.webp",
  heroDrop: "/images/home/hero-2-desktop.webp",
  heroDropMobile: "/images/home/hero-2-mobile.webp",
  heroPurpose: "/images/home/hero-3-desktop.webp",
  heroPurposeMobile: "/images/home/hero-3-mobile.webp",
  luxury: "/images/collections/luxury.webp",
  streetwear: "/images/collections/streetwear.webp",
  varsity: "/images/collections/varsity.webp",
  fabric: "/images/home/drop-fabric.webp",
  dropFlat: "/images/home/drop-flatlay.webp",
  concrete: "/images/home/about-concrete.webp",
  about: "/images/home/hero-1-desktop.webp",
};

const SIZES = ["XS", "S", "M", "L", "XL", "XXL"];
const BLACK = { name: "Black", hex: "#111111" };
const IVORY = { name: "Ivory", hex: "#F5F1E8" };
const BURGUNDY = { name: "Burgundy", hex: "#790F1B" };

function variants(sku: string, colors: { name: string }[], sizes = SIZES): Variant[] {
  return colors.flatMap((c, ci) =>
    sizes.map((s, si) => ({ sku: `${sku}-${c.name.slice(0, 3).toUpperCase()}-${s}`, color: c.name, size: s, stock: (ci + si) % 5 === 4 ? 0 : 6 + si })),
  );
}

const base = { status: "active" as const, material: "Heavyweight cotton (placeholder — confirm with business)", care: "Machine wash cold, inside out. Hang dry. Do not bleach.", fit: "Oversized, relaxed fit. Take your usual size for the intended look." };

export const SEED_PRODUCTS: Product[] = [
  { ...base, slug: "pom-oversized-hoodie", sku: "POM-HD-01", name: "P.O.M. Oversized Hoodie", shortDescription: "Heavyweight oversized hoodie with signature P.O.M. branding.", description: "A heavyweight oversized hoodie built for everyday wear. Dropped shoulders, double-layer hood and signature P.O.M. chest branding.", category: "hoodies", collections: ["luxury", "streetwear"], price: 8900, featured: true, newArrival: true, images: { front: "/images/products/hoodie-black-front.webp", back: "/images/products/hoodie-black-back.webp", gallery: ["/images/products/hoodie-lifestyle.webp", "/images/products/hoodie-ivory-front.webp"], alt: "Black oversized hoodie" }, colors: [BLACK, IVORY], sizes: SIZES, variants: variants("POM-HD-01", [BLACK, IVORY]), createdAt: "2026-11-20" },
  { ...base, slug: "pom-relaxed-sweatpants", sku: "POM-SP-01", name: "P.O.M. Relaxed Sweatpants", shortDescription: "Relaxed-fit heavyweight sweatpants.", description: "Relaxed-fit sweatpants with an elasticated waist, deep pockets and P.O.M. branding at the thigh.", category: "sweatpants", collections: ["streetwear"], price: 7900, newArrival: true, images: { front: "/images/products/sweatpants-front.webp", back: "/images/products/sweatpants-back.webp", gallery: ["/images/products/sweatpants-front-2.webp"], alt: "Black relaxed sweatpants" }, colors: [BLACK], sizes: SIZES, variants: variants("POM-SP-01", [BLACK]), createdAt: "2026-11-18" },
  { ...base, slug: "pom-oversized-t-shirt", sku: "POM-TS-01", name: "P.O.M. Oversized T-Shirt", shortDescription: "Heavyweight boxy tee.", description: "A boxy, heavyweight oversized T-shirt with a ribbed crew neck and signature P.O.M. chest print.", category: "t-shirts", collections: ["streetwear"], price: 4900, featured: true, newArrival: true, images: { front: "/images/products/tee-black-front.webp", back: "/images/products/tee-black-back.webp", gallery: ["/images/products/tee-ivory-front.webp"], alt: "Black oversized T-shirt" }, colors: [BLACK, IVORY], sizes: SIZES, variants: variants("POM-TS-01", [BLACK, IVORY]), createdAt: "2026-11-16" },
  { ...base, slug: "pom-varsity-jacket", sku: "POM-VJ-01", name: "P.O.M. Varsity Jacket", shortDescription: "Black and ivory varsity jacket.", description: "A black and ivory varsity jacket with chenille P lettering, snap closure and striped rib trims.", category: "varsity-jackets", collections: ["varsity", "luxury"], price: 19900, featured: true, newArrival: true, images: { front: "/images/products/varsity-front.webp", back: "/images/products/varsity-back.webp", gallery: ["/images/collections/varsity.webp"], alt: "Black and ivory varsity jacket" }, colors: [BLACK], sizes: SIZES, variants: variants("POM-VJ-01", [BLACK]), createdAt: "2026-11-14" },
  { ...base, slug: "first-release-tracksuit", sku: "POM-TR-01", name: "The First Release Tracksuit", shortDescription: "Limited-edition tracksuit.", description: "Limited-edition tracksuit from The First Release, available in black and burgundy with signature P.O.M. branding.", category: "tracksuits", collections: ["streetwear"], price: 16900, status: "coming-soon", limitedEdition: true, newArrival: true, images: { front: "/images/products/tracksuit-burgundy-front.webp", back: "/images/products/tracksuit-burgundy-flatlay.webp", gallery: ["/images/home/drop-fabric.webp"], alt: "Burgundy limited-edition tracksuit" }, colors: [BURGUNDY, BLACK], sizes: SIZES, variants: variants("POM-TR-01", [BURGUNDY, BLACK]), createdAt: "2026-11-25" },
  { ...base, slug: "pom-ivory-hoodie", sku: "POM-HD-02", name: "P.O.M. Ivory Hoodie", shortDescription: "Ivory oversized hoodie.", description: "The ivory edition of our oversized hoodie with tonal back print.", category: "hoodies", collections: ["luxury"], price: 8900, images: { front: "/images/products/hoodie-ivory-front.webp", back: "/images/products/hoodie-ivory-back.webp", gallery: ["/images/products/hoodie-lifestyle.webp"], alt: "Ivory oversized hoodie" }, colors: [IVORY], sizes: SIZES, variants: variants("POM-HD-02", [IVORY]), createdAt: "2026-10-30" },
  { ...base, slug: "pom-straight-jeans", sku: "POM-JN-01", name: "P.O.M. Straight Jeans", shortDescription: "Washed black straight-leg denim.", description: "Straight-leg washed black denim with tonal P.O.M. hardware.", category: "jeans", collections: ["streetwear"], price: 11900, images: { front: img("photo-1542272604-787c3835535d", 1200), back: img("photo-1495121605193-b116b5b9c5fe", 1200), gallery: [], alt: "Washed black jeans" }, colors: [BLACK], sizes: ["28", "30", "32", "34", "36"], variants: variants("POM-JN-01", [BLACK], ["28", "30", "32", "34", "36"]), createdAt: "2026-10-20" },
  { ...base, slug: "pom-essential-tee-ivory", sku: "POM-TS-02", name: "P.O.M. Essential Tee", shortDescription: "Ivory heavyweight tee.", description: "An ivory heavyweight tee with a minimal P.O.M. wordmark.", category: "t-shirts", collections: ["luxury"], price: 4500, status: "coming-soon", releaseDate: "", images: { front: "/images/products/tee-ivory-front.webp", back: "/images/products/tee-ivory-back.webp", gallery: [], alt: "Ivory heavyweight tee" }, colors: [IVORY], sizes: SIZES, variants: variants("POM-TS-02", [IVORY]), createdAt: "2026-10-10" },
];

export const SEED_COLLECTIONS: Collection[] = [
  { slug: "luxury", name: "Luxury", subtitle: "Collection", description: "Elevated essentials in heavyweight fabrics and refined finishes.", image: IMAGES.luxury },
  { slug: "streetwear", name: "Streetwear", subtitle: "Collection", description: "Oversized silhouettes built for the city and everyday movement.", image: IMAGES.streetwear },
  { slug: "varsity", name: "Varsity", subtitle: "Collection", description: "Classic varsity heritage, re-cut in black and ivory.", image: IMAGES.varsity },
];
