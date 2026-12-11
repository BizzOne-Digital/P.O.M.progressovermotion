import type { ContentData, ContentKey } from "./content-schema";
import { IMAGES, SEED_COLLECTIONS } from "./seed-data";

/** Defaults shown until admin saves content. Only business-confirmed facts — no invented fees, dates or claims. */
export const CONTENT_DEFAULTS: { [K in ContentKey]: ContentData<K> } = {
  homepage: {
    announcementEnabled: true,
    announcements: [
      { text: "First Drop — Coming Soon", cta: "Get Early Access", href: "/#newsletter" },
      { text: "Exclusive drops", cta: "Sign up for early access", href: "/#newsletter" },
      { text: "Progress over motion — move with purpose", cta: "Our Story", href: "/about" },
    ],
    hero: [
      { eyebrow: "First Drop — Coming Soon", title: ["The First", "Release —"], subtitle: "Black & burgundy tracksuits.", description: "Signature P.O.M. tracksuits and matching oversized T-shirts. Limited quantities. Sign up to be first in line.", cta: "Get Early Access", href: "/#newsletter", image: IMAGES.heroDrop, mobileImage: IMAGES.heroDropMobile, alt: "Black and burgundy P.O.M. tracksuit campaign" },
      { eyebrow: "", title: ["Progress", "Over Motion —"], subtitle: "More than clothing. It's a mindset.", description: "Premium streetwear and lifestyle apparel built on ambition, discipline, and continuous growth.", cta: "Explore Collections", href: "/categories", image: IMAGES.heroMain, mobileImage: IMAGES.heroMainMobile, alt: "Models in oversized black and ivory P.O.M. streetwear against concrete" },
      { eyebrow: "", title: ["Move With", "Purpose —"], subtitle: "Built for those who refuse to settle.", description: "Luxury aesthetics, modern streetwear and timeless design. Quality, comfort and detail.", cta: "Our Story", href: "/about", image: IMAGES.heroPurpose, mobileImage: IMAGES.heroPurposeMobile, alt: "P.O.M. luxury streetwear campaign" },
    ],
    collectionsEnabled: true,
    drop: { status: "upcoming", eyebrow: "Limited-Edition Drop", title: "The First Release", description: "Black and red tracksuits and matching oversized T-shirts with signature P.O.M. branding. The first drop is coming soon — join the list for early access.", fabricImage: IMAGES.fabric, productImage: IMAGES.dropFlat, shopHref: "/new-drops", upcomingHref: "/#newsletter", releaseDate: "" },
    newArrivals: { enabled: true, limit: 8 },
    about: { enabled: true, text: "P.O.M. — Progress Over Motion is a premium streetwear and lifestyle brand built on the belief that movement means nothing without purpose. We represent ambition, discipline, individuality, and continuous growth.", image: IMAGES.concrete },
    newsletter: { enabled: true, heading: "Get Exclusive Drops & Early Access" },
  },
  settings: {
    brandName: "P.O.M.", email: "info@wearpom.com", logoUrl: "/images/brand/logo-white.png", faviconUrl: "",
    social: { instagram: "", tiktok: "" },
    seoDescription: "Premium streetwear and lifestyle apparel built on ambition, discipline, and continuous growth. More than clothing. It's a mindset.",
    currency: "USD", lowStockThreshold: 3, payments: { stripe: true, paypal: true },
    music: {
      url: "/media/2iz-whole-lotta.m4a", title: "Whole Lotta", artist: "2iz",
      links: {
        spotify: "https://open.spotify.com/artist/1vZZxm65TvI0lySZF4rbQD",
        appleMusic: "https://music.apple.com/us/artist/2iz/1836538743",
        youtube: "https://www.youtube.com/@official2iz",
        instagram: "https://www.instagram.com/official2iz",
      },
    },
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
