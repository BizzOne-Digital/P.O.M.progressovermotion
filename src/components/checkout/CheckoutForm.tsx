"use client";
import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import { Lock } from "lucide-react";
import { useCart } from "@/providers/CartProvider";
import { formatPrice } from "@/lib/site";

type Method = { id: string; label: string; price: number; estimate: string };
type Quote = { lines: { sku: string; name: string; color: string; size: string; image: string; unitPrice: number; qty: number; lineTotal: number }[]; subtotal: number; discount: number; shipping: number; total: number; promoCode?: string; shippingMethods: Method[]; errors: string[]; providers: { stripe: boolean; paypal: boolean } };
const ADDR = ["name", "line1", "line2", "city", "state", "postalCode", "phone"] as const;
const LABEL: Record<string, string> = { name: "Full name", line1: "Address", line2: "Apartment, suite (optional)", city: "City", state: "State", postalCode: "ZIP code", phone: "Phone (optional, for delivery)" };
type Addr = Record<(typeof ADDR)[number], string>;
const empty: Addr = { name: "", line1: "", line2: "", city: "", state: "", postalCode: "", phone: "" };

export function CheckoutForm({ defaultEmail, defaultAddress, loggedIn }: { defaultEmail?: string; defaultAddress?: Partial<Addr>; loggedIn: boolean }) {
  const { items } = useCart();
  const [email, setEmail] = useState(defaultEmail ?? "");
  const [ship, setShip] = useState<Addr>({ ...empty, ...defaultAddress });
  const [same, setSame] = useState(true);
  const [bill, setBill] = useState<Addr>(empty);
  const [method, setMethod] = useState<string>();
  const [promo, setPromo] = useState("");
  const [applied, setApplied] = useState<string>();
  const [quote, setQuote] = useState<Quote | null>(null);
  const [qErr, setQErr] = useState<string>();
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async (code?: string) => {
    if (!items.length) return;
    const r = await fetch("/api/checkout/quote", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ items: items.map((i) => ({ sku: i.sku, qty: i.qty })), promoCode: code, shippingMethodId: method }) });
    const d = await r.json();
    if (!r.ok) { setQErr(d.error); return; }
    setQuote(d); setQErr(undefined);
    if (!method && d.shippingMethods[0]) setMethod(d.shippingMethods[0].id);
    return d as Quote;
  }, [items, method]);
  useEffect(() => { refresh(applied); }, [refresh, applied]);

  async function applyPromo() {
    const d = await refresh(promo);
    if (d?.promoCode) { setApplied(d.promoCode); toast.success("Promo code applied."); }
    else if (d) toast.error(d.errors.find((e) => /promo|code|minimum|apply/i.test(e)) ?? "Invalid code.");
  }

  async function pay(provider: "stripe" | "paypal") {
    setBusy(true);
    try {
      const r = await fetch("/api/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
        items: items.map((i) => ({ sku: i.sku, qty: i.qty })), email, shippingAddress: ship, billingSameAsShipping: same, billingAddress: same ? undefined : bill,
        shippingMethodId: method, promoCode: applied, provider }) });
      const d = await r.json();
      if (!r.ok || !d.url) throw new Error(d.error || "Could not start payment.");
      window.location.href = d.url;
    } catch (e) { toast.error((e as Error).message); setBusy(false); }
  }

  if (!items.length) return <div className="py-24 text-center"><p className="text-muted">Your bag is empty.</p><Link href="/shop" className="btn-dark mt-6">Shop Now</Link></div>;
  if (qErr) return <div className="py-24 text-center"><p className="font-display uppercase">Checkout unavailable</p><p className="mt-3 text-muted">{qErr}</p></div>;

  const addrFields = (a: Addr, set: (a: Addr) => void, prefix: string) => (
    <div className="grid gap-4 sm:grid-cols-2">
      {ADDR.map((k) => (
        <div key={k} className={k === "line1" || k === "name" ? "sm:col-span-2" : ""}>
          <label htmlFor={`${prefix}-${k}`} className="text-[11px] font-semibold uppercase tracking-[0.15em]">{LABEL[k]}</label>
          <input id={`${prefix}-${k}`} required={!["line2", "phone"].includes(k)} value={a[k]} onChange={(e) => set({ ...a, [k]: e.target.value })} className="field mt-1.5"
            autoComplete={{ name: "name", line1: "address-line1", line2: "address-line2", city: "address-level2", state: "address-level1", postalCode: "postal-code", phone: "tel" }[k]} />
        </div>
      ))}
    </div>
  );
  const noShipping = quote && quote.shippingMethods.length === 0;
  const noProvider = quote && !quote.providers.stripe && !quote.providers.paypal;
  const canPay = quote && !quote.errors.filter((e) => !/promo|code/i.test(e)).length && !noShipping && !busy;

  return (
    <form onSubmit={(e) => { e.preventDefault(); if (quote?.providers.stripe) pay("stripe"); }} className="grid gap-12 lg:grid-cols-[1fr_400px]">
      <div className="space-y-10">
        <section>
          <div className="flex items-baseline justify-between"><h2 className="eyebrow">Contact</h2>{!loggedIn && <Link href="/login?next=/checkout" className="text-[13px] underline">Log in for faster checkout</Link>}</div>
          <label htmlFor="co-email" className="sr-only">Email</label>
          <input id="co-email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address" className="field mt-4" />
        </section>
        <section><h2 className="eyebrow mb-4">Shipping Address <span className="normal-case tracking-normal text-muted">(United States)</span></h2>{addrFields(ship, setShip, "ship")}</section>
        <section>
          <label className="flex items-center gap-2 text-[15px]"><input type="checkbox" checked={same} onChange={(e) => setSame(e.target.checked)} className="accent-ink" /> Billing address same as shipping</label>
          {!same && <div className="mt-4">{addrFields(bill, setBill, "bill")}</div>}
        </section>
        <section>
          <h2 className="eyebrow mb-4">Shipping Method</h2>
          {noShipping ? <p className="text-[15px] text-burgundy">Shipping options have not been configured yet. Please contact info@wearpom.com.</p> : (
            <div className="space-y-2">{quote?.shippingMethods.map((m) => (
              <label key={m.id} className={`flex cursor-pointer items-center justify-between border p-4 text-[15px] ${method === m.id ? "border-ink" : "border-line bg-white"}`}>
                <span className="flex items-center gap-3"><input type="radio" name="ship" checked={method === m.id} onChange={() => setMethod(m.id)} className="accent-ink" /><span><b>{m.label}</b><span className="block text-[13px] text-muted">{m.estimate}</span></span></span>
                <span className="font-bold">{m.price === 0 ? "Free" : formatPrice(m.price)}</span>
              </label>))}</div>
          )}
        </section>
        <section>
          <h2 className="eyebrow mb-4">Payment</h2>
          {noProvider && <p className="text-[15px] text-burgundy">Online payments are not available right now. Please contact info@wearpom.com.</p>}
          <div className="space-y-3">
            {quote?.providers.stripe && <button type="submit" disabled={!canPay} className="btn-dark w-full disabled:opacity-50"><Lock size={14} /> {busy ? "Redirecting..." : "Pay with Card / Apple Pay"}</button>}
            {quote?.providers.paypal && <button type="button" disabled={!canPay} onClick={() => (document.querySelector("form") as HTMLFormElement).reportValidity() && pay("paypal")} className="btn-outline w-full disabled:opacity-50">Pay with PayPal</button>}
          </div>
          <p className="mt-3 text-[13px] text-muted">You&apos;ll be redirected to a secure payment page. Card details are never stored on our servers. Items are held for 30 minutes during payment.</p>
        </section>
      </div>
      <aside className="h-fit bg-white p-6 lg:sticky lg:top-28">
        <p className="eyebrow">Order Summary</p>
        <ul className="mt-5 space-y-4">{quote?.lines.map((l) => (
          <li key={l.sku} className="flex gap-3 text-[15px]"><div className="relative h-20 w-16 shrink-0 bg-warm"><Image src={l.image} alt="" fill sizes="64px" className="object-cover" /><span className="absolute -right-2 -top-2 grid h-5 w-5 place-items-center rounded-full bg-ink text-[10px] text-white">{l.qty}</span></div>
            <div className="flex-1"><p className="font-semibold uppercase text-[12px]">{l.name}</p><p className="text-[13px] text-muted">{l.color} / {l.size}</p></div><p className="font-bold tabular-nums">{formatPrice(l.lineTotal)}</p></li>))}</ul>
        {quote?.errors.filter((e) => !/promo|code|minimum|apply/i.test(e)).map((e) => <p key={e} role="alert" className="mt-3 text-[13px] text-burgundy">{e} <Link href="/cart" className="underline">Edit bag</Link></p>)}
        <div className="mt-5 flex gap-2">
          <label htmlFor="promo" className="sr-only">Promo code</label>
          <input id="promo" value={promo} onChange={(e) => setPromo(e.target.value.toUpperCase())} placeholder="Promo code" className="field h-10" />
          <button type="button" onClick={applyPromo} className="btn-outline h-10 px-4">Apply</button>
        </div>
        {quote && (
          <dl className="mt-5 space-y-2 border-t border-line pt-4 text-[15px]">
            <div className="flex justify-between"><dt>Subtotal</dt><dd className="tabular-nums">{formatPrice(quote.subtotal)}</dd></div>
            {quote.discount > 0 && <div className="flex justify-between"><dt>Discount ({quote.promoCode})</dt><dd className="tabular-nums">−{formatPrice(quote.discount)}</dd></div>}
            <div className="flex justify-between"><dt>Shipping</dt><dd className="tabular-nums">{method ? (quote.shipping === 0 ? "Free" : formatPrice(quote.shipping)) : "—"}</dd></div>
            <div className="flex justify-between border-t border-line pt-3 text-base font-bold uppercase"><dt>Total</dt><dd className="tabular-nums">{formatPrice(quote.total)}</dd></div>
          </dl>
        )}
      </aside>
    </form>
  );
}
