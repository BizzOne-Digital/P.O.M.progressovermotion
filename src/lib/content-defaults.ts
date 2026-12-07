import type { ContentData, ContentKey } from "./content-schema";
import { IMAGES, SEED_COLLECTIONS } from "./seed-data";

/** Defaults shown until admin saves content. Only business-confirmed facts — no invented fees, dates or claims. */
export const CONTENT_DEFAULTS: { [K in ContentKey]: ContentData<K> } = {
  homepage: {
    announcementEnabled: true,
    announcements: [
      { text: "Limited-edition drop — now live", cta: "Shop the First Release", href: "/new-drops" },
      { text: "Exclusive drops", cta: "Sign up for early access", href: "/#newsletter" },
      { text: "Progress over motion — move with purpose", cta: "Our Story", href: "/about" },
    ],
    hero: [
      { eyebrow: "P . O . M .", title: ["Progress", "Over Motion —"], subtitle: "More than clothing. It's a mindset.", description: "Premium streetwear and lifestyle apparel built on ambition, discipline, and continuous growth.", cta: "Shop Now", href: "/shop", image: IMAGES.heroMain, mobileImage: IMAGES.heroMainMobile, alt: "Models in oversized black and ivory streetwear against concrete" },
      { eyebrow: "Limited-edition drop", title: ["The First", "Release —"], subtitle: "Black & burgundy tracksuits.", description: "Signature P.O.M. tracksuits and matching oversized T-shirts. Limited quantities.", cta: "Shop the Drop", href: "/new-drops", image: IMAGES.heroDrop, mobileImage: IMAGES.heroDropMobile, alt: "Tracksuit campaign" },
      { eyebrow: "P . O . M .", title: ["Move With", "Purpose —"], subtitle: "Built for those who refuse to settle.", description: "Luxury aesthetics, modern streetwear and timeless design. Quality, comfort and detail.", cta: "Explore Collections", href: "/categories", image: IMAGES.heroPurpose, mobileImage: IMAGES.heroPurposeMobile, alt: "Luxury streetwear campaign" },
    ],
    collectionsEnabled: true,
    drop: { status: "active", eyebrow: "Limited-Edition Drop", title: "The First Release", description: "Black and red tracksuits and matching oversized T-shirts with signature P.O.M. branding.", fabricImage: IMAGES.fabric, productImage: IMAGES.dropFlat, shopHref: "/new-drops", upcomingHref: "/#newsletter", releaseDate: "" },
    newArrivals: { enabled: true, limit: 8 },
    about: { enabled: true, text: "P.O.M. — Progress Over Motion is a premium streetwear and lifestyle brand built on the belief that movement means nothing without purpose. We represent ambition, discipline, individuality, and continuous growth.", image: IMAGES.concrete },
    newsletter: { enabled: true, heading: "Get Exclusive Drops & Early Access" },
  },
  settings: {
    brandName: "P.O.M.", email: "info@wearpom.com", logoUrl: "/images/brand/logo-white.png", faviconUrl: "",
    social: { instagram: "", tiktok: "" },
    seoDescription: "Premium streetwear and lifestyle apparel built on ambition, discipline, and continuous growth. More than clothing. It's a mindset.",
    currency: "USD", lowStockThreshold: 3, payments: { stripe: true, paypal: true },
  },
  collections: SEED_COLLECTIONS,
  faq: [
    { category: "Orders", items: [{ q: "How do I track my order?", a: "Use the Order Tracking page with your order number and the email used at checkout." }, { q: "How do I contact you about my order?", a: "Email info@wearpom.com with your order number." }] },
    { category: "Payments", items: [{ q: "Which payment methods do you accept?", a: "Card payments (including Apple Pay where supported) and PayPal, as shown at checkout." }] },
    { category: "Shipping", items: [{ q: "Where do you ship?", a: "We ship nationwide. Rates and estimated delivery times are shown at checkout." }] },
    { category: "Returns", items: [{ q: "What is your return policy?", a: "Returns and exchanges are accepted within 14 days of delivery. Items must be unworn, unwashed, undamaged, with all original tags attached." }, { q: "Who pays for return shipping?", a: "Customers are responsible for return shipping unless the item is defective or incorrect." }, { q: "Can I return final-sale items?", a: "Final-sale items cannot be returned, except where required by law." }] },
    { category: "Product Sizing", items: [{ q: "How do your pieces fit?", a: "Most styles are cut oversized. See the Size Guide and each product's Fit & Sizing notes." }] },
    { category: "Account", items: [{ q: "Do I need an account to order?", a: "No. Guest checkout is available. An account lets you view order history and save addresses." }] },
    { category: "Limited-Edition Drops", items: [{ q: "How do I get early access?", a: "Sign up to the newsletter for exclusive drops and early access." }] },
  ],
  "size-guides": ["T-Shirts", "Hoodies", "Tracksuits", "Sweatpants", "Jeans", "Shorts", "Varsity Jackets"].map((category) => ({ category, columns: [], rows: [], notes: "" })),
  shipping: { methods: [], freeOver: null, processingTime: "", regions: "Nationwide" },
  "page-privacy-policy": { title: "Privacy Policy", body: "", published: false },
  "page-terms-and-conditions": { title: "Terms & Conditions", body: "", published: false },
};
