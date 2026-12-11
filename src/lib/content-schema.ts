import { z } from "zod";

const url = z.string().trim().max(500).refine((v) => v === "" || v.startsWith("/") || /^https:\/\//.test(v), "Must be https:// or a site path starting with /");
const href = z.string().trim().max(300).refine((v) => v.startsWith("/") || /^https:\/\//.test(v), "Link must start with / or https://");

export const HomepageSchema = z.object({
  announcementEnabled: z.boolean(),
  announcements: z.array(z.object({ text: z.string().max(120), cta: z.string().max(60).optional(), href: href.optional() })).max(6),
  hero: z.array(z.object({ eyebrow: z.string().max(60), title: z.tuple([z.string().max(40), z.string().max(40)]), subtitle: z.string().max(80), description: z.string().max(240), cta: z.string().max(40), href, image: url, mobileImage: url.optional(), alt: z.string().max(160) })).min(1).max(5),
  collectionsEnabled: z.boolean(),
  drop: z.object({ status: z.enum(["upcoming", "active", "ended"]), eyebrow: z.string().max(60), title: z.string().max(60), description: z.string().max(300), fabricImage: url, productImage: url, shopHref: href, upcomingHref: href, releaseDate: z.string().max(40).optional() }),
  newArrivals: z.object({ enabled: z.boolean(), limit: z.number().int().min(1).max(16) }),
  about: z.object({ enabled: z.boolean(), text: z.string().max(800), image: url }),
  newsletter: z.object({ enabled: z.boolean(), heading: z.string().max(80) }),
});

export const SettingsSchema = z.object({
  brandName: z.string().max(60),
  email: z.string().email(),
  logoUrl: url,
  faviconUrl: url,
  social: z.object({ instagram: url, tiktok: url }),
  seoDescription: z.string().max(300),
  currency: z.enum(["USD"]),
  lowStockThreshold: z.number().int().min(0).max(100),
  payments: z.object({ stripe: z.boolean(), paypal: z.boolean() }),
  // Background track (MP3/MP4). Upload to /public/media or use an https URL. Empty = player hidden.
  music: z.object({
    url, title: z.string().max(80), artist: z.string().max(80).default(""),
    links: z.object({ spotify: url, appleMusic: url, youtube: url, instagram: url }).default({ spotify: "", appleMusic: "", youtube: "", instagram: "" }),
  }).default({ url: "", title: "", artist: "", links: { spotify: "", appleMusic: "", youtube: "", instagram: "" } }),
});

export const CollectionsSchema = z.array(z.object({ slug: z.string().regex(/^[a-z0-9-]+$/), name: z.string().max(40), subtitle: z.string().max(40), description: z.string().max(300), image: url })).max(12);

export const FaqSchema = z.array(z.object({ category: z.string().max(60), items: z.array(z.object({ q: z.string().max(200), a: z.string().max(1500) })) }));

export const SizeGuidesSchema = z.array(z.object({
  category: z.string().max(40),
  columns: z.array(z.string().max(30)).max(8), // measurement names, values entered in inches
  rows: z.array(z.object({ size: z.string().max(10), values: z.array(z.number().min(0).max(100)) })),
  notes: z.string().max(600).optional(),
}));

export const ShippingSchema = z.object({
  methods: z.array(z.object({ id: z.string().regex(/^[a-z0-9-]+$/), label: z.string().max(60), price: z.number().int().min(0), estimate: z.string().max(80) })).max(6),
  freeOver: z.number().int().min(0).nullable(),
  processingTime: z.string().max(120),
  regions: z.string().max(200),
});

export const PageSchema = z.object({ title: z.string().max(100), body: z.string().max(30000), published: z.boolean() });

export const CONTENT_SCHEMAS = {
  homepage: HomepageSchema,
  settings: SettingsSchema,
  collections: CollectionsSchema,
  faq: FaqSchema,
  "size-guides": SizeGuidesSchema,
  shipping: ShippingSchema,
  "page-privacy-policy": PageSchema,
  "page-terms-and-conditions": PageSchema,
} as const;
export type ContentKey = keyof typeof CONTENT_SCHEMAS;
export type ContentData<K extends ContentKey> = z.infer<(typeof CONTENT_SCHEMAS)[K]>;
