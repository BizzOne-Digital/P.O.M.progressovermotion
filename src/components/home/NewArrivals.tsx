"use client";
import { useRef } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import type { Product } from "@/lib/types";
import { ProductCard } from "@/components/shop/ProductCard";
import { Reveal } from "@/components/shared/Reveal";

export function NewArrivals({ products }: { products: Product[] }) {
  const track = useRef<HTMLUListElement>(null);
  const scroll = (d: number) => track.current?.scrollBy({ left: d * track.current.clientWidth * 0.5, behavior: "smooth" });
  if (!products.length) return null;
  return (
    <section className="bg-[#F3EFE7] py-14 md:py-16" aria-labelledby="na-title">
      <div className="container-x">
        <div className="mb-8 flex items-end justify-between">
          <h2 id="na-title" className="font-display text-xl md:text-2xl uppercase tracking-[0.06em]">New Arrivals</h2>
          <Link href="/shop?sort=newest" className="group flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.15em]"><span className="link-underline">View All Products</span> <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" /></Link>
        </div>
        <div className="relative">
          {products.length > 4 && <button aria-label="Previous products" onClick={() => scroll(-1)} className="absolute -left-4 top-[40%] z-10 hidden h-9 w-9 place-items-center rounded-full border border-line bg-white md:grid"><ChevronLeft size={16} /></button>}
          <ul ref={track} className="grid snap-x snap-mandatory auto-cols-[calc(50%-6px)] grid-flow-col gap-3 overflow-x-auto scroll-smooth md:auto-cols-[calc(33.333%-8px)] lg:auto-cols-[calc(25%-12px)] lg:gap-4 [scrollbar-width:none]">
            {products.map((p, n) => <li key={p.slug} className="snap-start"><Reveal delay={Math.min(n, 4) * 0.08}><ProductCard product={p} /></Reveal></li>)}
          </ul>
          {products.length > 4 && <button aria-label="Next products" onClick={() => scroll(1)} className="absolute -right-4 top-[40%] z-10 hidden h-9 w-9 place-items-center rounded-full border border-line bg-white md:grid"><ChevronRight size={16} /></button>}
        </div>
      </div>
    </section>
  );
}
