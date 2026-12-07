import { notFound } from "next/navigation";
import { connectDB } from "@/lib/db";
import { OrderModel } from "@/models/Order";
import { formatPrice } from "@/lib/site";
import { Badge, Card, PageTitle } from "@/components/admin/ui";
import { OrderEditor } from "@/components/admin/OrderEditor";
import { refundOrderAction, updateOrderAction } from "../../../actions";
export const metadata = { title: "Order" };

type A = Record<string, string>;
type O = { orderNumber: string; email: string; createdAt: Date; paidAt?: Date; paymentProvider: string; paymentRef?: string; paymentStatus: string; fulfillmentStatus: string; carrier?: string; trackingNumber?: string; trackingUrl?: string; notes?: string; subtotal: number; discount: number; shipping: number; tax: number; total: number; promoCode?: string; shippingMethod?: { label: string }; shippingAddress?: A; billingAddress?: A; items: { sku: string; name: string; color: string; size: string; qty: number; unitPrice: number; lineTotal: number }[] };
const Addr = ({ a }: { a?: A }) => a ? <p className="text-sm leading-relaxed">{a.name}<br />{a.line1}{a.line2 ? `, ${a.line2}` : ""}<br />{a.city}, {a.state} {a.postalCode}<br />{a.country}{a.phone ? <><br />{a.phone}</> : null}</p> : null;

export default async function OrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[a-f0-9]{24}$/.test(id)) notFound();
  await connectDB();
  const o = await OrderModel.findById(id).lean<O>();
  if (!o) notFound();
  return (
    <>
      <PageTitle title={o.orderNumber} sub={`Placed ${o.createdAt.toLocaleString()}${o.paidAt ? ` · Paid ${o.paidAt.toLocaleString()}` : ""}`}>
        <Badge tone={o.paymentStatus === "paid" ? "good" : "neutral"}>Payment: {o.paymentStatus}</Badge><Badge>Fulfilment: {o.fulfillmentStatus}</Badge>
      </PageTitle>
      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <Card>
            <p className="eyebrow mb-4">Items</p>
            <ul className="divide-y divide-line text-sm">{o.items.map((i) => <li key={i.sku} className="flex justify-between py-2"><span>{i.qty} × {i.name} <span className="text-muted">({i.color} / {i.size} · {i.sku})</span></span><span>{formatPrice(i.lineTotal)}</span></li>)}</ul>
            <dl className="mt-4 space-y-1 border-t border-line pt-3 text-sm">
              <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatPrice(o.subtotal)}</dd></div>
              {o.discount > 0 && <div className="flex justify-between"><dt>Discount {o.promoCode}</dt><dd>−{formatPrice(o.discount)}</dd></div>}
              <div className="flex justify-between"><dt>Shipping ({o.shippingMethod?.label})</dt><dd>{formatPrice(o.shipping)}</dd></div>
              <div className="flex justify-between font-bold"><dt>Total</dt><dd>{formatPrice(o.total)}</dd></div>
            </dl>
          </Card>
          <div className="grid gap-6 md:grid-cols-2">
            <Card><p className="eyebrow mb-3">Ship to</p><Addr a={o.shippingAddress} /><p className="mt-3 text-sm">{o.email}</p></Card>
            <Card><p className="eyebrow mb-3">Bill to</p><Addr a={o.billingAddress} /><p className="mt-3 text-xs text-muted">{o.paymentProvider} · {o.paymentRef}</p></Card>
          </div>
        </div>
        <OrderEditor order={{ fulfillmentStatus: o.fulfillmentStatus, carrier: o.carrier ?? "", trackingNumber: o.trackingNumber ?? "", trackingUrl: o.trackingUrl ?? "", notes: o.notes ?? "" }}
          canRefund={o.paymentStatus === "paid"} update={updateOrderAction.bind(null, id)} refund={refundOrderAction.bind(null, id)} />
      </div>
    </>
  );
}
