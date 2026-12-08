"use client";
import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, ArrowRight } from "lucide-react";
import { Drawer } from "@/components/shared/Drawer";
import { useCart } from "@/providers/CartProvider";
import { formatPrice } from "@/lib/site";

export function CartDrawer() {
  const { open, setOpen, items, setQty, remove, subtotal, count } = useCart();
  const close = () => setOpen(false);
  return (
    <Drawer open={open} onClose={close} title={`Your Bag (${count})`}>
      {items.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-6 px-6 text-center">
          <p className="font-display text-lg uppercase">Your bag is empty</p>
          <Link href="/shop" onClick={close} className="btn-dark">Shop Now <ArrowRight size={16} /></Link>
        </div>
      ) : (
        <>
          <ul className="flex-1 divide-y divide-line overflow-y-auto px-6">
            {items.map((i) => (
              <li key={i.sku} className="flex gap-4 py-5">
                <div className="relative h-28 w-22 shrink-0 bg-warm"><Image src={i.image} alt={i.name} fill sizes="90px" className="object-cover" /></div>
                <div className="flex flex-1 flex-col">
                  <Link href={`/product/${i.slug}`} onClick={close} className="font-grotesk text-[15px] font-semibold uppercase">{i.name}</Link>
                  <p className="mt-1 text-[13px] text-muted">{i.color} / {i.size}</p>
                  <div className="mt-auto flex items-center justify-between">
                    <div className="flex items-center border border-line">
                      <button aria-label="Decrease quantity" className="p-2" onClick={() => setQty(i.sku, i.qty - 1)}><Minus size={12} /></button>
                      <span className="w-6 text-center text-[13px] tabular-nums" aria-live="polite">{i.qty}</span>
                      <button aria-label="Increase quantity" className="p-2" disabled={i.qty >= i.maxQty} onClick={() => setQty(i.sku, i.qty + 1)}><Plus size={12} /></button>
                    </div>
                    <p className="text-[15px] font-bold tabular-nums">{formatPrice(i.price * i.qty)}</p>
                  </div>
                  <button onClick={() => remove(i.sku)} className="mt-2 self-start text-[11px] uppercase tracking-wider text-muted underline">Remove</button>
                </div>
              </li>
            ))}
          </ul>
          <div className="border-t border-line p-6">
            <div className="flex justify-between text-[15px] font-bold uppercase tracking-wider"><span>Subtotal</span><span className="tabular-nums">{formatPrice(subtotal)}</span></div>
            <p className="mt-1 text-[13px] text-muted">Shipping, taxes and discounts are calculated at checkout.</p>
            <Link href="/cart" onClick={close} className="btn-dark mt-5 w-full">View Bag &amp; Checkout <ArrowRight size={16} /></Link>
          </div>
        </>
      )}
    </Drawer>
  );
}
