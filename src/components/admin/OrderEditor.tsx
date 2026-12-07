"use client";
import { useActionState } from "react";
import type { FormState } from "@/app/(auth)/actions";

export function OrderEditor({ order, canRefund, update, refund }: { order: Record<string, string>; canRefund: boolean; update: (s: FormState, fd: FormData) => Promise<FormState>; refund: (s: FormState) => Promise<FormState> }) {
  const [us, ua, up] = useActionState(update, undefined);
  const [rs, ra, rp] = useActionState(refund, undefined);
  const lbl = "mb-1 block text-[11px] font-semibold uppercase tracking-[0.15em]";
  return (
    <div className="space-y-6">
      <form action={ua} className="space-y-4 bg-white p-5">
        <p className="eyebrow">Fulfilment</p>
        <div><label className={lbl} htmlFor="fs">Status</label><select id="fs" name="fulfillmentStatus" defaultValue={order.fulfillmentStatus} className="field h-10">{["unfulfilled", "processing", "shipped", "delivered", "cancelled"].map((s) => <option key={s}>{s}</option>)}</select></div>
        <div><label className={lbl} htmlFor="car">Carrier</label><input id="car" name="carrier" defaultValue={order.carrier} className="field h-10" placeholder="USPS, UPS, FedEx..." /></div>
        <div><label className={lbl} htmlFor="tn">Tracking number</label><input id="tn" name="trackingNumber" defaultValue={order.trackingNumber} className="field h-10" /></div>
        <div><label className={lbl} htmlFor="tu">Carrier tracking URL</label><input id="tu" name="trackingUrl" defaultValue={order.trackingUrl} className="field h-10" placeholder="https://..." /></div>
        <div><label className={lbl} htmlFor="nt">Internal notes</label><textarea id="nt" name="notes" defaultValue={order.notes} rows={3} className="field h-auto py-2" /></div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="notify" defaultChecked className="accent-ink" /> Email customer on status change</label>
        {us?.error && <p role="alert" className="text-sm text-burgundy">{us.error}</p>}{us?.ok && <p className="text-sm">{us.ok}</p>}
        <button disabled={up} className="btn-dark w-full">{up ? "Saving..." : "Update Order"}</button>
      </form>
      {canRefund && (
        <form action={ra} className="space-y-3 bg-white p-5" onSubmit={(e) => { if (!confirm("Issue a FULL refund to the customer? This cannot be undone.")) e.preventDefault(); }}>
          <p className="eyebrow">Refund</p>
          <p className="text-xs text-muted">Issues a full refund through the original payment provider (owner role only).</p>
          {rs?.error && <p role="alert" className="text-sm text-burgundy">{rs.error}</p>}{rs?.ok && <p className="text-sm">{rs.ok}</p>}
          <button disabled={rp} className="btn-outline w-full border-burgundy text-burgundy">{rp ? "Refunding..." : "Refund Full Amount"}</button>
        </form>
      )}
    </div>
  );
}
