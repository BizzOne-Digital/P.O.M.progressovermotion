"use client";
import { useState } from "react";
import { Check } from "lucide-react";

type Res = { orderNumber: string; createdAt: string; paymentStatus: string; fulfillmentStatus: string; carrier?: string; trackingNumber?: string; trackingUrl?: string; items: { name: string; qty: number; color: string; size: string }[] };
const STEPS = ["confirmed", "processing", "shipped", "delivered"];

export function TrackOrder() {
  const [res, setRes] = useState<Res | null>(null);
  const [err, setErr] = useState<string>();
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setErr(undefined);
    const r = await fetch("/api/order-tracking", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))) });
    const d = await r.json(); setBusy(false);
    if (!r.ok) { setRes(null); setErr(d.error); } else setRes(d.order);
  }
  const cancelled = res?.fulfillmentStatus === "cancelled";
  const current = !res ? -1 : res.paymentStatus !== "paid" ? -1 : res.fulfillmentStatus === "delivered" ? 3 : res.fulfillmentStatus === "shipped" ? 2 : res.fulfillmentStatus === "processing" ? 1 : 0;
  return (
    <div>
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <div><label htmlFor="ot-num" className="text-[11px] font-semibold uppercase tracking-[0.15em]">Order number</label><input id="ot-num" name="orderNumber" required placeholder="POM-XXXXXX-XXXXXX" className="field mt-1.5" /></div>
        <div><label htmlFor="ot-email" className="text-[11px] font-semibold uppercase tracking-[0.15em]">Email used at checkout</label><input id="ot-email" name="email" type="email" required className="field mt-1.5" /></div>
        <button disabled={busy} className="btn-dark">{busy ? "..." : "Track"}</button>
      </form>
      {err && <p role="alert" className="mt-6 text-[15px] text-burgundy">{err}</p>}
      {res && (
        <div className="mt-10 bg-white p-6" aria-live="polite">
          <p className="eyebrow">Order {res.orderNumber}</p>
          {cancelled ? <p className="mt-4 font-display uppercase text-burgundy">Cancelled</p> : res.paymentStatus !== "paid" ? <p className="mt-4 text-[15px]">Awaiting payment confirmation ({res.paymentStatus}).</p> : (
            <ol className="mt-6 grid grid-cols-4 gap-2">
              {STEPS.map((s, i) => (
                <li key={s} className="text-center">
                  <span className={`mx-auto grid h-8 w-8 place-items-center rounded-full border ${i <= current ? "border-ink bg-ink text-white" : "border-line"}`}>{i <= current ? <Check size={14} /> : i + 1}</span>
                  <span className="mt-2 block text-[10px] font-semibold uppercase tracking-wider">{s === "confirmed" ? "Order confirmed" : s}</span>
                </li>
              ))}
            </ol>
          )}
          {res.trackingNumber && (
            <p className="mt-6 text-[15px]">{res.carrier}: <b>{res.trackingNumber}</b>{res.trackingUrl && /^https:\/\//.test(res.trackingUrl) && <> — <a href={res.trackingUrl} target="_blank" rel="noopener noreferrer" className="underline">Track with carrier</a></>}</p>
          )}
          <ul className="mt-6 space-y-1 text-[15px] text-ink/80">{res.items.map((i, n) => <li key={n}>{i.qty} × {i.name} ({i.color} / {i.size})</li>)}</ul>
        </div>
      )}
    </div>
  );
}
