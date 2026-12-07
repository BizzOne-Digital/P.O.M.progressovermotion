import { Hero } from "@/components/home/Hero";
import { CollectionCards } from "@/components/home/CollectionCards";
import { DropSection } from "@/components/home/DropSection";
import { NewArrivals } from "@/components/home/NewArrivals";
import { AboutSection } from "@/components/home/AboutSection";
import { Newsletter } from "@/components/home/Newsletter";
import { getCollections, getProducts } from "@/services/catalog";
import { getContent } from "@/services/content";
import { SITE } from "@/lib/site";

export const revalidate = 300;

export default async function HomePage() {
  const [products, collections, home, settings] = await Promise.all([getProducts(), getCollections(), getContent("homepage"), getContent("settings")]);
  const arrivals = products.filter((p) => p.newArrival && p.status === "active").slice(0, home.newArrivals.limit);
  const orgLd = { "@context": "https://schema.org", "@type": "Organization", name: SITE.fullName, url: SITE.url, email: settings.email, ...(settings.logoUrl ? { logo: settings.logoUrl.startsWith("/") ? `${SITE.url}${settings.logoUrl}` : settings.logoUrl } : {}), sameAs: Object.values(settings.social).filter(Boolean) };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgLd).replace(/</g, "\\u003c") }} />
      <Hero slides={home.hero} />
      {home.collectionsEnabled && <CollectionCards collections={collections} />}
      <DropSection drop={home.drop} />
      {home.newArrivals.enabled && <NewArrivals products={arrivals} />}
      {home.about.enabled && <AboutSection image={home.about.image} text={home.about.text} />}
      {home.newsletter.enabled && <Newsletter heading={home.newsletter.heading} />}
    </>
  );
}
