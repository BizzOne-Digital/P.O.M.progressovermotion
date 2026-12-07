import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProduct, getProducts } from "@/services/catalog";
import { Breadcrumbs } from "@/components/shared/PageHeader";
import { Gallery } from "@/components/product/Gallery";
import { ProductPurchase } from "@/components/product/ProductPurchase";
import { Accordion } from "@/components/product/Accordion";
import { ProductGrid } from "@/components/shop/ProductGrid";
import { formatPrice, SITE, CATEGORIES } from "@/lib/site";

export const revalidate = 300;
export async function generateStaticParams() { return (await getProducts()).map((p) => ({ slug: p.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  if (!p) return {};
  return { title: p.name, description: p.shortDescription, alternates: { canonical: `/product/${p.slug}` }, openGraph: { images: [p.images.front] } };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getProduct((await params).slug);
  if (!p) notFound();
  const all = await getProducts();
  const related = all.filter((x) => x.slug !== p.slug && x.category === p.category).slice(0, 4);
  const look = all.filter((x) => x.slug !== p.slug && x.category !== p.category && x.collections.some((c) => p.collections.includes(c))).slice(0, 4);
  const cat = CATEGORIES.find((c) => c.slug === p.category);
  const inStock = p.variants.some((v) => v.stock > 0);
  const ld = {
    "@context": "https://schema.org", "@type": "Product", name: p.name, sku: p.sku, description: p.description, image: [p.images.front, p.images.back].filter(Boolean),
    brand: { "@type": "Brand", name: SITE.fullName },
    offers: { "@type": "Offer", priceCurrency: SITE.currency, price: (p.price / 100).toFixed(2), url: `${SITE.url}/product/${p.slug}`,
      availability: p.status === "coming-soon" ? "https://schema.org/PreOrder" : inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock" },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <div className="container-x py-8">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Shop", href: "/shop" }, ...(cat ? [{ label: cat.name, href: `/shop?category=${cat.slug}` }] : []), { label: p.name }]} />
        <div className="mt-8 grid gap-10 lg:grid-cols-[3fr_2fr] lg:gap-14">
          <Gallery images={[p.images.front, p.images.back, ...p.images.gallery].filter(Boolean) as string[]} alt={p.images.alt} />
          <div className="lg:sticky lg:top-28 lg:self-start">
            <p className="eyebrow text-muted">{p.collections.map((c) => `${c} collection`).join(" · ")}</p>
            <h1 className="mt-3 font-grotesk text-2xl md:text-3xl font-bold uppercase">{p.name}</h1>
            <p className="mt-3 text-lg font-bold">{formatPrice(p.price)}{p.compareAtPrice && <s className="ml-3 text-base font-normal text-muted">{formatPrice(p.compareAtPrice)}</s>}</p>
            <p className="mt-5 text-[14px] leading-relaxed text-ink/80">{p.description}</p>
            <div className="mt-8"><ProductPurchase product={p} /></div>
            <div className="mt-10">
              <Accordion items={[
                { title: "Product Details", body: <p>{p.description}</p> },
                { title: "Materials & Care", body: <><p>{p.material}</p><p className="mt-2">{p.care}</p></> },
                { title: "Fit & Sizing", body: <p>{p.fit} See our <Link href="/size-guide" className="underline">size guide</Link>.</p> },
                { title: "Shipping & Returns", body: <p>Returns and exchanges accepted within 14 days of delivery on unworn items with original tags. <Link href="/shipping-returns" className="underline">Full policy</Link>.</p> },
              ]} />
            </div>
          </div>
        </div>
      </div>
      {look.length > 0 && <section className="container-x py-14"><h2 className="mb-8 font-display text-xl uppercase">Complete the Look</h2><ProductGrid products={look} /></section>}
      {related.length > 0 && <section className="container-x pb-16"><h2 className="mb-8 font-display text-xl uppercase">You May Also Like</h2><ProductGrid products={related} /></section>}
    </>
  );
}
