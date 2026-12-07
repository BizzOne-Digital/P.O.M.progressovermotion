import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";
import { getCollections, getProducts } from "@/services/catalog";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const statics = ["", "/shop", "/new-drops", "/categories", "/about", "/contact", "/faq", "/shipping-returns", "/size-guide"];
  const [products, collections] = await Promise.all([getProducts(), getCollections()]);
  return [
    ...statics.map((p) => ({ url: `${SITE.url}${p}` })),
    ...collections.map((c) => ({ url: `${SITE.url}/collections/${c.slug}` })),
    ...products.map((p) => ({ url: `${SITE.url}/product/${p.slug}` })),
  ];
}
