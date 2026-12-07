import type { Metadata } from "next";
import Link from "next/link";
import { SlidersHorizontal } from "lucide-react";
import { PageBanner } from "@/components/shared/PageHeader";
import { ShopFilters } from "@/components/shop/ShopFilters";
import { ProductGrid } from "@/components/shop/ProductGrid";
import { queryProducts, type ShopQuery } from "@/services/catalog";
import { IMAGES } from "@/lib/seed-data";

export const metadata: Metadata = { title: "Shop All", description: "Shop premium P.O.M. streetwear — hoodies, tracksuits, T-shirts, sweatpants, varsity jackets and more.", alternates: { canonical: "/shop" } };

export default async function ShopPage({ searchParams }: { searchParams: Promise<ShopQuery> }) {
  const sq = await searchParams;
  const res = await queryProducts(sq);
  const more = new URLSearchParams({ ...(sq as Record<string, string>), page: String(res.page + 1) });
  return (
    <>
      <PageBanner eyebrow="P.O.M." title={sq.q ? `Results for “${sq.q}”` : "Shop All"} image={IMAGES.heroPurpose} crumbs={[{ label: "Home", href: "/" }, { label: "Shop" }]} />
      <div className="container-x grid gap-10 py-12 lg:grid-cols-[240px_1fr]">
        <aside className="hidden lg:block"><ShopFilters sq={sq} /></aside>
        <div>
          <div className="mb-6 flex items-center justify-between">
            <p className="text-[12px] uppercase tracking-[0.15em] text-muted" aria-live="polite">{res.total} {res.total === 1 ? "Product" : "Products"}</p>
            <details className="lg:hidden group">
              <summary className="btn-outline h-10 cursor-pointer list-none px-4"><SlidersHorizontal size={14} /> Filter &amp; Sort</summary>
              <div className="fixed inset-0 z-50 overflow-y-auto bg-ivory p-6"><p className="eyebrow mb-6">Filter &amp; Sort</p><ShopFilters sq={sq} /></div>
            </details>
          </div>
          <ProductGrid products={res.items} cols={3} />
          {res.page < res.pages && <div className="mt-12 text-center"><Link href={`/shop?${more}`} scroll={false} className="btn-outline">Load More</Link></div>}
        </div>
      </div>
    </>
  );
}
