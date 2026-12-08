"use client";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Minus, Plus } from "lucide-react";
import { useCart } from "@/providers/CartProvider";
import { formatPrice } from "@/lib/site";

export function CartView() {
  const { items, setQty, remove, subtotal } = useCart();
  return (
    <div className="container-x py-12 md:py-16">
      <h1 className="font-display text-2xl md:text-3xl uppercase">Your Bag</h1>
      {items.length === 0 ? (
        <div className="py-24 text-center"><p className="text-muted">Your bag is empty.</p><Link href="/shop" className="btn-dark mt-6">Continue Shopping <ArrowRight size={16} /></Link></div>
      ) : (
        <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_380px]">
          <ul className="divide-y divide-line border-y border-line">
            {items.map((i) => (
              <li key={i.sku} className="flex gap-5 py-6">
                <div className="relative h-36 w-28 shrink-0 bg-warm"><Image src={i.image} alt={i.name} fill sizes="112px" className="object-cover" /></div>
                <div className="flex flex-1 flex-col sm:flex-row sm:justify-between">
                  <div>
                    <Link href={`/product/${i.slug}`} className="font-grotesk text-[15px] font-semibold uppercase">{i.name}</Link>
                    <p className="mt-1 text-[13px] text-muted">{i.color} / {i.size} · {formatPrice(i.price)}</p>
                    <button onClick={() => remove(i.sku)} className="mt-3 text-[11px] uppercase tracking-wider underline">Remove</button>
                  </div>
                  <div className="mt-4 flex items-center gap-6 sm:mt-0 sm:flex-col sm:items-end sm:justify-between">
                    <div className="flex items-center border border-line bg-white">
                      <button aria-label="Decrease quantity" className="p-2.5" onClick={() => setQty(i.sku, i.qty - 1)}><Minus size={12} /></button>
                      <span className="w-7 text-center text-[15px] tabular-nums">{i.qty}</span>
                      <button aria-label="Increase quantity" className="p-2.5" disabled={i.qty >= i.maxQty} onClick={() => setQty(i.sku, i.qty + 1)}><Plus size={12} /></button>
                    </div>
                    <p className="font-bold tabular-nums">{formatPrice(i.price * i.qty)}</p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <aside className="h-fit bg-white p-6">
            <p className="eyebrow">Order Summary</p>
            <dl className="mt-6 space-y-3 text-[15px]">
              <div className="flex justify-between"><dt>Subtotal</dt><dd className="tabular-nums">{formatPrice(subtotal)}</dd></div>
              <div className="flex justify-between text-muted"><dt>Shipping</dt><dd>Calculated at checkout</dd></div>
              <div className="flex justify-between text-muted"><dt>Promo code</dt><dd>Applied at checkout</dd></div>
            </dl>
            <div className="mt-6 flex justify-between border-t border-line pt-4 font-bold uppercase"><span>Estimated Total</span><span className="tabular-nums">{formatPrice(subtotal)}</span></div>
            <Link href="/checkout" className="btn-dark mt-6 w-full">Proceed to Checkout <ArrowRight size={16} /></Link>
            <Link href="/shop" className="mt-4 block text-center text-[11px] uppercase tracking-wider underline">Continue Shopping</Link>
          </aside>
        </div>
      )}
    </div>
  );
}
