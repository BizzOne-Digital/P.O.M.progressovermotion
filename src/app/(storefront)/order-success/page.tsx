import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connectDB, hasDb } from "@/lib/db";
import { hashToken } from "@/lib/auth";
import { OrderModel } from "@/models/Order";
import { formatPrice } from "@/lib/site";
import { ClearCart } from "@/components/checkout/ClearCart";

export const metadata: Metadata = { title: "Order Confirmation", robots: { index: false } };
export const dynamic = "force-dynamic";

type O = { orderNumber: string; email: string; paymentStatus: string; total: number; subtotal: number; discount: number; shipping: number; items: { sku: string; name: string; qty: number; color: string; size: string; lineTotal: number }[] };

export default async function OrderSuccess({ searchParams }: { searchParams: Promise<{ o?: string; k?: string }> }) {
  const { o, k } = await searchParams;
  if (!o || !k || !/^[a-f0-9]{48}$/.test(k) || !hasDb()) notFound();
  await connectDB();
  const order = await OrderModel.findOne({ orderNumber: o, accessKey: hashToken(k) }).lean<O>();
  if (!order) notFound();
  const paid = order.paymentStatus === "paid";
  return (
    <div className="container-x max-w-2xl py-16">
      {paid && <ClearCart />}
      <p className="eyebrow">{paid ? "Thank you" : "Payment processing"}</p>
      <h1 className="mt-3 font-display text-2xl md:text-3xl uppercase">{paid ? "Order Confirmed" : "Confirming your payment"}</h1>
      <p className="mt-4 text-[17px] text-ink/80">
        {paid ? <>Order <b>{order.orderNumber}</b> is confirmed. A confirmation has been sent to {order.email}.</> : <>We&apos;re waiting for confirmation from the payment provider for order <b>{order.orderNumber}</b>. Refresh this page in a moment.</>}
      </p>
      <ul className="mt-8 divide-y divide-line border-y border-line">
        {order.items.map((i) => <li key={i.sku} className="flex justify-between py-3 text-[15px]"><span>{i.qty} × {i.name} <span className="text-muted">({i.color} / {i.size})</span></span><span className="tabular-nums">{formatPrice(i.lineTotal)}</span></li>)}
      </ul>
      <dl className="mt-4 space-y-1 text-[15px]">
        <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatPrice(order.subtotal)}</dd></div>
        {order.discount > 0 && <div className="flex justify-between"><dt>Discount</dt><dd>−{formatPrice(order.discount)}</dd></div>}
        <div className="flex justify-between"><dt>Shipping</dt><dd>{formatPrice(order.shipping)}</dd></div>
        <div className="flex justify-between font-bold"><dt>Total</dt><dd>{formatPrice(order.total)}</dd></div>
      </dl>
      <div className="mt-10 flex flex-wrap gap-3"><Link href="/order-tracking" className="btn-dark">Track Order</Link><Link href="/shop" className="btn-outline">Continue Shopping</Link></div>
    </div>
  );
}
