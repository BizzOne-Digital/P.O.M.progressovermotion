import Link from "next/link";
import type { Product } from "@/lib/types";
import { ProductCard } from "./ProductCard";

export function ProductGrid({ products, cols = 4 }: { products: Product[]; cols?: 3 | 4 }) {
  if (!products.length)
    return (
      <div className="py-24 text-center">
        <p className="font-display text-lg uppercase">No products found</p>
        <p className="mt-2 text-[15px] text-muted">Try adjusting your filters.</p>
        <Link href="/shop" className="btn-outline mt-6">Clear All Filters</Link>
      </div>
    );
  return (
    <ul className={`grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-3 ${cols === 4 ? "lg:grid-cols-4" : ""} lg:gap-x-4`}>
      {products.map((p, i) => <li key={p.slug}><ProductCard product={p} priority={i < 4} /></li>)}
    </ul>
  );
}
