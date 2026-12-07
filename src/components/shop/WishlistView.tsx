"use client";
import Link from "next/link";
import type { Product } from "@/lib/types";
import { useWishlist } from "@/providers/wishlist";
import { ProductCard } from "./ProductCard";

export function WishlistView({ products }: { products: Product[] }) {
  const { list } = useWishlist();
  const items = products.filter((p) => list.includes(p.slug));
  return (
    <div className="container-x py-14">
      <h1 className="font-display text-2xl uppercase">Wishlist</h1>
      {items.length === 0 ? <div className="py-20 text-center"><p className="text-muted">No saved items yet.</p><Link href="/shop" className="btn-dark mt-6">Shop Now</Link></div>
        : <ul className="mt-10 grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-3 lg:grid-cols-4">{items.map((p) => <li key={p.slug}><ProductCard product={p} /></li>)}</ul>}
    </div>
  );
}
