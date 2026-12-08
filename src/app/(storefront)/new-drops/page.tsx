import type { Metadata } from "next";
import { queryProducts } from "@/services/catalog";
import { PageBanner } from "@/components/shared/PageHeader";
import { ProductGrid } from "@/components/shop/ProductGrid";
import { IMAGES } from "@/lib/seed-data";

export const metadata: Metadata = { title: "New Drops", description: "The latest P.O.M. releases and limited-edition drops.", alternates: { canonical: "/new-drops" } };

export default async function NewDropsPage() {
  const res = await queryProducts({ category: "new-drops" });
  return (
    <>
      <PageBanner eyebrow="First Drop — Coming Soon" title="The First Release" description="Black and red tracksuits and matching oversized T-shirts with signature P.O.M. branding. Sign up on the homepage for early access." image={IMAGES.heroDrop} crumbs={[{ label: "Home", href: "/" }, { label: "New Drops" }]} />
      <div className="container-x py-12"><ProductGrid products={res.items} /></div>
    </>
  );
}
