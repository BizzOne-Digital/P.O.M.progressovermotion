import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CATEGORIES } from "@/lib/site";
import { getCollections, getProducts } from "@/services/catalog";
import { PageBanner } from "@/components/shared/PageHeader";
import { CollectionCards } from "@/components/home/CollectionCards";

export const metadata: Metadata = { title: "Categories & Collections", description: "Browse P.O.M. categories and collections.", alternates: { canonical: "/categories" } };

export default async function CategoriesPage() {
  const [products, collections] = await Promise.all([getProducts(), getCollections()]);
  return (
    <>
      <PageBanner eyebrow="Browse" title="Categories & Collections" crumbs={[{ label: "Home", href: "/" }, { label: "Categories" }]} />
      <CollectionCards collections={collections} />
      <section className="container-x pb-20">
        <h2 className="mb-8 font-display text-xl uppercase">Shop by Category</h2>
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
          {CATEGORIES.map((c) => {
            const items = c.slug === "new-drops" ? products.filter((p) => p.newArrival || p.limitedEdition) : products.filter((p) => p.category === c.slug);
            const cover = items[0]?.images.front;
            return (
              <li key={c.slug}>
                <Link href={c.slug === "new-drops" ? "/new-drops" : `/shop?category=${c.slug}`} className="group relative block aspect-[4/5] overflow-hidden bg-ink text-white">
                  {cover && <Image src={cover} alt="" fill sizes="20vw" className="object-cover opacity-80 transition-transform duration-700 group-hover:scale-105" />}
                  <span className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                  <span className="absolute bottom-5 left-5"><span className="block font-display text-[15px] uppercase">{c.name}</span><span className="text-[11px] uppercase tracking-[0.15em] text-white/80">{items.length ? `${items.length} products` : "Coming Soon"}</span></span>
                  <ArrowRight size={16} className="absolute bottom-5 right-5 transition-transform group-hover:translate-x-1" />
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
