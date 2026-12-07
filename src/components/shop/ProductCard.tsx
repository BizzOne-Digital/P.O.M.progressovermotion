"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, X } from "lucide-react";
import type { Product } from "@/lib/types";
import { formatPrice } from "@/lib/site";
import { useWishlist } from "@/providers/wishlist";
import { ProductPurchase } from "@/components/product/ProductPurchase";

function badge(p: Product) {
  if (p.status === "coming-soon") return "Coming Soon";
  if (!p.variants.some((v) => v.stock > 0)) return "Sold Out";
  if (p.limitedEdition) return "Limited Edition";
  if (p.newArrival) return "New";
  return null;
}

export function ProductCard({ product, priority }: { product: Product; priority?: boolean }) {
  const wl = useWishlist();
  const [quick, setQuick] = useState(false);
  const b = badge(product);
  const liked = wl.has(product.slug);
  return (
    <article className="group">
      <div className="relative aspect-[4/5] overflow-hidden bg-warm/60">
        <Link href={`/product/${product.slug}`} aria-label={product.name} className="absolute inset-0">
          <Image src={product.images.front} alt={product.images.alt} fill priority={priority} sizes="(min-width:1024px) 25vw, (min-width:768px) 33vw, 50vw" className="object-cover transition-opacity duration-700 group-hover:opacity-0" />
          {product.images.back && <Image src={product.images.back} alt="" fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover opacity-0 transition-opacity duration-700 group-hover:opacity-100" />}
        </Link>
        {b && <span className="absolute left-3 top-3 bg-ivory px-2 py-1 text-[9px] font-bold uppercase tracking-[0.15em]">{b}</span>}
        <motion.button whileTap={{ scale: 0.85 }} aria-label={liked ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`} aria-pressed={liked}
          onClick={() => wl.toggle(product.slug)} className="absolute right-2 top-2 p-2">
          <Heart size={18} strokeWidth={1.5} className={liked ? "fill-ink" : ""} />
        </motion.button>
        <button onClick={() => setQuick(true)} className="absolute inset-x-3 bottom-3 h-10 bg-ivory/95 text-[11px] font-bold uppercase tracking-[0.18em] transition-all duration-300 lg:translate-y-3 lg:opacity-0 lg:group-hover:translate-y-0 lg:group-hover:opacity-100 focus:translate-y-0 focus:opacity-100">
          Quick Shop
        </button>
      </div>
      <div className="mt-3 flex items-start justify-between gap-3">
        <div>
          <Link href={`/product/${product.slug}`} className="link-underline font-grotesk text-[12px] md:text-[13px] font-semibold uppercase tracking-[0.06em]">{product.name}</Link>
          <p className="mt-1 text-[13px] font-bold">
            {formatPrice(product.price)}
            {product.compareAtPrice && <s className="ml-2 font-normal text-muted">{formatPrice(product.compareAtPrice)}</s>}
          </p>
        </div>
        {product.colors.length > 1 && (
          <ul className="flex gap-1 pt-1" aria-label="Available colors">
            {product.colors.map((c) => <li key={c.name} title={c.name} className="h-3 w-3 rounded-full border border-line" style={{ background: c.hex }} />)}
          </ul>
        )}
      </div>

      <AnimatePresence>
        {quick && (
          <motion.div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setQuick(false)}>
            <motion.div role="dialog" aria-modal="true" aria-label={`Quick shop ${product.name}`} onClick={(e) => e.stopPropagation()}
              className="relative grid max-h-[90vh] w-full max-w-3xl overflow-y-auto bg-ivory md:grid-cols-2" initial={{ y: 30 }} animate={{ y: 0 }} exit={{ y: 30 }}>
              <button aria-label="Close" autoFocus className="absolute right-3 top-3 z-10 p-2" onClick={() => setQuick(false)}><X size={20} /></button>
              <div className="relative aspect-[4/5] bg-warm"><Image src={product.images.front} alt={product.images.alt} fill sizes="400px" className="object-cover" /></div>
              <div className="p-6 md:p-8">
                <h3 className="font-grotesk text-lg font-semibold uppercase">{product.name}</h3>
                <p className="mt-1 mb-6 font-bold">{formatPrice(product.price)}</p>
                <ProductPurchase product={product} compact onAdded={() => setQuick(false)} />
                <Link href={`/product/${product.slug}`} className="mt-5 inline-block text-[11px] uppercase tracking-wider underline underline-offset-4">View full details</Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  );
}
