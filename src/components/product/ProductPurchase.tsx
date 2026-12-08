"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { Heart, Minus, Plus } from "lucide-react";
import { toast } from "sonner";
import clsx from "clsx";
import type { Product } from "@/lib/types";
import { useCart } from "@/providers/CartProvider";
import { useWishlist } from "@/providers/wishlist";

export function ProductPurchase({ product, compact, onAdded }: { product: Product; compact?: boolean; onAdded?: () => void }) {
  const { add } = useCart();
  const wl = useWishlist();
  const [color, setColor] = useState(product.colors[0]?.name ?? "");
  const [size, setSize] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const comingSoon = product.status === "coming-soon";
  const stockFor = (s: string) => product.variants.find((v) => v.color === color && v.size === s)?.stock ?? 0;
  const variant = useMemo(() => product.variants.find((v) => v.color === color && v.size === size), [product, color, size]);
  const stock = variant?.stock ?? 0;

  function addToBag() {
    if (comingSoon) return;
    if (!size || !variant) return toast.error("Please select a size.");
    if (stock < 1) return toast.error("This size is sold out.");
    add({ sku: variant.sku, slug: product.slug, name: product.name, image: product.images.front, color, size, price: variant.price ?? product.price, qty, maxQty: Math.min(stock, 10) });
    onAdded?.();
  }

  return (
    <div className="space-y-6">
      {product.colors.length > 0 && (
        <fieldset>
          <legend className="eyebrow tracking-[0.2em]">Color — <span className="font-medium normal-case tracking-normal">{color}</span></legend>
          <div className="mt-3 flex gap-2">
            {product.colors.map((c) => (
              <button key={c.name} type="button" aria-label={c.name} aria-pressed={c.name === color} onClick={() => { setColor(c.name); setSize(null); }}
                className={clsx("h-8 w-8 rounded-full border-2 p-0.5", c.name === color ? "border-ink" : "border-transparent")}>
                <span className="block h-full w-full rounded-full border border-line" style={{ background: c.hex }} />
              </button>
            ))}
          </div>
        </fieldset>
      )}
      <fieldset>
        <div className="flex items-center justify-between">
          <legend className="eyebrow tracking-[0.2em]">Size</legend>
          <Link href="/size-guide" className="text-[11px] uppercase tracking-wider underline underline-offset-4">Size Guide</Link>
        </div>
        <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-6">
          {product.sizes.map((s) => {
            const out = stockFor(s) < 1;
            return (
              <button key={s} type="button" disabled={out || comingSoon} aria-pressed={s === size} onClick={() => setSize(s)}
                className={clsx("h-11 border text-[12px] font-semibold transition-colors", s === size ? "border-ink bg-ink text-ivory" : "border-line bg-white hover:border-ink", out && "cursor-not-allowed text-muted line-through opacity-50")}>
                {s}<span className="sr-only">{out ? " (sold out)" : ""}</span>
              </button>
            );
          })}
        </div>
        <p className="mt-2 h-4 text-[12px] text-muted" aria-live="polite">
          {comingSoon ? "Coming soon — not yet available to purchase." : size ? (stock < 1 ? "Sold out" : stock <= 3 ? `Only ${stock} left` : "In stock") : ""}
        </p>
      </fieldset>
      {!compact && (
        <div className="flex items-center gap-4">
          <span className="eyebrow tracking-[0.2em]">Qty</span>
          <div className="flex items-center border border-line bg-white">
            <button type="button" aria-label="Decrease quantity" className="p-3" onClick={() => setQty((q) => Math.max(1, q - 1))}><Minus size={14} /></button>
            <span className="w-8 text-center text-[15px] tabular-nums">{qty}</span>
            <button type="button" aria-label="Increase quantity" className="p-3" onClick={() => setQty((q) => Math.min(10, Math.max(1, stock || 10), q + 1))}><Plus size={14} /></button>
          </div>
        </div>
      )}
      <div className="flex gap-2">
        <button type="button" onClick={addToBag} disabled={comingSoon} className="btn-dark h-13 flex-1 disabled:cursor-not-allowed disabled:opacity-50">
          {comingSoon ? "Coming Soon" : "Add to Bag"}
        </button>
        <button type="button" aria-label={wl.has(product.slug) ? "Remove from wishlist" : "Add to wishlist"} aria-pressed={wl.has(product.slug)} onClick={() => wl.toggle(product.slug)} className="grid h-13 w-13 place-items-center border border-ink">
          <Heart size={18} className={wl.has(product.slug) ? "fill-ink" : ""} />
        </button>
      </div>
    </div>
  );
}
