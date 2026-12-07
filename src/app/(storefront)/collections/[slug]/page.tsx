import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCollections, queryProducts, type ShopQuery } from "@/services/catalog";
import { PageBanner } from "@/components/shared/PageHeader";
import { ProductGrid } from "@/components/shop/ProductGrid";

export async function generateStaticParams() { return (await getCollections()).map((c) => ({ slug: c.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const c = (await getCollections()).find((x) => x.slug === slug);
  return c ? { title: `${c.name} Collection`, description: c.description, alternates: { canonical: `/collections/${c.slug}` } } : {};
}

export default async function CollectionPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<ShopQuery> }) {
  const { slug } = await params;
  const c = (await getCollections()).find((x) => x.slug === slug);
  if (!c) notFound();
  const res = await queryProducts({ ...(await searchParams), collection: slug });
  return (
    <>
      <PageBanner eyebrow={`${res.total} Products`} title={`${c.name} Collection`} description={c.description} image={c.image} crumbs={[{ label: "Home", href: "/" }, { label: "Collections", href: "/categories" }, { label: c.name }]} />
      <div className="container-x py-12"><ProductGrid products={res.items} /></div>
    </>
  );
}
